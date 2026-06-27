import { useState, useEffect } from "react";
import {
  MdAdd, MdClose, MdCheckCircle, MdWarning, MdRefresh, MdInfo
} from "react-icons/md";
import { GiMedicines, GiChicken } from "react-icons/gi";

const labelStyle = {
  display: "block", fontSize: "13px", fontWeight: "600",
  color: "#1a3d2b", marginBottom: "4px",
};

const inputStyle = {
  width: "100%", border: "1px solid #c8e6d0", borderRadius: "8px",
  padding: "8px 12px", fontSize: "14px", color: "#1a3d2b",
  backgroundColor: "#fff", outline: "none",
};

const TYPES_MEDICAMENT = [
  { value: "VACCIN",          label: "Vaccin" },
  { value: "VITAMINE",        label: "Vitamine" },
  { value: "ANTIBIOTIQUE",    label: "Antibiotique" },
  { value: "ANTIPARASITAIRE", label: "Antiparasitaire" },
];

function couleurType(type) {
  switch (type) {
    case "VACCIN":          return { bg: "#e3f2fd", color: "#1565c0" };
    case "VITAMINE":        return { bg: "#e8f5e9", color: "#2e7d32" };
    case "ANTIBIOTIQUE":    return { bg: "#fef2f2", color: "#dc2626" };
    case "ANTIPARASITAIRE": return { bg: "#fff8e1", color: "#e67e00" };
    default:                return { bg: "#f5f5f5", color: "#555" };
  }
}

function joursAvantPeremption(dateStr) {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24));
}

export default function Provenderie({ headers }) {
  const userId  = localStorage.getItem("userId");
// APRÈS
function safeparse(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    localStorage.removeItem(key);
    return [];
  }
}

