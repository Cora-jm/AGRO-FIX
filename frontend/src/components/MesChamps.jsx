import { useState, useEffect } from "react";
import {
  MdForest, MdCalendarMonth, MdSmartToy, MdInventory2,
  MdCheckCircle, MdWarning, MdError,
  MdLocationOn, MdStraighten, MdAdd, MdClose,
  MdBarChart, MdInfo
} from "react-icons/md";
import { GiWheat } from "react-icons/gi";

const labelStyle = {
  display: "block",
  fontSize: "13px",
  fontWeight: "600",
  color: "#1a3d2b",
  marginBottom: "4px",
};

const inputStyle = {
  width: "100%",
  border: "1px solid #c8e6d0",
  borderRadius: "8px",
  padding: "8px 12px",
  fontSize: "14px",
  color: "#1a3d2b",
  backgroundColor: "#fff",
  outline: "none",
};

const CULTURES = [
  { id: 1, nom: "Maïs" },
  { id: 2, nom: "Tomate" },
  { id: 3, nom: "Manioc" },
  { id: 4, nom: "Piment" },
  { id: 5, nom: "Arachide" },
  { id: 6, nom: "Banane-plantain" },
  { id: 7, nom: "Oignon" },
];

function couleurStatut(statut) {
  switch (statut) {
    case "EN_PREPARATION": return { bg: "#e3f2fd", color: "#1565c0" };
    case "EN_COURS":       return { bg: "#e8f5e9", color: "#2e7d32" };
    case "RECOLTE":        return { bg: "#fff8e1", color: "#e65100" };
    default:               return { bg: "#f5f5f5", color: "#555" };
  }
}

function BoutonAction({ onClick, couleur, disabled, children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? "#ccc" : couleur,
        color: "#fff",
        border: "none",
        borderRadius: "6px",
        padding: "6px 14px",
        fontSize: "12px",
        fontWeight: "600",
        cursor: disabled ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        gap: "5px",
      }}
    >
      {children}
    </button>
  );
}

function SimulationResultat({ texte }) {
  const lignes = texte.split("\n").filter((l) => l.trim() !== "");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      {lignes.map((ligne, i) => {
        const isTotal    = ligne.includes("Investissement total") || ligne.includes("total");
        const isRevenu   = ligne.includes("Revenu brut");
        const isMarge    = ligne.includes("MARGE NETTE");
        const isBlocage  = ligne.includes("BLOCAGE") || ligne.includes("BUDGET INSUFFISANT");
        const isAlerte   = ligne.includes("ALERTE") || ligne.includes("déconseillée");
        const isConseil  = ligne.includes("Consultez") || ligne.includes("alternative");
        const isSep      = ligne.includes("---") || ligne.includes("===");
        const isMargePos = isMarge && !ligne.includes("-");

        if (isSep) return <hr key={i} style={{ border: "none", borderTop: "1px solid #c8e6d0", margin: "4px 0" }} />;

        if (isBlocage) return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "8px 12px" }}>
            <MdError size={18} color="#dc2626" />
            <span style={{ fontSize: "13px", fontWeight: "700", color: "#dc2626" }}>{ligne.replace(/[=🚫⛔]/g, "").trim()}</span>
          </div>
        );

        if (isAlerte) return (
          <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", background: "#fff8e1", border: "1px solid #ffd54f", borderRadius: "8px", padding: "8px 12px" }}>
            <MdWarning size={16} color="#e67e00" />
            <span style={{ fontSize: "12px", color: "#7c5c00" }}>{ligne.replace(/[⚠️🚫]/g, "").trim()}</span>
          </div>
        );

        if (isConseil) return (
          <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", padding: "4px 0" }}>
            <MdInfo size={15} color="#1565c0" />
            <span style={{ fontSize: "12px", color: "#1565c0" }}>{ligne.replace(/[⚠️]/g, "").trim()}</span>
          </div>
        );

        if (isMarge) return (
          <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: isMargePos ? "#e8f5e9" : "#fef2f2", borderRadius: "8px", padding: "8px 12px" }}>
            <span style={{ fontSize: "13px", fontWeight: "700", color: isMargePos ? "#2e7d32" : "#dc2626" }}>Marge nette</span>
            <span style={{ fontSize: "15px", fontWeight: "700", color: isMargePos ? "#2e7d32" : "#dc2626" }}>{ligne.split(":")[1]?.trim()}</span>
          </div>
        );

        if (isTotal || isRevenu) {
          const [cle, val] = ligne.split(":");
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #f0f7f2" }}>
              <span style={{ fontSize: "13px", fontWeight: "600", color: "#1a3d2b" }}>{cle?.trim()}</span>
              <span style={{ fontSize: "13px", fontWeight: "700", color: "#1a3d2b" }}>{val?.trim()}</span>
            </div>
          );
        }

        if (ligne.includes(":") || ligne.includes("→")) {
          const parties = ligne.split(/:|→/);
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0" }}>
              <span style={{ fontSize: "12px", color: "#4a7c5f" }}>{parties[0]?.trim()}</span>
              <span style={{ fontSize: "12px", fontWeight: "600", color: "#1a3d2b" }}>{parties[parties.length - 1]?.trim()}</span>
            </div>
          );
        }

        return <p key={i} style={{ fontSize: "13px", fontWeight: "700", color: "#1a3d2b", margin: "4px 0" }}>{ligne.replace(/[=]/g, "").trim()}</p>;
      })}
    </div>
  );
}

