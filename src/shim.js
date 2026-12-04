// Conecta el motor de la interfaz con Supabase: datos en línea, Excel, fotos y usuarios.
import { createClient } from "@supabase/supabase-js";
import { supabase, url, key } from "./supabase";

export function installShim(user) {
  import("xlsx").then((m) => { window.XLSX = m; }).catch(() => {});
  window.SPS_UID = user?.id;
  window.SPS_NAME = window.SPS_NAME || user?.user_metadata?.nombre || user?.email;
  window.SPS = {
    async ownerLoad() {
      const { data, error } = await supabase.from("owner_data").select("data").eq("id", "main").maybeSingle();
      if (error) throw error;
      return data?.data || {};
    },
    async ownerSave(obj) {
      const { error } = await supabase.from("owner_data").upsert({ id: "main", data: obj, updated_at: new Date().toISOString() });
      if (error) throw error;
    },
    async listUsers() {
      const { data, error } = await supabase.from("profiles").select("id,nombre,correo,role,activo").order("nombre");
      if (error) throw error;
      return data;
    },
    async createUser({ email, password, nombre, role }) {
      // Cliente aparte para no cerrar la sesión del administrador
      const tmp = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
      const { data, error } = await tmp.auth.signUp({ email, password, options: { data: { nombre } } });
      if (error) throw error;
      const id = data.user?.id;
      if (!id) throw new Error("No se pudo crear el usuario");
      const { error: e2 } = await supabase.from("profiles").update({ role, nombre, activo: true }).eq("id", id);
      if (e2) throw e2;
    },
    async updateUser(id, fields) {
      const { error } = await supabase.from("profiles").update(fields).eq("id", id);
      if (error) throw error;
    },
    // Archivo permanente: solo se puede agregar; la base no permite modificar ni borrar
    async archive(rec) {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from("archivo_cierres").insert({ tipo: rec.tipo, periodo: rec.periodo, data: rec.data, por: rec.por, user_id: user?.id });
      if (error) throw error;
    },
    async archiveList() {
      const { data, error } = await supabase.from("archivo_cierres").select("tipo,periodo,data,por,creado").order("creado", { ascending: true }).limit(5000);
      if (error) throw error;
      return data;
    },
    async backup(periodo, json) {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from("respaldos").insert({ periodo, data: { json }, user_id: user?.id });
      if (error) throw error;
    },
    async uploadPhoto(file, k) {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `${String(k).replace(/[^a-zA-Z0-9_-]+/g, "-")}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("fotos").upload(path, file, { upsert: true });
      if (error) throw error;
      return supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
    },
    // Fotos de clientes: carpeta PRIVADA "historias" (solo cuentas activas, con enlace temporal)
    async uploadPrivate(file, k) {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `${String(k).replace(/[^a-zA-Z0-9_-]+/g, "-")}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("historias").upload(path, file, { upsert: true });
      if (error) throw error;
      return path;
    },
    async signedUrl(path) {
      const { data, error } = await supabase.storage.from("historias").createSignedUrl(path, 3600);
      if (error) throw error;
      return data.signedUrl;
    },
  };
  if (window.claude) return;
  window.claude = {
    async use(name) {
      if (name === "downloads") {
        return {
          async save({ filename, data }) {
            const blob = data instanceof Blob ? data : new Blob([data]);
            const href = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = href; a.download = filename;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(href), 2000);
          },
        };
      }
      if (name === "db") {
        return {
          doc: () => ({
            // Guarda sin pisar lo de otro equipo: si alguien guardó antes, se combinan los cambios y se reintenta
            async set(value) {
              const { data: { user } } = await supabase.auth.getUser();
              for (let i = 0; i < 6; i++) {
                const { data: cur, error: e0 } = await supabase.from("app_state").select("data,updated_at").eq("id", "main").maybeSingle();
                if (e0) throw e0;
                const val = typeof value === "function" ? value(cur ? cur.data : null) : value;
                const now = new Date().toISOString();
                if (!cur) {
                  const { error } = await supabase.from("app_state").insert({ id: "main", data: val, updated_at: now, updated_by: user?.id });
                  if (!error) return val;
                  if (error.code !== "23505") throw error;
                  continue;
                }
                const { data: up, error } = await supabase.from("app_state").update({ data: val, updated_at: now, updated_by: user?.id }).eq("id", "main").eq("updated_at", cur.updated_at).select("id");
                if (error) throw error;
                if (up && up.length) return val;
              }
              throw new Error("No se pudo guardar por cambios simultáneos");
            },
            onSnapshot(cb, onError) {
              supabase.from("app_state").select("data").eq("id", "main").maybeSingle()
                .then(({ data, error }) => {
                  if (error) return onError && onError(error);
                  cb(data ? { exists: true, data: () => data.data } : { exists: false });
                });
              supabase.channel("app_state_main")
                .on("postgres_changes", { event: "*", schema: "public", table: "app_state" },
                  (p) => p.new && cb({ exists: true, data: () => p.new.data }))
                .subscribe();
            },
          }),
        };
      }
      return null;
    },
  };
}
