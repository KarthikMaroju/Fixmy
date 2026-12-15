import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown, Clock3, MapPin, Menu, Search, ShieldCheck, Sparkles, Star, Wrench, X } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";
const fallbackServices = [
  { id: 1, name: "Electrical", slug: "electrical", description: "Wiring, switches, fans and electrical repairs.", icon: "⚡", starting_price: 199 },
  { id: 2, name: "Plumbing", slug: "plumbing", description: "Leaks, taps, pipes and bathroom repairs.", icon: "🚿", starting_price: 199 },
  { id: 3, name: "Appliance repair", slug: "appliance-repair", description: "Reliable help for everyday home appliances.", icon: "🧰", starting_price: 299 },
  { id: 4, name: "Home cleaning", slug: "home-cleaning", description: "Deep cleaning and regular home care.", icon: "✨", starting_price: 499 },
  { id: 5, name: "Carpentry", slug: "carpentry", description: "Furniture assembly, doors and woodwork.", icon: "🪚", starting_price: 249 },
  { id: 6, name: "Painting", slug: "painting", description: "Fresh coats, touch-ups and wall finishing.", icon: "🖌️", starting_price: 999 }
];

export default function App() {
  const [services, setServices] = useState(fallbackServices);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [token, setToken] = useState(localStorage.getItem("fixmy_token") || "");
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("fixmy_user") || "null"));
  const [modal, setModal] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({ customer_name: "", phone: "", address: "", preferred_date: "", preferred_time: "Morning (9 AM – 12 PM)", notes: "" });
  const [auth, setAuth] = useState({ name: "", email: "", phone: "", password: "" });
  const filtered = useMemo(() => services.filter(s => (s.name + " " + s.description).toLowerCase().includes(query.toLowerCase())), [services, query]);

  useEffect(() => { fetch(API + "/api/services").then(r => r.ok ? r.json() : Promise.reject()).then(setServices).catch(() => {}); }, []);
  useEffect(() => { if (token) fetchBookings(); }, [token]);

  async function fetchBookings() {
    try { const r = await fetch(API + "/api/bookings/me", { headers: { Authorization: "Bearer " + token } }); if (r.ok) setBookings(await r.json()); } catch {}
  }
  function setField(key, value) { setForm(old => ({ ...old, [key]: value })); }
  async function submitAuth(event) {
    event.preventDefault(); setBusy(true); setNotice("");
    try {
      const path = modal === "register" ? "/api/auth/register" : "/api/auth/login";
      const body = modal === "register" ? auth : { email: auth.email, password: auth.password };
      const r = await fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await r.json(); if (!r.ok) throw new Error(data.detail || "Unable to sign in");
      localStorage.setItem("fixmy_token", data.access_token); localStorage.setItem("fixmy_user", JSON.stringify(data.user));
      setToken(data.access_token); setUser(data.user); setModal(""); setNotice("Welcome to Fixmy, " + data.user.name + "!");
    } catch (e) { setNotice(e.message || "API is unavailable. Start the backend and try again."); }
    finally { setBusy(false); }
  }
  async function submitBooking(event) {
    event.preventDefault();
    if (!token) { setModal("login"); setNotice("Sign in to confirm your booking."); return; }
    setBusy(true); setNotice("");
    try {
      const r = await fetch(API + "/api/bookings", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ ...form, service_id: selected.id }) });
      const data = await r.json(); if (!r.ok) throw new Error(data.detail || "Booking could not be created");
      setNotice("Your request #" + data.id + " has been received. We’ll be in touch soon.");
      setSelected(null); setForm({ customer_name: "", phone: "", address: "", preferred_date: "", preferred_time: "Morning (9 AM – 12 PM)", notes: "" }); fetchBookings();
    } catch (e) { setNotice(e.message || "Could not connect to Fixmy API."); }
    finally { setBusy(false); }
  }
  function logout() { localStorage.removeItem("fixmy_token"); localStorage.removeItem("fixmy_user"); setToken(""); setUser(null); setBookings([]); }
  function openBooking(service) { setSelected(service); if (user) setForm(old => ({ ...old, customer_name: user.name || "" })); }
  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Wrench size={20}/></span>fixmy<span className="brand-dot">.</span></a>
      <nav className={menuOpen ? "nav-links open" : "nav-links"}><a href="#services" onClick={() => setMenuOpen(false)}>Services</a><a href="#how" onClick={() => setMenuOpen(false)}>How it works</a><a href="#why" onClick={() => setMenuOpen(false)}>Why Fixmy</a></nav>
      <div className="nav-actions">{user ? <><button className="text-button" onClick={() => setModal("bookings")}>My bookings ({bookings.length})</button><button className="button button-dark button-small" onClick={logout}>Sign out</button></> : <><button className="text-button" onClick={() => { setModal("login"); setNotice(""); }}>Log in</button><button className="button button-dark button-small" onClick={() => { setModal("register"); setNotice(""); }}>Get started <ArrowRight size={15}/></button></>}<button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button></div>
    </header>
    <main>
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"></span> YOUR HOME, IN GOOD HANDS</div><h1>Home problems?<br/><em>Consider it fixed.</em></h1><p className="hero-sub">From a dripping tap to a brighter home, find dependable local professionals who get things done right.</p>
        <div className="hero-search"><Search size={19}/><input value={query} onChange={e => { setQuery(e.target.value); document.getElementById("services")?.scrollIntoView({ behavior: "smooth" }); }} placeholder="What do you need help with?"/><a href="#services" className="search-submit">Explore <ArrowRight size={16}/></a></div>
        <div className="hero-trust"><span><ShieldCheck size={16}/> Vetted professionals</span><span><Star size={15} fill="currentColor"/> Quality-first service</span></div>
      </div><div className="hero-art"><div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div><div className="art-card"><div className="art-card-top"><span className="live-dot"></span> YOUR HOME CARE TEAM</div><div className="art-illustration"><div className="sun"></div><div className="house"><div className="roof"></div><div className="house-body"><div className="window"></div><div className="door"></div></div></div><div className="plant"><i></i><i></i><i></i><b></b></div></div><div className="art-card-bottom"><div><strong>A better home starts here.</strong><small>Little fixes. Big peace of mind.</small></div><span className="sparkle"><Sparkles size={20}/></span></div></div><div className="floating-note"><span className="float-icon"><Check size={16}/></span><div><b>Request received</b><small>We’ll take it from here</small></div></div><div className="floating-rating"><Star size={14} fill="currentColor"/> Trusted home care</div></div></section>
      <section className="stats-strip"><div><strong>6</strong><span>Essential service categories</span></div><div><strong>One</strong><span>Simple booking experience</span></div><div><strong>Always</strong><span>Here when home needs help</span></div></section>
      <section className="section services-section" id="services"><div className="section-heading"><div><div className="eyebrow">A HELPING HAND FOR EVERY HOME</div><h2>What can we <em>fix</em> today?</h2><p>Choose a service and tell us what you need. We’ll help with the next step.</p></div><a href="#services" className="view-all">Browse services <ArrowRight size={16}/></a></div>
        <div className="service-grid">{filtered.map((s, i) => <button className="service-card" key={s.id} onClick={() => openBooking(s)}><div className={"service-icon icon-" + (i % 6)}>{s.icon}</div><div className="service-card-copy"><h3>{s.name}</h3><p>{s.description}</p><span>From ₹{Number(s.starting_price).toLocaleString("en-IN")}</span></div><span className="card-arrow"><ArrowRight size={18}/></span></button>)}</div>
        {filtered.length === 0 && <div className="empty-state">No matching service yet. Try another search.</div>}
      </section>
      <section className="how-section" id="how"><div className="section-heading centered"><div className="eyebrow">NO FUSS. JUST FIXED.</div><h2>Getting it done is <em>easy.</em></h2><p>Three simple steps between you and a happier home.</p></div><div className="steps"><div className="step"><span className="step-number">01</span><div className="step-icon"><Search/></div><h3>Pick your service</h3><p>Find the kind of help your home needs from our service categories.</p></div><div className="step-line"></div><div className="step"><span className="step-number">02</span><div className="step-icon"><Clock3/></div><h3>Tell us when</h3><p>Share your address and a preferred time that works for you.</p></div><div className="step-line"></div><div className="step"><span className="step-number">03</span><div className="step-icon"><Check/></div><h3>We’ll take it from here</h3><p>Track your request and get ready to enjoy a little more peace of mind.</p></div></div></section>
      <section className="why-section" id="why"><div className="why-visual"><div className="why-blob"><ShieldCheck size={76}/><span className="why-spark">✳</span></div><div className="why-sticker">A little help<br/>goes a long way.</div></div><div className="why-copy"><div className="eyebrow">THE FIXMY DIFFERENCE</div><h2>Good work.<br/><em>Good people.</em><br/>Peace of mind.</h2><p>Home services should feel simple and reassuring. Fixmy is designed to make finding help, sharing your needs and following a request feel effortless.</p><div className="why-points"><div><ShieldCheck/><span><b>Safety-minded</b><small>Built around trust and clear service requests.</small></span></div><div><MapPin/><span><b>Made for your neighbourhood</b><small>Designed to connect customers with nearby help.</small></span></div><div><Sparkles/><span><b>Simple from start to finish</b><small>No complicated steps or confusing forms.</small></span></div></div></div></section>
      <section className="cta-section"><div><div className="eyebrow">READY WHEN YOU ARE</div><h2>Let’s make home<br/><em>feel like home.</em></h2><p>Your next home fix is just a few clicks away.</p></div><a href="#services" className="button button-light">Find your fix <ArrowRight size={17}/></a><div className="cta-decoration">✳</div></section>
    </main>
    <footer><a className="brand" href="#"><span className="brand-mark"><Wrench size={18}/></span>fixmy<span className="brand-dot">.</span></a><span>Thoughtful help for every home.</span><span>© {new Date().getFullYear()} Fixmy. Built to make life easier.</span></footer>
    {notice && <div className="toast" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss"><X size={16}/></button></div>}
    {selected && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setSelected(null); }}><div className="modal-card"><button className="modal-close" onClick={() => setSelected(null)}><X/></button><div className="eyebrow">BOOK A SERVICE</div><h2>Let’s get your <em>{selected.name.toLowerCase()}</em> sorted.</h2><p className="modal-intro">Share a few details and we’ll record your service request.</p><form onSubmit={submitBooking} className="form-grid"><label>Your name<input required minLength="2" value={form.customer_name} onChange={e => setField("customer_name", e.target.value)} placeholder="Full name"/></label><label>Phone number<input required minLength="7" value={form.phone} onChange={e => setField("phone", e.target.value)} placeholder="Mobile number"/></label><label className="full">Service address<textarea required minLength="8" value={form.address} onChange={e => setField("address", e.target.value)} placeholder="House / street / area / city"/></label><label>Preferred date<input required type="date" min={new Date().toISOString().slice(0,10)} value={form.preferred_date} onChange={e => setField("preferred_date", e.target.value)}/></label><label>Preferred time<select value={form.preferred_time} onChange={e => setField("preferred_time", e.target.value)}><option>Morning (9 AM – 12 PM)</option><option>Afternoon (12 PM – 4 PM)</option><option>Evening (4 PM – 8 PM)</option></select></label><label className="full">Anything we should know? <textarea value={form.notes} onChange={e => setField("notes", e.target.value)} placeholder="Describe the issue (optional)"/></label><button className="button button-dark full submit-button" disabled={busy}>{busy ? "Sending request..." : token ? "Confirm service request" : "Continue to sign in"} <ArrowRight size={16}/></button></form></div></div>}
    {modal && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setModal(""); }}><div className="modal-card"><button className="modal-close" onClick={() => setModal("")}><X/></button>{modal === "bookings" ? <><div className="eyebrow">YOUR FIXMY ACTIVITY</div><h2>My <em>bookings.</em></h2>{bookings.length ? <div className="booking-list">{bookings.map(b => <div className="booking-row" key={b.id}><b>Request #{b.id}</b><span>{b.preferred_date} · {b.preferred_time}</span><small>{b.address}</small><i>{b.status.replace("_", " ")}</i></div>)}</div> : <p className="modal-intro">You haven’t made a booking yet. Choose a service to get started.</p>}</> : <><div className="eyebrow">{modal === "register" ? "JOIN THE FIXMY COMMUNITY" : "WELCOME BACK"}</div><h2>{modal === "register" ? <>Create your <em>account.</em></> : <>Good to see <em>you.</em></>}</h2><p className="modal-intro">Sign in to manage your home-service requests.</p><form className="form-grid auth-form" onSubmit={submitAuth}>{modal === "register" && <label className="full">Full name<input required minLength="2" value={auth.name} onChange={e => setAuth({ ...auth, name: e.target.value })}/></label>}<label className="full">Email address<input type="email" required value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })}/></label>{modal === "register" && <label className="full">Phone number<input value={auth.phone} onChange={e => setAuth({ ...auth, phone: e.target.value })}/></label>}<label className="full">Password<input type="password" minLength="8" required value={auth.password} onChange={e => setAuth({ ...auth, password: e.target.value })}/></label><button className="button button-dark full submit-button" disabled={busy}>{busy ? "Please wait..." : modal === "register" ? "Create account" : "Log in"} <ArrowRight size={16}/></button></form><button className="switch-auth" onClick={() => setModal(modal === "register" ? "login" : "register")}>{modal === "register" ? "Already have an account? Log in" : "New to Fixmy? Create an account"}</button></>}</div></div>}
  </div>;
}