export default function MesChamps({ headers }) {
  const userId = localStorage.getItem("userId");

  const [champs, setChamps]                   = useState([]);
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);
  const [chargement, setChargement]           = useState(false);
  const [messageSucces, setMessageSucces]     = useState("");
  const [messageErreur, setMessageErreur]     = useState("");
  const [simulation, setSimulation]           = useState(null);
  const [simulationEnCours, setSimulationEnCours] = useState(false);
  const [conseilEnCours, setConseilEnCours]   = useState(null);
  const [conseilTexte, setConseilTexte]       = useState("");
  const [conseilChargement, setConseilChargement] = useState(false);
  const [stockEnCours, setStockEnCours]       = useState(null);
  const [stockTexte, setStockTexte]           = useState("");
  const [stockChargement, setStockChargement] = useState(false);
  const [agendaChargement, setAgendaChargement] = useState(null);

  const [form, setForm] = useState({
    nom: "", superficie: "", localisation: "",
    dateSemis: "", statut: "EN_PREPARATION",
    cultureId: "", budget: "",
  });

  useEffect(() => { chargerChamps(); }, []);

  async function chargerChamps() {
    try {
      const res  = await fetch(`/api/champs/utilisateur/${userId}`, { headers });
      const data = await res.json();
      if (Array.isArray(data)) {
        const propres = data.map((c) => ({
          id: c.id,
          nom: c.nom,
          superficie: c.superficie,
          localisation: c.localisation,
          dateSemis: c.dateSemis,
          statut: c.statut,
          cultureNom: c.culture?.nom || "—",
        }));
        setChamps(propres);
        localStorage.setItem("champs", JSON.stringify(propres));
      }
    } catch { console.error("Erreur chargement champs"); }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (["superficie", "cultureId", "budget"].includes(e.target.name)) setSimulation(null);
  }

  function reinitialiser() {
    setForm({ nom: "", superficie: "", localisation: "", dateSemis: "", statut: "EN_PREPARATION", cultureId: "", budget: "" });
    setSimulation(null);
    setMessageErreur("");
    setMessageSucces("");
  }

  async function simulerFinances() {
    setMessageErreur("");
    setSimulationEnCours(true);
    setSimulation(null);
    try {
      let url = `/api/finance/conseils-champ?superficie=${form.superficie}&cultureId=${form.cultureId}`;
      if (form.budget) url += `&budget=${form.budget}`;
      const res = await fetch(url, { method: "POST", headers });
      setSimulation(await res.text());
    } catch { setMessageErreur("Erreur lors de la simulation financière."); }
    finally { setSimulationEnCours(false); }
  }

  async function creerChamp(e) {
  e.preventDefault();
  setChargement(true);
  setMessageSucces("");
  setMessageErreur("");
  try {
    // On passe tout en query params au lieu d'un body JSON
    const params = new URLSearchParams({
      utilisateurId: userId,
      cultureId: form.cultureId,
      nom: form.nom,
      superficie: form.superficie,
      localisation: form.localisation || "",
      dateSemis: form.dateSemis,
      statut: form.statut,
    });

    const res = await fetch(`/api/champs/creer?${params.toString()}`, {
  method: "POST",
  headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` },
});

// Lis le texte d'abord, puis parse si possible
const texte = await res.text();
const data = texte ? JSON.parse(texte) : {};
if (!res.ok) throw new Error(data.message || texte || "Erreur lors de la création");
await chargerChamps();
setMessageSucces(`Champ "${data.nom}" créé avec succès !`);
setAfficherFormulaire(false);
reinitialiser();
  } catch (err) {
    setMessageErreur(err.message);
  } finally {
    setChargement(false);
  }
}

  async function genererAgenda(champId) {
    setAgendaChargement(champId);
    setMessageSucces("");
    setMessageErreur("");
    try {
      const res = await fetch(`/api/agenda/generer/champ/${champId}`, { method: "POST", headers });
      setMessageSucces(await res.text());
    } catch { setMessageErreur("Erreur lors de la génération de l'agenda."); }
    finally { setAgendaChargement(null); }
  }

  async function obtenirConseil(champId) {
    if (conseilEnCours === champId) { setConseilEnCours(null); setConseilTexte(""); return; }
    setConseilEnCours(champId);
    setConseilTexte("");
    setConseilChargement(true);
    try {
      const res = await fetch(`/api/conseils/champ/${champId}`, { headers });
      setConseilTexte(await res.text());
    } catch { setConseilTexte("Impossible de récupérer le conseil IA."); }
    finally { setConseilChargement(false); }
  }

  async function verifierStock(champId) {
    if (stockEnCours === champId) { setStockEnCours(null); setStockTexte(""); return; }
    setStockEnCours(champId);
    setStockTexte("");
    setStockChargement(true);
    try {
      const res = await fetch(`/api/stocks/verification-champ/${champId}`, { headers });
      setStockTexte(await res.text());
    } catch { setStockTexte("Impossible de vérifier les stocks."); }
    finally { setStockChargement(false); }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* EN-TÊTE */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Mes Champs</h2>
          <p style={{ fontSize: "13px", color: "#4a7c5f", margin: 0 }}>
            {champs.length} champ{champs.length > 1 ? "s" : ""} enregistré{champs.length > 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => { setAfficherFormulaire(!afficherFormulaire); reinitialiser(); }}
          style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "9px 16px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
        >
          {afficherFormulaire ? <MdClose size={16} /> : <MdAdd size={16} />}
          {afficherFormulaire ? "Annuler" : "Nouveau champ"}
        </button>
      </div>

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
          <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", marginBottom: "16px" }}>Nouveau champ</h3>
          <form onSubmit={creerChamp} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Nom du champ</label>
                <input name="nom" value={form.nom} onChange={handleChange} required placeholder="Ex: Champ Sud Obala" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Superficie (hectares)</label>
                <input name="superficie" value={form.superficie} onChange={handleChange} required type="number" step="0.1" min="0.1" placeholder="Ex: 2.5" style={inputStyle} />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Culture</label>
                <select name="cultureId" value={form.cultureId} onChange={handleChange} required style={inputStyle}>
                  <option value="">-- Choisir une culture --</option>
                  {CULTURES.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Budget (FCFA) <span style={{ fontWeight: "400", color: "#4a7c5f" }}>— optionnel</span></label>
                <input name="budget" value={form.budget} onChange={handleChange} type="number" min="0" placeholder="Ex: 200000" style={inputStyle} />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Localisation</label>
                <input name="localisation" value={form.localisation} onChange={handleChange} placeholder="Ex: Obala, Soa, Mfou" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Date de semis</label>
                <input name="dateSemis" value={form.dateSemis} onChange={handleChange} type="date" required style={inputStyle} />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Statut</label>
                <select name="statut" value={form.statut} onChange={handleChange} style={inputStyle}>
                  <option value="EN_PREPARATION">En préparation</option>
                  <option value="EN_COURS">En cours</option>
                  <option value="RECOLTE">Récolte</option>
                </select>
              </div>
            </div>

            <div style={{ background: "#f0f7f2", borderRadius: "10px", padding: "14px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <MdBarChart size={20} color="#1a3d2b" />
                  <div>
                    <p style={{ fontSize: "13px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Simulation financière</p>
                    <p style={{ fontSize: "12px", color: "#4a7c5f", margin: 0 }}>Calcule le coût, la marge et vérifie le budget</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={simulerFinances}
                  disabled={simulationEnCours || !form.superficie || !form.cultureId}
                  style={{
                    background: simulationEnCours || !form.superficie || !form.cultureId ? "#ccc" : "#0d47a1",
                    color: "#fff", border: "none", borderRadius: "8px",
                    padding: "8px 16px", fontSize: "13px", fontWeight: "600",
                    cursor: simulationEnCours || !form.superficie || !form.cultureId ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", gap: "6px",
                  }}
                >
                  <MdBarChart size={15} />
                  {simulationEnCours ? "Calcul en cours..." : "Simuler"}
                </button>
              </div>
              {simulation && (
                <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "14px" }}>
                  <SimulationResultat texte={simulation} />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={chargement}
              style={{
                background: chargement ? "#4a7c5f" : "#1a3d2b",
                color: "#fff", border: "none", borderRadius: "8px",
                padding: "10px", fontSize: "14px", fontWeight: "600",
                cursor: chargement ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              }}
            >
              <MdCheckCircle size={17} />
              {chargement ? "Création en cours..." : "Créer le champ"}
            </button>
          </form>
        </div>
      )}

      {/* LISTE DES CHAMPS */}
      {champs.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "48px", textAlign: "center" }}>
          <MdForest size={48} color="#c8e6d0" />
          <p style={{ fontSize: "15px", fontWeight: "600", color: "#1a3d2b", marginTop: "12px" }}>Aucun champ enregistré</p>
          <p style={{ fontSize: "13px", color: "#4a7c5f", marginTop: "4px" }}>Clique sur "Nouveau champ" pour commencer</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {champs.map((champ) => {
            const statut      = couleurStatut(champ.statut);
            const conseilActif = conseilEnCours === champ.id;
            const stockActif  = stockEnCours === champ.id;

            return (
              <div key={champ.id} style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "16px" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
                  <div>
                    <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>{champ.nom}</h3>
                    <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", marginTop: "5px" }}>
                      <span style={{ fontSize: "12px", color: "#4a7c5f", display: "flex", alignItems: "center", gap: "3px" }}>
                        <MdLocationOn size={13} /> {champ.localisation || "—"}
                      </span>
                      <span style={{ fontSize: "12px", color: "#4a7c5f", display: "flex", alignItems: "center", gap: "3px" }}>
                        <GiWheat size={13} /> {champ.cultureNom || "—"}
                      </span>
                      <span style={{ fontSize: "12px", color: "#4a7c5f", display: "flex", alignItems: "center", gap: "3px" }}>
                        <MdStraighten size={13} /> {champ.superficie} ha
                      </span>
                      <span style={{ fontSize: "12px", color: "#4a7c5f", display: "flex", alignItems: "center", gap: "3px" }}>
                        <MdCalendarMonth size={13} /> {champ.dateSemis || "—"}
                      </span>
                    </div>
                  </div>
                  <span style={{ background: statut.bg, color: statut.color, fontSize: "11px", fontWeight: "600", padding: "3px 10px", borderRadius: "20px", whiteSpace: "nowrap" }}>
                    {champ.statut?.replace(/_/g, " ")}
                  </span>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <BoutonAction couleur="#1a3d2b" disabled={agendaChargement === champ.id} onClick={() => genererAgenda(champ.id)}>
                    <MdCalendarMonth size={14} />
                    {agendaChargement === champ.id ? "Génération..." : "Générer l'agenda"}
                  </BoutonAction>
                  <BoutonAction couleur="#0d47a1" onClick={() => obtenirConseil(champ.id)}>
                    <MdSmartToy size={14} />
                    {conseilActif ? "Fermer le conseil" : "Conseil météo IA"}
                  </BoutonAction>
                  <BoutonAction couleur="#0d47a1" onClick={() => verifierStock(champ.id)}>
                    <MdInventory2 size={14} />
                    {stockActif ? "Fermer stocks" : "Vérifier stocks"}
                  </BoutonAction>
                </div>

                {conseilActif && (
                  <div style={{ marginTop: "12px", background: "#e3f2fd", border: "1px solid #90caf9", borderRadius: "8px", padding: "14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
                      <MdSmartToy size={16} color="#0d47a1" />
                      <span style={{ fontSize: "13px", fontWeight: "700", color: "#0d47a1" }}>Conseil météo IA</span>
                    </div>
                    {conseilChargement
                      ? <p style={{ fontSize: "13px", color: "#1565c0", fontStyle: "italic", margin: 0 }}>Analyse en cours...</p>
                      : <p style={{ fontSize: "13px", color: "#0d47a1", lineHeight: "1.7", margin: 0, whiteSpace: "pre-wrap" }}>{conseilTexte}</p>
                    }
                  </div>
                )}

                {stockActif && (
                  <div style={{ marginTop: "12px", background: "#e3f2fd", border: "1px solid #90caf9", borderRadius: "8px", padding: "14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
                      <MdInventory2 size={16} color="#0d47a1" />
                      <span style={{ fontSize: "13px", fontWeight: "700", color: "#0d47a1" }}>Stocks vs Surface</span>
                    </div>
                    {stockChargement
                      ? <p style={{ fontSize: "13px", color: "#0d47a1", fontStyle: "italic", margin: 0 }}>Vérification en cours...</p>
                      : <p style={{ fontSize: "13px", color: "#0d47a1", lineHeight: "1.7", margin: 0, whiteSpace: "pre-wrap" }}>{stockTexte}</p>
                    }
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}