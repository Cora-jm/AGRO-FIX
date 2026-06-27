import { useState, useEffect } from "react";
import {
  MdAdd, MdClose, MdCheckCircle, MdWarning,
  MdCalendarMonth, MdSmartToy, MdBarChart, MdInfo,
  MdLocationOn, MdExpandMore, MdExpandLess
} from "react-icons/md";
import { GiChicken, GiWeight, GiEggClutch } from "react-icons/gi";
import { FaSkullCrossbones } from "react-icons/fa";

const labelStyle = {
  display: "block", fontSize: "13px", fontWeight: "600",
  color: "#1a3d2b", marginBottom: "4px",
};

const inputStyle = {
  width: "100%", border: "1px solid #c8e6d0", borderRadius: "8px",
  padding: "8px 12px", fontSize: "14px", color: "#1a3d2b",
  backgroundColor: "#fff", outline: "none",
};

const TYPES_ELEVAGE = [
  { id: 1, nom: "Poulets de chair" },
  { id: 2, nom: "Poules pondeuses" },
  { id: 3, nom: "Porcs (Engraissement)" },
  { id: 4, nom: "Lapins (Cuniculture)" },
  { id: 5, nom: "Poissons (Pisciculture)" },
  { id: 6, nom: "Bovins (Embouche)" },
];

const TYPES_AVEC_PONTE = [2];

function couleurStatut(statut) {
  switch (statut) {
    case "DEMARRAGE":  return { bg: "#e3f2fd", color: "#1565c0" };
    case "CROISSANCE": return { bg: "#e8f5e9", color: "#2e7d32" };
    case "VENTE":      return { bg: "#fff8e1", color: "#e65100" };
    default:           return { bg: "#f5f5f5", color: "#555" };
  }
}

function BoutonAction({ onClick, couleur, disabled, actif, children }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: disabled ? "#ccc" : actif ? "#333" : couleur,
      color: "#fff", border: "none", borderRadius: "6px",
      padding: "6px 14px", fontSize: "12px", fontWeight: "600",
      cursor: disabled ? "not-allowed" : "pointer",
      display: "flex", alignItems: "center", gap: "5px",
    }}>
      {children}
    </button>
  );
}