const elevages = safeparse("elevages");
  const [elevageSelectionne, setElevageSelectionne] = useState(elevages[0]?.id || null);
  const [medicaments, setMedicaments]               = useState([]);
  const [alertes, setAlertes]                       = useState([]);
  const [peremptions, setPeremptions]               = useState([]);
  const [consommation, setConsommation]             = useState(null);
  const [chargement, setChargement]                 = useState(false);
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);
  const [messageSucces, setMessageSucces]           = useState("");
  const [messageErreur, setMessageErreur]           = useState("");

  const [form, setForm] = useState({
    nom: "", type: "VACCIN", quantite: "", unite: "DOSE",
    datePeremption: "", maladieCiblee: "",
  });

  useEffect(() => {
    if (elevageSelectionne) chargerDonnees(elevageSelectionne);
    chargerAlertes();
  }, [elevageSelectionne]);

  async function chargerDonnees(elevageId) {
    setChargement(true);
    try {
      const [resMeds, resConso] = await Promise.all([
        fetch(`/api/provenderie/elevage/${elevageId}`, { headers }),
        fetch(`/api/provenderie/elevage/${elevageId}/consommation`, { headers }),
      ]);
      const meds  = await resMeds.json();
      const conso = await resConso.text();
      setMedicaments(Array.isArray(meds) ? meds : []);
      setConsommation(conso);
    } catch { console.error("Erreur provenderie"); }
    finally { setChargement(false); }
  }

  async function chargerAlertes() {
    try {
      const [resAlertes, resPeremptions] = await Promise.all([
        fetch(`/api/provenderie/utilisateur/${userId}/alertes-provende`, { headers }),
        fetch(`/api/provenderie/utilisateur/${userId}/peremptions`, { headers }),
      ]);
      const al = await resAlertes.json();
      const pe = await resPeremptions.json();
      setAlertes(Array.isArray(al) ? al : []);
      setPeremptions(Array.isArray(pe) ? pe : []);
    } catch { console.error("Erreur alertes provenderie"); }
  }

  async function enregistrerMedicament(e) {
    e.preventDefault();
    setMessageSucces(""); setMessageErreur("");
    try {
      const body = {
        nom:           form.nom,
        type:          form.type,
        quantite:      parseFloat(form.quantite),
        unite:         form.unite,
        datePeremption: form.datePeremption || null,
        maladieCiblee: form.maladieCiblee,
        utilisateur:   { id: parseInt(userId) },
        elevage:       elevageSelectionne ? { id: parseInt(elevageSelectionne) } : null,
      };
      const res  = await fetch("/api/provenderie/medicament", { method: "POST", headers, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error("Erreur enregistrement");
      setMedicaments((prev) => [data, ...prev]);
      setMessageSucces(`"${data.nom}" enregistré avec succès !`);
      setAfficherFormulaire(false);
      setForm({ nom: "", type: "VACCIN", quantite: "", unite: "DOSE", datePeremption: "", maladieCiblee: "" });
    } catch (err) { setMessageErreur(err.message); }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* EN-TÊTE */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Provenderie</h2>
          <p style={{ fontSize: "13px", color: "#4a7c5f", margin: 0 }}>
            Vaccins, vitamines et médicaments pour vos élevages
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={() => { chargerAlertes(); if (elevageSelectionne) chargerDonnees(elevageSelectionne); }}
            style={{ background: "#f0f7f2", color: "#1a3d2b", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "8px 12px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}>
            <MdRefresh size={16} /> Actualiser
          </button>
          <button
            onClick={() => setAfficherFormulaire(!afficherFormulaire)}
            style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "9px 16px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
          >
            {afficherFormulaire ? <MdClose size={16} /> : <MdAdd size={16} />}
            {afficherFormulaire ? "Annuler" : "Ajouter"}
          </button>
        </div>
      </div>

      {/* ALERTES GLOBALES */}
      {(alertes.length > 0 || peremptions.length > 0) && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {alertes.map((a, i) => (
            <div key={i} style={{ background: "#fff8e1", border: "1px solid #ffd54f", borderRadius: "8px", padding: "10px 14px", fontSize: "13px", color: "#7c5c00", display: "flex", alignItems: "center", gap: "8px" }}>
              <MdWarning size={16} color="#e67e00" /> {a}
            </div>
          ))}
          {peremptions.map((p, i) => {
            const jours = joursAvantPeremption(p.datePeremption);
            return (
              <div key={i} style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "10px 14px", fontSize: "13px", color: "#dc2626", display: "flex", alignItems: "center", gap: "8px" }}>
                <MdWarning size={16} /> {p.nom} — expire dans {jours} jour{jours > 1 ? "s" : ""}
              </div>
            );
          })}
        </div>
      )}

      {/* MESSAGES */}
      {messageSucces && (
        <div style={{ background: "#e8f5e9", border: "1px solid #a5d6a7", color: "#2e7d32", padding: "10px 14px", borderRadius: "8px", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px" }}>
          <MdCheckCircle size={16} /> {messageSucces}
        </div>
      )}
      {messageErreur && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "10px 14px", borderRadius: "8px", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px" }}>
          <MdWarning size={16} /> {messageErreur}
        </div>
      )}

      {/* FORMULAIRE */}
      {afficherFormulaire && (
        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "20px" }}>
          <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", marginBottom: "14px" }}>Nouveau médicament / vaccin</h3>
          <form onSubmit={enregistrerMedicament} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Nom du produit</label>
                <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required placeholder="Ex: Vaccin Gumboro" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} style={inputStyle}>
                  {TYPES_MEDICAMENT.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Quantité</label>
                <input type="number" min="0" step="0.1" value={form.quantite} onChange={(e) => setForm({ ...form, quantite: e.target.value })} required placeholder="Ex: 100" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Unité</label>
                <select value={form.unite} onChange={(e) => setForm({ ...form, unite: e.target.value })} style={inputStyle}>
                  {["DOSE", "ML", "KG", "FLACON", "COMPRIME"].map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Maladie ciblée</label>
                <input value={form.maladieCiblee} onChange={(e) => setForm({ ...form, maladieCiblee: e.target.value })} placeholder="Ex: Gumboro, Newcastle" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Date de péremption <span style={{ fontWeight: "400", color: "#4a7c5f" }}>— optionnel</span></label>
                <input type="date" value={form.datePeremption} onChange={(e) => setForm({ ...form, datePeremption: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <button type="submit" style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "10px", fontSize: "14px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              <MdCheckCircle size={16} /> Enregistrer
            </button>
          </form>
        </div>
      )}

      {/* SÉLECTEUR ÉLEVAGE */}
      {elevages.length === 0 ? (
        <div style={{ background: "#fff8e1", border: "1px solid #ffd54f", borderRadius: "10px", padding: "14px", display: "flex", alignItems: "center", gap: "10px" }}>
          <MdInfo size={18} color="#e67e00" />
          <p style={{ fontSize: "13px", color: "#7c5c00", margin: 0 }}>
            Crée d'abord un élevage dans "Mes Élevages" pour voir les médicaments associés.
          </p>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#1a3d2b" }}>Élevage :</span>
            {elevages.map((e) => (
              <button
                key={e.id}
                onClick={() => setElevageSelectionne(e.id)}
                style={{
                  padding: "5px 14px", fontSize: "12px", fontWeight: "600",
                  border: "1px solid #c8e6d0", borderRadius: "20px", cursor: "pointer",
                  background: elevageSelectionne === e.id ? "#1a3d2b" : "#fff",
                  color:      elevageSelectionne === e.id ? "#fff"    : "#4a7c5f",
                  display: "flex", alignItems: "center", gap: "5px",
                }}
              >
                <GiChicken size={13} /> {e.nom}
              </button>
            ))}
          </div>

          {/* Consommation quotidienne */}
          {consommation && (
            <div style={{ background: "#e3f2fd", border: "1px solid #90caf9", borderRadius: "10px", padding: "12px 14px", display: "flex", alignItems: "center", gap: "10px" }}>
              <MdInfo size={18} color="#1565c0" />
              <p style={{ fontSize: "13px", color: "#0d47a1", margin: 0, lineHeight: "1.5" }}>{consommation}</p>
            </div>
          )}

          {/* Liste médicaments */}
          {chargement ? (
            <div style={{ textAlign: "center", padding: "30px", color: "#4a7c5f" }}>Chargement...</div>
          ) : medicaments.length === 0 ? (
            <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "40px", textAlign: "center" }}>
              <GiMedicines size={44} color="#c8e6d0" />
              <p style={{ fontSize: "15px", fontWeight: "600", color: "#1a3d2b", marginTop: "12px" }}>Aucun médicament enregistré</p>
              <p style={{ fontSize: "13px", color: "#4a7c5f" }}>Clique sur "Ajouter" pour enregistrer un vaccin ou médicament</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "10px" }}>
              {medicaments.map((m) => {
                const type   = couleurType(m.type);
                const jours  = joursAvantPeremption(m.datePeremption);
                const danger = jours !== null && jours <= 7;

                return (
                  <div
                    key={m.id}
                    style={{ background: "#fff", border: `1px solid ${danger ? "#fecaca" : "#c8e6d0"}`, borderLeft: `4px solid ${danger ? "#dc2626" : "#4caf72"}`, borderRadius: "10px", padding: "14px" }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div style={{ width: "32px", height: "32px", background: type.bg, borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <GiMedicines size={16} color={type.color} />
                        </div>
                        <div>
                          <p style={{ fontSize: "14px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>{m.nom}</p>
                          {m.maladieCiblee && <p style={{ fontSize: "11px", color: "#4a7c5f", margin: 0 }}>{m.maladieCiblee}</p>}
                        </div>
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "600", padding: "2px 8px", borderRadius: "12px", background: type.bg, color: type.color, whiteSpace: "nowrap" }}>
                        {TYPES_MEDICAMENT.find((t) => t.value === m.type)?.label || m.type}
                      </span>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <p style={{ fontSize: "18px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>
                        {m.quantite} <span style={{ fontSize: "12px", fontWeight: "400", color: "#4a7c5f" }}>{m.unite}</span>
                      </p>
                      {jours !== null && (
                        <span style={{ fontSize: "11px", fontWeight: "600", padding: "2px 8px", borderRadius: "12px", background: danger ? "#fef2f2" : "#f0f7f2", color: danger ? "#dc2626" : "#4a7c5f" }}>
                          {danger ? `Expire dans ${jours}j !` : `Exp. ${new Date(m.datePeremption).toLocaleDateString("fr-FR")}`}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}