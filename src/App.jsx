import { useEffect, useState } from "react";
import { supabase, envOk } from "./supabase";
import { installShim } from "./shim";
import SHELL from "./shell.html.js";
const _d=new Date(),LOGO=(_d.getMonth()==11&&_d.getDate()<=30)?"/logo-nav.png":"/logo.png";

function Aviso({ titulo, texto, salir }) {
  return (
    <div className="login"><div className="pn">
      <img className="lglogo" src={LOGO} alt="Sands Plaza Spa" /><p><b>{titulo}</b></p><p>{texto}</p>
      {salir && <button className="btn" style={{ width: "100%" }} onClick={async () => { await supabase.auth.signOut(); location.reload(); }}>Cerrar sesión</button>}
    </div></div>
  );
}

function Recuperar({ volver }) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function enviar(e) {
    e.preventDefault(); setBusy(true); setError(""); setMsg("");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
    if (error) setError("No se pudo enviar el correo. Espera unos minutos e inténtalo de nuevo.");
    else setMsg("Listo. Revisa tu correo (también en spam) y toca el enlace para crear una contraseña nueva.");
    setBusy(false);
  }
  return (
    <div className="login"><form className="pn" onSubmit={enviar}>
      <img className="lglogo" src={LOGO} alt="Sands Plaza Spa" /><p>Recuperar mi contraseña</p>
      <div className="fld"><label>Tu correo</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      {error && <div className="err">{error}</div>}
      {msg && <div className="help" style={{ marginBottom: 10 }}>{msg}</div>}
      <button className="btn p" style={{ width: "100%" }} disabled={busy}>{busy ? "Enviando…" : "Enviarme el enlace"}</button>
      <button type="button" className="btn" style={{ width: "100%", marginTop: 8 }} onClick={volver}>Volver</button>
    </form></div>
  );
}

function NuevaClave({ listo }) {
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function guardar(e) {
    e.preventDefault(); setError("");
    if (p1.length < 6) return setError("Usa al menos 6 caracteres.");
    if (p1 !== p2) return setError("Las dos contraseñas no son iguales.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: p1 });
    setBusy(false);
    if (error) return setError("No se pudo guardar. Pide un enlace nuevo e inténtalo otra vez.");
    listo();
  }
  return (
    <div className="login"><form className="pn" onSubmit={guardar}>
      <img className="lglogo" src={LOGO} alt="Sands Plaza Spa" /><p>Crea tu contraseña nueva</p>
      <div className="fld"><label>Contraseña nueva</label><input type="password" value={p1} onChange={(e) => setP1(e.target.value)} required /></div>
      <div className="fld"><label>Repítela</label><input type="password" value={p2} onChange={(e) => setP2(e.target.value)} required /></div>
      {error && <div className="err">{error}</div>}
      <button className="btn p" style={{ width: "100%" }} disabled={busy}>{busy ? "Guardando…" : "Guardar y entrar"}</button>
    </form></div>
  );
}

function Login() {
  const [olvide, setOlvide] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError("Correo o contraseña incorrectos.");
    setBusy(false);
  }
  if (olvide) return <Recuperar volver={() => setOlvide(false)} />;
  return (
    <div className="login"><form className="pn" onSubmit={submit}>
      <img className="lglogo" src={LOGO} alt="Sands Plaza Spa" /><p>Ingresa con tu cuenta</p>
      <div className="fld"><label>Correo</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      <div className="fld"><label>Contraseña</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
      {error && <div className="err">{error}</div>}
      <button className="btn p" style={{ width: "100%" }} disabled={busy}>{busy ? "Entrando…" : "Entrar"}</button>
      <button type="button" className="btn" style={{ width: "100%", marginTop: 8, border: 0, background: "transparent", textDecoration: "underline" }} onClick={() => setOlvide(true)}>¿Olvidaste tu contraseña?</button>
    </form></div>
  );
}

function Shell({ user }) {
  useEffect(() => {
    installShim(user);
    import("./legacy/app.js");
    document.getElementById("lo")?.addEventListener("click", async () => {
      try { localStorage.removeItem("sps_act"); } catch (e) {}
      await supabase.auth.signOut(); location.reload();
    });
    // Cierre automático de sesión por inactividad (15 minutos sin tocar la pantalla)
    const LIM = 15 * 60 * 1000;
    const mark = () => { try { localStorage.setItem("sps_act", String(Date.now())); } catch (e) {} };
    const salir = async () => {
      try { localStorage.removeItem("sps_act"); } catch (e) {}
      await supabase.auth.signOut(); location.reload();
    };
    const chk = () => {
      let t = 0;
      try { t = +localStorage.getItem("sps_act") || 0; } catch (e) {}
      if (t && Date.now() - t > LIM) salir();
    };
    {
      let t = 0;
      try { t = +localStorage.getItem("sps_act") || 0; } catch (e) {}
      const ini = user?.last_sign_in_at ? Date.parse(user.last_sign_in_at) : 0;
      if (Date.now() - Math.max(t, ini) > LIM) { salir(); return; }
    }
    mark();
    let th = 0;
    const act = () => { const n = Date.now(); if (n - th > 5000) { th = n; mark(); } };
    ["click", "keydown", "touchstart", "scroll", "mousemove"].forEach((e) => window.addEventListener(e, act, { passive: true }));
    document.addEventListener("visibilitychange", () => { if (!document.hidden) chk(); });
    const iv = setInterval(chk, 30000);
    return () => clearInterval(iv);
  }, []);
  return <div style={{ height: "100%" }} dangerouslySetInnerHTML={{ __html: SHELL }} />;
}

export default function App() {
  const [session, setSession] = useState(undefined);
  const [perfil, setPerfil] = useState(undefined);
  const [recovery, setRecovery] = useState(false);
  useEffect(() => {
    if (!envOk) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((ev, s) => { if (ev === "PASSWORD_RECOVERY") setRecovery(true); setSession((prev) => (prev && s && prev.user.id === s.user.id ? prev : s)); });
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!session) { setPerfil(undefined); return; }
    supabase.from("profiles").select("role,activo,nombre").eq("id", session.user.id).maybeSingle()
      .then(({ data }) => { if (data?.activo) { window.SPS_ROLE = data.role; window.SPS_NAME = data.nombre || session.user.email; } setPerfil(data || null); });
  }, [session?.user?.id]);
  const listo = !envOk || (session !== undefined && (!session || perfil !== undefined));
  useEffect(() => { if (listo && window.__splashOff) window.__splashOff(); }, [listo]);
  if (!envOk) return <Aviso titulo="Falta la conexión" texto="Agrega VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en el archivo .env (o en Netlify) y vuelve a publicar." />;
  if (session === undefined) return null;
  if (recovery) return <NuevaClave listo={() => { history.replaceState(null, "", location.pathname); location.reload(); }} />;
  if (!session) return <Login />;
  if (perfil === undefined) return null;
  if (!perfil?.activo) return <Aviso titulo="Cuenta sin activar" texto="Pide al administrador que active tu cuenta." salir />;
  return <Shell user={session.user} />;
}