function SimulationResultat({ texte }) {
  const lignes = texte.split("\n").filter((l) => l.trim() !== "");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      {lignes.map((ligne, i) => {
        const isMarge    = ligne.includes("MARGE") || ligne.includes("Marge");
        const isBlocage  = ligne.includes("BLOCAGE") || ligne.includes("BUDGET INSUFFISANT");
        const isAlerte   = ligne.includes("ALERTE") || ligne.includes("déconseillée");
        const isConseil  = ligne.includes("Consultez") || ligne.includes("alternative");
        const isSep      = ligne.includes("---") || ligne.includes("===");
        const isTotal    = ligne.includes("total") || ligne.includes("Investissement");
        const isRevenu   = ligne.includes("Revenu");
        const isMargePos = isMarge && !ligne.includes("-");

        if (isSep) return <hr key={i} style={{ border: "none", borderTop: "1px solid #c8e6d0", margin: "4px 0" }} />;
        if (isBlocage) return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "8px 12px" }}>
            <MdWarning size={16} color="#dc2626" />
            <span style={{ fontSize: "13px", fontWeight: "700", color: "#dc2626" }}>{ligne.replace(/[=⛔🚫]/g, "").trim()}</span>
          </div>
        );
        if (isAlerte) return (
          <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", background: "#fff8e1", border: "1px solid #ffd54f", borderRadius: "8px", padding: "8px 12px" }}>
            <MdWarning size={15} color="#e67e00" />
            <span style={{ fontSize: "12px", color: "#7c5c00" }}>{ligne.replace(/[⚠️⛔]/g, "").trim()}</span>
          </div>
        );
        if (isConseil) return (
          <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", padding: "3px 0" }}>
            <MdInfo size={14} color="#1565c0" />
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

export default function MesElevages({ headers }) {
  const userId = localStorage.getItem("userId");

  const [elevages, setElevages]                     = useState([]);
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);
  const [chargement, setChargement]                 = useState(false);
  const [messageSucces, setMessageSucces]           = useState("");
  const [messageErreur, setMessageErreur]           = useState("");
  const [simulation, setSimulation]                 = useState(null);
  const [simulationEnCours, setSimulationEnCours]   = useState(false);
  const [panelOuvert, setPanelOuvert]               = useState(null);
  const [conseilEnCours, setConseilEnCours]         = useState(null);
  const [conseilTexte, setConseilTexte]             = useState("");
  const [conseilLoad, setConseilLoad]               = useState(false);
  const [productions, setProductions]               = useState({});
  const [formPesee, setFormPesee]                   = useState({ semaine: "", poidsMoyenObserve: "" });
  const [formMortalite, setFormMortalite]           = useState({ nombreMorts: "", cause: "Indéterminée" });
  const [formPonte, setFormPonte]                   = useState({ nombreOeufs: "", nombrePoules: "" });
  const [ongletProd, setOngletProd]                 = useState({});

  const [form, setForm] = useState({
    nom: "", quantiteInitiale: "", localisation: "",
    dateDemarrage: "", statut: "DEMARRAGE", typeElevageId: "",
  });

  useEffect(() => { chargerElevages(); }, []);

  async function chargerElevages() {
    try {
      const res  = await fetch(`/api/elevages/utilisateur/${userId}`, { headers });
      const data = await res.json();
      if (Array.isArray(data)) {
        const propres = data.map((e) => ({
          id: e.id,
          nom: e.nom,
          quantiteInitiale: e.quantiteInitiale,
          localisation: e.localisation,
          dateDemarrage: e.dateDemarrage,
          statut: e.statut,
          typeNom: e.typeElevage?.nom || "—",
          typeElevageId: e.typeElevage?.id,
        }));
        setElevages(propres);
        localStorage.setItem("elevages", JSON.stringify(propres));
      }
    } catch { console.error("Erreur chargement élevages"); }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (["quantiteInitiale", "typeElevageId"].includes(e.target.name)) setSimulation(null);
  }

  function reinitialiser() {
    setForm({ nom: "", quantiteInitiale: "", localisation: "", dateDemarrage: "", statut: "DEMARRAGE", typeElevageId: "" });
    setSimulation(null);
    setMessageErreur("");
    setMessageSucces("");
  }

  async function simulerFinances() {
    setMessageErreur("");
    setSimulationEnCours(true);
    setSimulation(null);
    try {
      const url = `/api/finance/conseils-elevage?quantiteInitiale=${form.quantiteInitiale}&typeElevageId=${form.typeElevageId}`;
      const res = await fetch(url, { method: "POST", headers });
      setSimulation(await res.text());
    } catch { setMessageErreur("Erreur simulation financière."); }
    finally { setSimulationEnCours(false); }
  }

  async function creerElevage(e) {
    e.preventDefault();
    setChargement(true);
    setMessageSucces("");
    setMessageErreur("");
    try {
      const params = new URLSearchParams({
        utilisateurId: parseInt(userId),
        typeElevageId: parseInt(form.typeElevageId),
        nom: form.nom,
        quantiteInitiale: parseInt(form.quantiteInitiale),
        localisation: form.localisation || "",
        dateDemarrage: form.dateDemarrage,
        statut: form.statut,
      });
      const res = await fetch(`/api/elevages/creer?${params.toString()}`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` },
      });
      const texte = await res.text();
      const data = texte ? JSON.parse(texte) : {};
      if (!res.ok) throw new Error(data.message || "Erreur création élevage");
      await chargerElevages();
      setMessageSucces(`Élevage "${data.nom}" créé avec succès !`);
      setAfficherFormulaire(false);
      reinitialiser();
    } catch (err) { setMessageErreur(err.message); }
    finally { setChargement(false); }
  }

  async function genererAgenda(elevageId) {
    setMessageSucces(""); setMessageErreur("");
    try {
      const res = await fetch(`/api/agenda/generer/elevage/${elevageId}`, { method: "POST", headers });
      setMessageSucces(await res.text());
    } catch { setMessageErreur("Erreur génération agenda."); }
  }

  async function obtenirConseil(elevageId) {
    if (conseilEnCours === elevageId) { setConseilEnCours(null); setConseilTexte(""); return; }
    setConseilEnCours(elevageId);
    setConseilTexte("");
    setConseilLoad(true);
    try {
      const res = await fetch(`/api/conseils/elevage/${elevageId}`, { headers });
      setConseilTexte(await res.text());
    } catch { setConseilTexte("Impossible de récupérer le conseil IA."); }
    finally { setConseilLoad(false); }
  }

  async function chargerProduction(elevageId) {
    try {
      const [resPesees, resMort, resPonte] = await Promise.all([
        fetch(`/api/elevage-production/${elevageId}/courbe-croissance`, { headers }),
        fetch(`/api/elevage-production/${elevageId}/mortalite`, { headers }),
        fetch(`/api/elevage-production/${elevageId}/ponte`, { headers }),
      ]);
      const pesees     = await resPesees.json();
      const mortalites = await resMort.json();
      const pontes     = await resPonte.json();
      setProductions((prev) => ({
        ...prev,
        [elevageId]: {
          pesees:     Array.isArray(pesees)     ? pesees     : [],
          mortalites: Array.isArray(mortalites) ? mortalites : [],
          pontes:     Array.isArray(pontes)     ? pontes     : [],
        },
      }));
    } catch (err) { console.error("Erreur production", err); }
  }

  function togglePanel(elevageId) {
    if (panelOuvert === elevageId) { setPanelOuvert(null); return; }
    setPanelOuvert(elevageId);
    setOngletProd((prev) => ({ ...prev, [elevageId]: prev[elevageId] || "pesee" }));
    chargerProduction(elevageId);
  }

  async function enregistrerPesee(elevageId) {
    if (!formPesee.semaine || !formPesee.poidsMoyenObserve) return;
    try {
      await fetch(`/api/elevage-production/${elevageId}/pesee?semaine=${formPesee.semaine}&poidsMoyenObserve=${formPesee.poidsMoyenObserve}`, { method: "POST", headers });
      setFormPesee({ semaine: "", poidsMoyenObserve: "" });
      chargerProduction(elevageId);
      setMessageSucces("Pesée enregistrée !");
    } catch { setMessageErreur("Erreur enregistrement pesée."); }
  }

  async function enregistrerMortalite(elevageId) {
    if (!formMortalite.nombreMorts) return;
    try {
      await fetch(`/api/elevage-production/${elevageId}/mortalite?nombreMorts=${formMortalite.nombreMorts}&cause=${encodeURIComponent(formMortalite.cause)}`, { method: "POST", headers });
      setFormMortalite({ nombreMorts: "", cause: "Indéterminée" });
      chargerProduction(elevageId);
      setMessageSucces("Mortalité enregistrée.");
    } catch { setMessageErreur("Erreur enregistrement mortalité."); }
  }

  async function enregistrerPonte(elevageId) {
    if (!formPonte.nombreOeufs || !formPonte.nombrePoules) return;
    try {
      await fetch(`/api/elevage-production/${elevageId}/ponte?nombreOeufs=${formPonte.nombreOeufs}&nombrePoules=${formPonte.nombrePoules}`, { method: "POST", headers });
      setFormPonte({ nombreOeufs: "", nombrePoules: "" });
      chargerProduction(elevageId);
      setMessageSucces("Ponte enregistrée !");
    } catch { setMessageErreur("Erreur enregistrement ponte."); }
  }

  const ongletStyle = (actif) => ({
    padding: "6px 14px", fontSize: "12px", fontWeight: "600",
    border: "none", borderRadius: "6px", cursor: "pointer",
    background: actif ? "#1a3d2b" : "transparent",
    color: actif ? "#fff" : "#4a7c5f",
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* EN-TÊTE */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Mes Élevages</h2>
          <p style={{ fontSize: "13px", color: "#4a7c5f", margin: 0 }}>
            {elevages.length} élevage{elevages.length > 1 ? "s" : ""} enregistré{elevages.length > 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => { setAfficherFormulaire(!afficherFormulaire); reinitialiser(); }}
          style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "9px 16px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
        >
          {afficherFormulaire ? <MdClose size={16} /> : <MdAdd size={16} />}
          {afficherFormulaire ? "Annuler" : "Nouvel élevage"}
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
          <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", marginBottom: "16px" }}>Nouvel élevage</h3>
          <form onSubmit={creerElevage} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Nom de la bande</label>
                <input name="nom" value={form.nom} onChange={handleChange} required placeholder="Ex: Bande 500 poulets Mai" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Quantité initiale (têtes)</label>
                <input name="quantiteInitiale" value={form.quantiteInitiale} onChange={handleChange} required type="number" min="1" placeholder="Ex: 500" style={inputStyle} />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Type d'élevage</label>
                <select name="typeElevageId" value={form.typeElevageId} onChange={handleChange} required style={inputStyle}>
                  <option value="">-- Choisir un type --</option>
                  {TYPES_ELEVAGE.map((t) => <option key={t.id} value={t.id}>{t.nom}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Localisation</label>
                <input name="localisation" value={form.localisation} onChange={handleChange} placeholder="Ex: Obala, Soa" style={inputStyle} />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Date de démarrage</label>
                <input name="dateDemarrage" value={form.dateDemarrage} onChange={handleChange} type="date" required style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Statut</label>
                <select name="statut" value={form.statut} onChange={handleChange} style={inputStyle}>
                  <option value="DEMARRAGE">Démarrage</option>
                  <option value="CROISSANCE">Croissance</option>
                  <option value="VENTE">Vente</option>
                </select>
              </div>
            </div>

            {/* SIMULATION */}
            <div style={{ background: "#f0f7f2", borderRadius: "10px", padding: "14px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <MdBarChart size={20} color="#1a3d2b" />
                  <div>
                    <p style={{ fontSize: "13px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Simulation financière</p>
                    <p style={{ fontSize: "12px", color: "#4a7c5f", margin: 0 }}>Calcule le coût total et la marge estimée</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={simulerFinances}
                  disabled={simulationEnCours || !form.quantiteInitiale || !form.typeElevageId}
                  style={{
                    background: simulationEnCours || !form.quantiteInitiale || !form.typeElevageId ? "#ccc" : "#0d47a1",
                    color: "#fff", border: "none", borderRadius: "8px",
                    padding: "8px 16px", fontSize: "13px", fontWeight: "600",
                    cursor: simulationEnCours || !form.quantiteInitiale || !form.typeElevageId ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", gap: "6px",
                  }}
                >
                  <MdBarChart size={15} />
                  {simulationEnCours ? "Calcul..." : "Simuler"}
                </button>
              </div>
              {simulation && (
                <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "14px" }}>
                  <SimulationResultat texte={simulation} />
                </div>
              )}
            </div>

            <button type="submit" disabled={chargement} style={{ background: chargement ? "#4a7c5f" : "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "10px", fontSize: "14px", fontWeight: "600", cursor: chargement ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              <MdCheckCircle size={17} />
              {chargement ? "Création en cours..." : "Créer l'élevage"}
            </button>
          </form>
        </div>
      )}

      {/* LISTE */}
      {elevages.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "48px", textAlign: "center" }}>
          <GiChicken size={48} color="#c8e6d0" />
          <p style={{ fontSize: "15px", fontWeight: "600", color: "#1a3d2b", marginTop: "12px" }}>Aucun élevage enregistré</p>
          <p style={{ fontSize: "13px", color: "#4a7c5f", marginTop: "4px" }}>Clique sur "Nouvel élevage" pour commencer</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {elevages.map((elevage) => {
            const statut       = couleurStatut(elevage.statut);
            const conseilActif = conseilEnCours === elevage.id;
            const panelActif   = panelOuvert === elevage.id;
            const prod         = productions[elevage.id] || { pesees: [], mortalites: [], pontes: [] };
            const onglet       = ongletProd[elevage.id] || "pesee";
            const aPonte       = TYPES_AVEC_PONTE.includes(elevage.typeElevageId);

            return (
              <div key={elevage.id} style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "16px" }}>

                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
                  <div>
                    <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>{elevage.nom}</h3>
                    <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", marginTop: "5px" }}>
                      <span style={{ fontSize: "12px", color: "#4a7c5f", display: "flex", alignItems: "center", gap: "3px" }}>
                        <GiChicken size={13} /> {elevage.typeNom || "—"}
                      </span>
                      <span style={{ fontSize: "12px", color: "#4a7c5f", display: "flex", alignItems: "center", gap: "3px" }}>
                        <MdLocationOn size={13} /> {elevage.localisation || "—"}
                      </span>
                      <span style={{ fontSize: "12px", color: "#4a7c5f", display: "flex", alignItems: "center", gap: "3px" }}>
                        <GiChicken size={13} /> {elevage.quantiteInitiale} têtes
                      </span>
                      <span style={{ fontSize: "12px", color: "#4a7c5f", display: "flex", alignItems: "center", gap: "3px" }}>
                        <MdCalendarMonth size={13} /> {elevage.dateDemarrage || "—"}
                      </span>
                    </div>
                  </div>
                  <span style={{ background: statut.bg, color: statut.color, fontSize: "11px", fontWeight: "600", padding: "3px 10px", borderRadius: "20px", whiteSpace: "nowrap" }}>
                    {elevage.statut}
                  </span>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <BoutonAction couleur="#1a3d2b" onClick={() => genererAgenda(elevage.id)}>
                    <MdCalendarMonth size={14} /> Générer l'agenda
                  </BoutonAction>
                  <BoutonAction couleur="#0d47a1" actif={conseilActif} onClick={() => obtenirConseil(elevage.id)}>
                    <MdSmartToy size={14} /> {conseilActif ? "Fermer conseil" : "Conseil IA"}
                  </BoutonAction>
                  <BoutonAction couleur="#2e7d32" actif={panelActif} onClick={() => togglePanel(elevage.id)}>
                    <MdBarChart size={14} />
                    {panelActif ? "Fermer production" : "Suivi production"}
                    {panelActif ? <MdExpandLess size={14} /> : <MdExpandMore size={14} />}
                  </BoutonAction>
                </div>

                {conseilActif && (
                  <div style={{ marginTop: "12px", background: "#e3f2fd", border: "1px solid #90caf9", borderRadius: "8px", padding: "14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
                      <MdSmartToy size={16} color="#0d47a1" />
                      <span style={{ fontSize: "13px", fontWeight: "700", color: "#0d47a1" }}>Conseil météo IA</span>
                    </div>
                    {conseilLoad
                      ? <p style={{ fontSize: "13px", color: "#1565c0", fontStyle: "italic", margin: 0 }}>Analyse en cours...</p>
                      : <p style={{ fontSize: "13px", color: "#0d47a1", lineHeight: "1.7", margin: 0, whiteSpace: "pre-wrap" }}>{conseilTexte}</p>
                    }
                  </div>
                )}

                {panelActif && (
                  <div style={{ marginTop: "12px", border: "1px solid #c8e6d0", borderRadius: "10px", overflow: "hidden" }}>
                    <div style={{ display: "flex", gap: "4px", padding: "10px 12px", background: "#f0f7f2", borderBottom: "1px solid #c8e6d0" }}>
                      <button style={ongletStyle(onglet === "pesee")} onClick={() => setOngletProd((p) => ({ ...p, [elevage.id]: "pesee" }))}>
                        <GiWeight size={13} style={{ marginRight: "4px" }} /> Pesées
                      </button>
                      <button style={ongletStyle(onglet === "mortalite")} onClick={() => setOngletProd((p) => ({ ...p, [elevage.id]: "mortalite" }))}>
                        <FaSkullCrossbones size={11} style={{ marginRight: "4px" }} /> Mortalités
                      </button>
                      {aPonte && (
                        <button style={ongletStyle(onglet === "ponte")} onClick={() => setOngletProd((p) => ({ ...p, [elevage.id]: "ponte" }))}>
                          <GiEggClutch size={13} style={{ marginRight: "4px" }} /> Ponte
                        </button>
                      )}
                    </div>

                    <div style={{ padding: "14px" }}>
                      {onglet === "pesee" && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "8px", alignItems: "flex-end" }}>
                            <div>
                              <label style={{ ...labelStyle, fontSize: "12px" }}>Semaine</label>
                              <input type="number" min="1" value={formPesee.semaine} onChange={(e) => setFormPesee({ ...formPesee, semaine: e.target.value })} placeholder="Ex: 3" style={{ ...inputStyle, fontSize: "13px", padding: "6px 10px" }} />
                            </div>
                            <div>
                              <label style={{ ...labelStyle, fontSize: "12px" }}>Poids moyen (kg)</label>
                              <input type="number" step="0.01" min="0" value={formPesee.poidsMoyenObserve} onChange={(e) => setFormPesee({ ...formPesee, poidsMoyenObserve: e.target.value })} placeholder="Ex: 1.25" style={{ ...inputStyle, fontSize: "13px", padding: "6px 10px" }} />
                            </div>
                            <button onClick={() => enregistrerPesee(elevage.id)} style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "7px 14px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}>
                              Enregistrer
                            </button>
                          </div>
                          {prod.pesees.length > 0 ? (
                            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                              <thead>
                                <tr style={{ background: "#f0f7f2" }}>
                                  <th style={{ padding: "6px 10px", textAlign: "left", color: "#1a3d2b" }}>Semaine</th>
                                  <th style={{ padding: "6px 10px", textAlign: "left", color: "#1a3d2b" }}>Poids observé</th>
                                  <th style={{ padding: "6px 10px", textAlign: "left", color: "#1a3d2b" }}>Poids cible</th>
                                  <th style={{ padding: "6px 10px", textAlign: "left", color: "#1a3d2b" }}>Statut</th>
                                </tr>
                              </thead>
                              <tbody>
                                {prod.pesees.map((p, i) => (
                                  <tr key={i} style={{ borderTop: "1px solid #f0f7f2" }}>
                                    <td style={{ padding: "6px 10px", color: "#1a3d2b" }}>S{p.semaine}</td>
                                    <td style={{ padding: "6px 10px", color: "#1a3d2b" }}>{p.poidsMoyenObserve} kg</td>
                                    <td style={{ padding: "6px 10px", color: "#4a7c5f" }}>{p.poidsCibleTheorique ?? "—"} kg</td>
                                    <td style={{ padding: "6px 10px" }}>
                                      <span style={{ fontSize: "11px", fontWeight: "600", padding: "2px 8px", borderRadius: "12px", background: p.statut === "BON" ? "#e8f5e9" : "#fff8e1", color: p.statut === "BON" ? "#2e7d32" : "#e65100" }}>
                                        {p.statut || "—"}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          ) : (
                            <p style={{ fontSize: "12px", color: "#4a7c5f", textAlign: "center", padding: "12px 0" }}>Aucune pesée enregistrée</p>
                          )}
                        </div>
                      )}

                      {onglet === "mortalite" && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "8px", alignItems: "flex-end" }}>
                            <div>
                              <label style={{ ...labelStyle, fontSize: "12px" }}>Nombre de morts</label>
                              <input type="number" min="1" value={formMortalite.nombreMorts} onChange={(e) => setFormMortalite({ ...formMortalite, nombreMorts: e.target.value })} placeholder="Ex: 3" style={{ ...inputStyle, fontSize: "13px", padding: "6px 10px" }} />
                            </div>
                            <div>
                              <label style={{ ...labelStyle, fontSize: "12px" }}>Cause</label>
                              <input value={formMortalite.cause} onChange={(e) => setFormMortalite({ ...formMortalite, cause: e.target.value })} placeholder="Ex: Maladie" style={{ ...inputStyle, fontSize: "13px", padding: "6px 10px" }} />
                            </div>
                            <button onClick={() => enregistrerMortalite(elevage.id)} style={{ background: "#c62828", color: "#fff", border: "none", borderRadius: "8px", padding: "7px 14px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}>
                              Enregistrer
                            </button>
                          </div>
                          {prod.mortalites.length > 0 ? (
                            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                              <thead>
                                <tr style={{ background: "#fef2f2" }}>
                                  <th style={{ padding: "6px 10px", textAlign: "left", color: "#c62828" }}>Date</th>
                                  <th style={{ padding: "6px 10px", textAlign: "left", color: "#c62828" }}>Nombre</th>
                                  <th style={{ padding: "6px 10px", textAlign: "left", color: "#c62828" }}>Cause</th>
                                  <th style={{ padding: "6px 10px", textAlign: "left", color: "#c62828" }}>Taux</th>
                                </tr>
                              </thead>
                              <tbody>
                                {prod.mortalites.map((m, i) => (
                                  <tr key={i} style={{ borderTop: "1px solid #fef2f2" }}>
                                    <td style={{ padding: "6px 10px", color: "#1a3d2b" }}>{m.date || "—"}</td>
                                    <td style={{ padding: "6px 10px", color: "#c62828", fontWeight: "600" }}>{m.nombreMorts}</td>
                                    <td style={{ padding: "6px 10px", color: "#4a7c5f" }}>{m.cause || "—"}</td>
                                    <td style={{ padding: "6px 10px", color: "#e65100" }}>{m.tauxMortalite ? `${m.tauxMortalite.toFixed(2)}%` : "—"}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          ) : (
                            <p style={{ fontSize: "12px", color: "#4a7c5f", textAlign: "center", padding: "12px 0" }}>Aucune mortalité enregistrée</p>
                          )}
                        </div>
                      )}

                      {onglet === "ponte" && aPonte && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "8px", alignItems: "flex-end" }}>
                            <div>
                              <label style={{ ...labelStyle, fontSize: "12px" }}>Nombre d'oeufs</label>
                              <input type="number" min="0" value={formPonte.nombreOeufs} onChange={(e) => setFormPonte({ ...formPonte, nombreOeufs: e.target.value })} placeholder="Ex: 420" style={{ ...inputStyle, fontSize: "13px", padding: "6px 10px" }} />
                            </div>
                            <div>
                              <label style={{ ...labelStyle, fontSize: "12px" }}>Nombre de poules</label>
                              <input type="number" min="1" value={formPonte.nombrePoules} onChange={(e) => setFormPonte({ ...formPonte, nombrePoules: e.target.value })} placeholder="Ex: 500" style={{ ...inputStyle, fontSize: "13px", padding: "6px 10px" }} />
                            </div>
                            <button onClick={() => enregistrerPonte(elevage.id)} style={{ background: "#e65100", color: "#fff", border: "none", borderRadius: "8px", padding: "7px 14px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}>
                              Enregistrer
                            </button>
                          </div>
                          {prod.pontes.length > 0 ? (
                            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                              <thead>
                                <tr style={{ background: "#fff8e1" }}>
                                  <th style={{ padding: "6px 10px", textAlign: "left", color: "#e65100" }}>Date</th>
                                  <th style={{ padding: "6px 10px", textAlign: "left", color: "#e65100" }}>Oeufs</th>
                                  <th style={{ padding: "6px 10px", textAlign: "left", color: "#e65100" }}>Poules</th>
                                  <th style={{ padding: "6px 10px", textAlign: "left", color: "#e65100" }}>Taux ponte</th>
                                </tr>
                              </thead>
                              <tbody>
                                {prod.pontes.map((p, i) => (
                                  <tr key={i} style={{ borderTop: "1px solid #fff8e1" }}>
                                    <td style={{ padding: "6px 10px", color: "#1a3d2b" }}>{p.date || "—"}</td>
                                    <td style={{ padding: "6px 10px", color: "#1a3d2b", fontWeight: "600" }}>{p.nombreOeufs}</td>
                                    <td style={{ padding: "6px 10px", color: "#4a7c5f" }}>{p.nombrePoules}</td>
                                    <td style={{ padding: "6px 10px" }}>
                                      <span style={{ fontSize: "11px", fontWeight: "700", color: "#e65100" }}>
                                        {p.tauxPonte ? `${p.tauxPonte.toFixed(1)}%` : "—"}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          ) : (
                            <p style={{ fontSize: "12px", color: "#4a7c5f", textAlign: "center", padding: "12px 0" }}>Aucune ponte enregistrée</p>
                          )}
                        </div>
                      )}
                    </div>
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