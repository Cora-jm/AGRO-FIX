import MesChamps from "../components/MesChamps";
import MesElevages from "../components/MesElevages";
import Agenda from "../components/Agenda";
import Stocks from "../components/Stocks";
import Marche from "../components/Marche";
import Forum from "../components/Forum";
import Provenderie from "../components/Provenderie";
import TransportSynergie from "../components/TransportSynergie";
import Notifications from "../components/Notifications";
import { useState, useEffect } from "react";
import {
  MdDashboard, MdForest, MdCalendarMonth, MdInventory2,
  MdStorefront, MdLocalShipping, MdForum, MdNotifications,
  MdLogout, MdWarning, MdCheckCircle, MdSchedule
} from "react-icons/md";
import { GiFarmer, GiChicken, GiMedicines } from "react-icons/gi";

const API = "/api";

export default function Dashboard({ onDeconnexion }) {
  const nom    = localStorage.getItem("nom")    || "Agriculteur";
  const userId = localStorage.getItem("userId");
  const token  = localStorage.getItem("token");

  const [onglet, setOnglet]             = useState("dashboard");
  const [notifications, setNotifications] = useState([]);
  const [alertesStock, setAlertesStock]   = useState([]);
  const [chargement, setChargement]       = useState(true);

  const headers = {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  useEffect(() => { chargerDonnees(); }, []);

  async function chargerDonnees() {
    setChargement(true);
    try {
      const [resNotifs, resAlertes] = await Promise.all([
        fetch(`${API}/notifications/${userId}/non-lues`, { headers }),
        fetch(`${API}/stocks/alertes/${userId}`, { headers }),
      ]);
      const notifs  = await resNotifs.json();
      const alertes = await resAlertes.json();
      setNotifications(Array.isArray(notifs)  ? notifs  : []);
      setAlertesStock( Array.isArray(alertes) ? alertes : []);
    } catch (err) {
      console.error("Erreur chargement dashboard", err);
    } finally {
      setChargement(false);
    }
  }

  const initiales = nom
    .split(" ")
    .map((mot) => mot[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const navItems = [
    { id: "dashboard",     label: "Dashboard",    icon: <MdDashboard size={18} />,   section: null },
    { id: "champs",        label: "Mes Champs",   icon: <MdForest size={18} />,      section: "Culture" },
    { id: "agenda",        label: "Agenda",       icon: <MdCalendarMonth size={18} />, section: null },
    { id: "stocks",        label: "Stocks",       icon: <MdInventory2 size={18} />,  section: null },
    { id: "elevages",      label: "Mes Élevages", icon: <GiChicken size={18} />,     section: "Élevage" },
    { id: "provenderie",   label: "Provenderie",  icon: <GiMedicines size={18} />,   section: null },
    { id: "marche",        label: "Marché",       icon: <MdStorefront size={18} />,  section: "Commercial" },
    { id: "transport",     label: "Transport",    icon: <MdLocalShipping size={18} />, section: null },
    { id: "forum",         label: "Forum",        icon: <MdForum size={18} />,       section: null },
    { id: "notifications", label: "Notifications",icon: <MdNotifications size={18} />, section: null },
  ];

  const ONGLETS_CONNUS = navItems.map((n) => n.id);

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "sans-serif" }}>

      {/* SIDEBAR */}
      <aside style={{
        width: "220px", minHeight: "100vh", background: "#1a3d2b",
        display: "flex", flexDirection: "column", padding: "16px 12px",
        position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px", marginBottom: "20px" }}>
          <div style={{ width: "36px", height: "36px", background: "#4caf72", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <GiFarmer size={20} color="#fff" />
          </div>
          <span style={{ color: "#fff", fontWeight: "700", fontSize: "16px" }}>AgroFix</span>
        </div>

        <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: "2px" }}>
          {navItems.map((item) => (
            <div key={item.id}>
              {item.section && (
                <p style={{ fontSize: "10px", color: "#4a7c5f", textTransform: "uppercase", letterSpacing: "0.08em", padding: "12px 10px 4px" }}>
                  {item.section}
                </p>
              )}
              <button
                onClick={() => setOnglet(item.id)}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: "10px",
                  padding: "8px 10px", borderRadius: "8px", border: "none", cursor: "pointer",
                  fontSize: "13px", fontWeight: onglet === item.id ? "600" : "400",
                  background: onglet === item.id ? "#4caf72" : "transparent",
                  color: onglet === item.id ? "#fff" : "#8fbda0",
                  textAlign: "left", transition: "background 0.2s",
                }}
              >
                {item.icon}
                {item.label}
                {item.id === "notifications" && notifications.length > 0 && (
                  <span style={{ marginLeft: "auto", background: "#e74c3c", color: "#fff", borderRadius: "50%", width: "18px", height: "18px", fontSize: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700" }}>
                    {notifications.length}
                  </span>
                )}
              </button>
            </div>
          ))}
        </nav>

        <button
          onClick={onDeconnexion}
          style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 10px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "13px", color: "#e87a7a", background: "transparent", width: "100%", marginTop: "8px" }}
        >
          <MdLogout size={18} /> Se déconnecter
        </button>
      </aside>

      {/* CONTENU PRINCIPAL */}
      <main style={{ marginLeft: "220px", flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh", background: "#f0f7f2" }}>

        {/* TOPBAR */}
        <div style={{ background: "#fff", borderBottom: "1px solid #c8e6d0", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
          <div>
            <h1 style={{ fontSize: "16px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>
              Bonjour, {nom} 👋
            </h1>
            <p style={{ fontSize: "12px", color: "#4a7c5f", margin: 0 }}>
              {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button
              onClick={() => setOnglet("notifications")}
              style={{ position: "relative", background: "#f0f7f2", border: "none", borderRadius: "50%", width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
            >
              <MdNotifications size={20} color="#1a3d2b" />
              {notifications.length > 0 && (
                <span style={{ position: "absolute", top: "0px", right: "0px", background: "#e74c3c", color: "#fff", borderRadius: "50%", width: "16px", height: "16px", fontSize: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700" }}>
                  {notifications.length}
                </span>
              )}
            </button>
            <div style={{ width: "36px", height: "36px", background: "#1a3d2b", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", color: "#fff", fontWeight: "700" }}>
              {initiales}
            </div>
          </div>
        </div>

        {/* ZONE DE CONTENU */}
        <div style={{ padding: "24px", flex: 1 }}>
          {onglet === "dashboard"     && <DashboardHome chargement={chargement} notifications={notifications} alertesStock={alertesStock} userId={userId} headers={headers} />}
          {onglet === "champs"        && <MesChamps headers={headers} />}
          {onglet === "elevages"      && <MesElevages headers={headers} />}
          {onglet === "agenda"        && <Agenda headers={headers} />}
          {onglet === "stocks"        && <Stocks headers={headers} />}
          {onglet === "marche"        && <Marche headers={headers} />}
          {onglet === "transport"     && <TransportSynergie headers={headers} />}
          {onglet === "forum"         && <Forum headers={headers} />}
          {onglet === "provenderie"   && <Provenderie headers={headers} />}
          {onglet === "notifications" && <Notifications headers={headers} />}

          {/* Onglet inconnu — ne devrait pas arriver */}
          {!ONGLETS_CONNUS.includes(onglet) && (
            <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "40px", textAlign: "center", color: "#4a7c5f" }}>
              <p style={{ fontSize: "32px", marginBottom: "12px" }}>🚧</p>
              <p style={{ fontSize: "16px", fontWeight: "600", color: "#1a3d2b" }}>Module en construction</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// ===== DASHBOARD HOME =====
function DashboardHome({ chargement, notifications, alertesStock, userId, headers }) {
  const [taches, setTaches] = useState([]);

  useEffect(() => { chargerTaches(); }, []);

  async function chargerTaches() {
    try {
      const res  = await fetch(`/api/notifications/${userId}`, { headers });
      const data = await res.json();
      setTaches(Array.isArray(data) ? data.slice(0, 5) : []);
    } catch (err) { console.error(err); }
  }

  if (chargement) {
    return (
      <div style={{ textAlign: "center", padding: "60px", color: "#4a7c5f" }}>
        <p style={{ fontSize: "14px" }}>Chargement du tableau de bord...</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      {/* CARTES STATS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px" }}>
        <CarteStats icone={<MdForest size={22} color="#4caf72" />}       valeur="—" label="Champs actifs"  couleurBg="#f0f7f2" />
        <CarteStats icone={<GiChicken size={22} color="#4caf72" />}      valeur="—" label="Animaux"        couleurBg="#f0f7f2" />
        <CarteStats icone={<MdInventory2 size={22} color="#4caf72" />}   valeur="—" label="Stocks"         couleurBg="#f0f7f2" />
        <CarteStats icone={<MdWarning size={22} color="#e67e00" />}      valeur={alertesStock.length}  label="Alertes stock"   couleurBg="#fff8e1" couleurBorder="#ffd54f" couleurValeur="#e67e00" />
        <CarteStats icone={<MdNotifications size={22} color="#e74c3c" />} valeur={notifications.length} label="Notifications" couleurBg="#fff5f5" couleurBorder="#fecaca" couleurValeur="#e74c3c" />
      </div>

      {/* LIGNE DU BAS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "12px" }}>

        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "16px" }}>
          <h2 style={{ fontSize: "14px", fontWeight: "700", color: "#1a3d2b", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
            <MdSchedule size={16} /> Notifications récentes
          </h2>
          {taches.length === 0 ? (
            <p style={{ fontSize: "13px", color: "#4a7c5f", textAlign: "center", padding: "20px 0" }}>Aucune notification</p>
          ) : (
            taches.map((t, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", padding: "8px 0", borderBottom: i < taches.length - 1 ? "1px solid #f0f7f2" : "none" }}>
                <MdCheckCircle size={16} color="#4caf72" style={{ marginTop: "2px", flexShrink: 0 }} />
                <p style={{ fontSize: "12px", color: "#1a3d2b", margin: 0, lineHeight: "1.4" }}>
                  {t.message || t.titre || "Notification"}
                </p>
              </div>
            ))
          )}
        </div>

        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "16px" }}>
          <h2 style={{ fontSize: "14px", fontWeight: "700", color: "#1a3d2b", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
            <MdWarning size={16} color="#e67e00" /> Alertes Stock
          </h2>
          {alertesStock.length === 0 ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <MdCheckCircle size={28} color="#4caf72" />
              <p style={{ fontSize: "13px", color: "#4a7c5f", marginTop: "6px" }}>Tous les stocks sont OK</p>
            </div>
          ) : (
            alertesStock.map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", background: "#fff8e1", borderRadius: "8px", padding: "8px 10px", marginBottom: "6px" }}>
                <MdWarning size={16} color="#e67e00" style={{ flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: "12px", fontWeight: "600", color: "#7c5c00", margin: 0 }}>{s.nom || "Stock"}</p>
                  <p style={{ fontSize: "11px", color: "#7c5c00", margin: 0 }}>Quantité : {s.quantite ?? "—"} {s.unite || ""}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ===== CARTE STATISTIQUE =====
function CarteStats({ icone, valeur, label, couleurBg = "#f0f7f2", couleurBorder = "#c8e6d0", couleurValeur = "#1a3d2b" }) {
  return (
    <div style={{ background: couleurBg, border: `1px solid ${couleurBorder}`, borderRadius: "12px", padding: "16px" }}>
      <div style={{ marginBottom: "8px" }}>{icone}</div>
      <p style={{ fontSize: "24px", fontWeight: "700", color: couleurValeur, margin: 0 }}>{valeur}</p>
      <p style={{ fontSize: "12px", color: "#4a7c5f", margin: "2px 0 0" }}>{label}</p>
    </div>
  );
}