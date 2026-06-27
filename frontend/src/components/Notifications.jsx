import { useState, useEffect } from "react";
import {
  MdNotifications, MdCheckCircle, MdWarning, MdRefresh,
  MdDoneAll, MdInventory2, MdWbSunny, MdCalendarMonth,
  MdLocalHospital, MdInfo
} from "react-icons/md";

function iconeType(type) {
  switch (type) {
    case "STOCK":  return <MdInventory2   size={18} color="#1565c0" />;
    case "METEO":  return <MdWbSunny      size={18} color="#e67e00" />;
    case "AGENDA": return <MdCalendarMonth size={18} color="#2e7d32" />;
    case "SANTE":  return <MdLocalHospital size={18} color="#dc2626" />;
    default:       return <MdInfo          size={18} color="#555" />;
  }
}

function couleurType(type) {
  switch (type) {
    case "STOCK":  return { bg: "#e3f2fd", border: "#90caf9" };
    case "METEO":  return { bg: "#fff8e1", border: "#ffd54f" };
    case "AGENDA": return { bg: "#e8f5e9", border: "#a5d6a7" };
    case "SANTE":  return { bg: "#fef2f2", border: "#fecaca" };
    default:       return { bg: "#f5f5f5", border: "#e0e0e0" };
  }
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  });
}

export default function Notifications({ headers }) {
  const userId = localStorage.getItem("userId");

  const [notifications, setNotifications] = useState([]);
  const [chargement, setChargement]       = useState(false);
  const [filtre, setFiltre]               = useState("TOUTES"); // TOUTES | NON_LUES
  const [messageSucces, setMessageSucces] = useState("");

  useEffect(() => { chargerNotifications(); }, []);

  async function chargerNotifications() {
    setChargement(true);
    try {
      const res  = await fetch(`/api/notifications/${userId}`, { headers });
      const data = await res.json();
      setNotifications(Array.isArray(data) ? data : []);
    } catch { console.error("Erreur notifications"); }
    finally { setChargement(false); }
  }

  async function marquerLue(notifId) {
    try {
      await fetch(`/api/notifications/${notifId}/lire`, { method: "PUT", headers });
      setNotifications((prev) =>
        prev.map((n) => n.id === notifId ? { ...n, lu: true } : n)
      );
    } catch { console.error("Erreur marquage"); }
  }

  async function marquerToutesLues() {
    try {
      await fetch(`/api/notifications/utilisateur/${userId}/lire-toutes`, {
        method: "PUT", headers,
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, lu: true })));
      setMessageSucces("Toutes les notifications marquées comme lues.");
      setTimeout(() => setMessageSucces(""), 3000);
    } catch { console.error("Erreur marquage toutes"); }
  }

  const nonLues = notifications.filter((n) => !n.lu).length;

  const notifsFiltrees = notifications.filter((n) =>
    filtre === "TOUTES" || !n.lu
  );

  // Grouper par type pour les stats
  const parType = ["STOCK", "METEO", "AGENDA", "SANTE"].map((type) => ({
    type,
    count: notifications.filter((n) => n.type === type && !n.lu).length,
  })).filter((t) => t.count > 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* EN-TÊTE */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>
            Notifications
          </h2>
          <p style={{ fontSize: "13px", color: "#4a7c5f", margin: 0 }}>
            {nonLues > 0 ? `${nonLues} non lue${nonLues > 1 ? "s" : ""}` : "Tout est lu"}
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={chargerNotifications}
            style={{ background: "#f0f7f2", color: "#1a3d2b", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "8px 12px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
          >
            <MdRefresh size={16} /> Actualiser
          </button>
          {nonLues > 0 && (
            <button
              onClick={marquerToutesLues}
              style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "8px 14px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
            >
              <MdDoneAll size={16} /> Tout marquer comme lu
            </button>
          )}
        </div>
      </div>

      {/* STATS PAR TYPE */}
      {parType.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "10px" }}>
          {parType.map((t) => {
            const c = couleurType(t.type);
            return (
              <div key={t.type} style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: "10px", padding: "12px 14px", display: "flex", alignItems: "center", gap: "10px" }}>
                {iconeType(t.type)}
                <div>
                  <p style={{ fontSize: "18px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>{t.count}</p>
                  <p style={{ fontSize: "11px", color: "#4a7c5f", margin: 0 }}>{t.type}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MESSAGE SUCCÈS */}
      {messageSucces && (
        <div style={{ background: "#e8f5e9", border: "1px solid #a5d6a7", color: "#2e7d32", padding: "10px 14px", borderRadius: "8px", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px" }}>
          <MdCheckCircle size={16} /> {messageSucces}
        </div>
      )}

      {/* FILTRES */}
      <div style={{ display: "flex", gap: "6px" }}>
        {[["TOUTES", "Toutes"], ["NON_LUES", "Non lues"]].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFiltre(val)}
            style={{
              padding: "5px 16px", fontSize: "12px", fontWeight: "600",
              border: "1px solid #c8e6d0", borderRadius: "20px", cursor: "pointer",
              background: filtre === val ? "#1a3d2b" : "#fff",
              color:      filtre === val ? "#fff"    : "#4a7c5f",
            }}
          >
            {label} {val === "NON_LUES" && nonLues > 0 && `(${nonLues})`}
          </button>
        ))}
      </div>

      {/* LISTE */}
      {chargement ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#4a7c5f" }}>Chargement...</div>
      ) : notifsFiltrees.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "48px", textAlign: "center" }}>
          <MdNotifications size={48} color="#c8e6d0" />
          <p style={{ fontSize: "15px", fontWeight: "600", color: "#1a3d2b", marginTop: "12px" }}>
            {filtre === "NON_LUES" ? "Aucune notification non lue" : "Aucune notification"}
          </p>
          <p style={{ fontSize: "13px", color: "#4a7c5f", marginTop: "4px" }}>
            Les alertes stock, météo et agenda apparaîtront ici
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {notifsFiltrees.map((notif) => {
            const c = couleurType(notif.type);
            return (
              <div
                key={notif.id}
                style={{
                  background: notif.lu ? "#fafafa" : c.bg,
                  border: `1px solid ${notif.lu ? "#e5e7eb" : c.border}`,
                  borderLeft: `4px solid ${notif.lu ? "#e5e7eb" : c.border}`,
                  borderRadius: "10px",
                  padding: "12px 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  opacity: notif.lu ? 0.7 : 1,
                  transition: "opacity 0.2s",
                }}
              >
                {/* Icône type */}
                <div style={{ flexShrink: 0 }}>
                  {iconeType(notif.type)}
                </div>

                {/* Contenu */}
                <div style={{ flex: 1 }}>
                  <p style={{
                    fontSize: "14px",
                    fontWeight: notif.lu ? "400" : "600",
                    color: "#1a3d2b",
                    margin: "0 0 3px",
                  }}>
                    {notif.message}
                  </p>
                  <p style={{ fontSize: "11px", color: "#4a7c5f", margin: 0 }}>
                    {notif.type && (
                      <span style={{ marginRight: "8px", fontWeight: "600" }}>{notif.type}</span>
                    )}
                    {formatDate(notif.dateCreation)}
                  </p>
                </div>

                {/* Bouton marquer lue */}
                {!notif.lu && (
                  <button
                    onClick={() => marquerLue(notif.id)}
                    title="Marquer comme lue"
                    style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "6px", padding: "5px 10px", fontSize: "12px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", flexShrink: 0 }}
                  >
                    <MdCheckCircle size={13} /> Lu
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}