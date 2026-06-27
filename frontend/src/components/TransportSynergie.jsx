import { useState, useEffect } from "react";
import {
  MdLocalShipping, MdAdd, MdClose, MdCheckCircle, MdWarning,
  MdCalculate, MdRefresh, MdLocationOn, MdInventory2,
  MdSwapHoriz, MdDelete
} from "react-icons/md";
import { GiChickenLeg, GiWheat, GiFertilizerBag } from "react-icons/gi";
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

const TYPES_VEHICULE = [
  { value: "MOTO_TRIPORTEUR", label: "Moto-triporteur" },
  { value: "CAMIONNETTE",     label: "Camionnette" },
  { value: "CAMION",          label: "Camion" },
];

const CATEGORIES_SYNERGIE = [
  { value: "FIENTES",         label: "Fientes",         icone: <GiChickenLeg size={14} /> },
  { value: "RESIDUS_RECOLTE", label: "Résidus récolte", icone: <GiWheat size={14} /> },
  { value: "COMPOST",         label: "Compost",         icone: <GiFertilizerBag size={14} /> },
  { value: "FOURRAGE",        label: "Fourrage",        icone: <GiWheat size={14} /> },
];

function couleurStatut(statut) {
  switch (statut) {
    case "EN_ATTENTE": return { bg: "#e3f2fd", color: "#1565c0" };
    case "CONFIRME":   return { bg: "#e8f5e9", color: "#2e7d32" };
    case "LIVRE":      return { bg: "#f0f7f2", color: "#1a3d2b" };
    default:           return { bg: "#f5f5f5", color: "#555" };
  }
}

function iconeCategorie(cat) {
  switch (cat) {
    case "FIENTES":         return <GiChickenLeg size={16} color="#e65100" />;
    case "RESIDUS_RECOLTE": return <GiWheat size={16} color="#2e7d32" />;
    case "COMPOST":         return <GiFertilizerBag size={16} color="#795548" />;
    case "FOURRAGE":        return <GiWheat size={16} color="#f9a825" />;
    default:                return <MdInventory2 size={16} color="#555" />;
  }
}

// Formate le texte de devis retourné par le backend
function DevisResultat({ texte }) {
  const lignes = texte.split("\n").filter((l) => l.trim());
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      {lignes.map((ligne, i) => {
        const isTitre  = ligne.includes("===") || ligne.includes("DEVIS");
        const isCout   = ligne.includes("Coût") || ligne.includes("coût") || ligne.includes("FCFA");
        const isSep    = ligne.includes("---");

        if (isSep)   return <hr key={i} style={{ border: "none", borderTop: "1px solid #c8e6d0", margin: "2px 0" }} />;
        if (isTitre) return <p key={i} style={{ fontSize: "13px", fontWeight: "700", color: "#1a3d2b", margin: "2px 0" }}>{ligne.replace(/[=]/g, "").trim()}</p>;

        if (ligne.includes(":")) {
          const [cle, val] = ligne.split(":");
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: "1px solid #f0f7f2" }}>
              <span style={{ fontSize: "13px", color: "#4a7c5f" }}>{cle?.trim()}</span>
              <span style={{ fontSize: "13px", fontWeight: isCout ? "700" : "600", color: isCout ? "#1a3d2b" : "#1a3d2b" }}>{val?.trim()}</span>
            </div>
          );
        }
        return <p key={i} style={{ fontSize: "12px", color: "#4a7c5f", margin: 0 }}>{ligne}</p>;
      })}
    </div>
  );
}

export default function TransportSynergie({ headers }) {
  const userId = localStorage.getItem("userId");

  // Onglet principal
  const [onglet, setOnglet] = useState("transport");

  // ─── TRANSPORT ────────────────────────────────────────────
  const [devisForm, setDevisForm] = useState({
    origine: "", destination: "", quantite: "", typeVehicule: "CAMIONNETTE",
  });
  const [devisTexte, setDevisTexte]       = useState(null);
  const [devisLoad, setDevisLoad]         = useState(false);
  const [mesDemandes, setMesDemandes]     = useState([]);
  const [demandesLoad, setDemandesLoad]   = useState(false);
  const [afficherFormDemande, setAfficherFormDemande] = useState(false);
  const [demandForm, setDemandForm] = useState({
    produit: "", quantite: "", unite: "KG",
    origine: "", destination: "", typeVehicule: "CAMIONNETTE",
  });

  // ─── SYNERGIE ─────────────────────────────────────────────
  const [annonces, setAnnonces]           = useState([]);
  const [annoncesLoad, setAnnoncesLoad]   = useState(false);
  const [mesAnnonces, setMesAnnonces]     = useState([]);
  const [afficherFormAnnonce, setAfficherFormAnnonce] = useState(false);
  const [filtreCategorie, setFiltreCategorie] = useState("TOUS");
  const [filtreType, setFiltreType]       = useState("TOUS");
  const [annonceForm, setAnnonceForm] = useState({
    titre: "", description: "", typeAnnonce: "OFFRE",
    categorie: "FIENTES", quantite: "", unite: "SAC",
    ville: "", rayonKm: "20",
  });

  // Messages globaux
  const [messageSucces, setMessageSucces] = useState("");
  const [messageErreur, setMessageErreur] = useState("");

  useEffect(() => {
    chargerMesDemandes();
    chargerAnnonces();
    chargerMesAnnonces();
  }, []);

  // ─── TRANSPORT FUNCTIONS ───────────────────────────────────

  async function obtenirDevis() {
    if (!devisForm.origine || !devisForm.destination || !devisForm.quantite) return;
    setDevisLoad(true);
    setDevisTexte(null);
    try {
      const url = `/api/transport/devis?origine=${encodeURIComponent(devisForm.origine)}&destination=${encodeURIComponent(devisForm.destination)}&quantite=${devisForm.quantite}&typeVehicule=${devisForm.typeVehicule}`;
      const res = await fetch(url, { headers });
      setDevisTexte(await res.text());
    } catch {
      setDevisTexte("Erreur lors du calcul du devis.");
    } finally {
      setDevisLoad(false);
    }
  }

  async function chargerMesDemandes() {
    setDemandesLoad(true);
    try {
      const res  = await fetch(`/api/transport/demandes/utilisateur/${userId}`, { headers });
      const data = await res.json();
      setMesDemandes(Array.isArray(data) ? data : []);
    } catch { console.error("Erreur demandes transport"); }
    finally { setDemandesLoad(false); }
  }

  async function creerDemande(e) {
    e.preventDefault();
    setMessageSucces(""); setMessageErreur("");
    try {
      const url = `/api/transport/demande?utilisateurId=${userId}&produit=${encodeURIComponent(demandForm.produit)}&quantite=${demandForm.quantite}&unite=${demandForm.unite}&origine=${encodeURIComponent(demandForm.origine)}&destination=${encodeURIComponent(demandForm.destination)}&typeVehicule=${demandForm.typeVehicule}`;
      const res  = await fetch(url, { method: "POST", headers });
      const data = await res.json();
      if (!res.ok) throw new Error("Erreur création demande");
      setMesDemandes((prev) => [data, ...prev]);
      setMessageSucces("Demande de transport créée !");
      setAfficherFormDemande(false);
      setDemandForm({ produit: "", quantite: "", unite: "KG", origine: "", destination: "", typeVehicule: "CAMIONNETTE" });
    } catch (err) { setMessageErreur(err.message); }
  }

  async function confirmerTransport(id) {
    try {
      await fetch(`/api/transport/demandes/${id}/confirmer`, { method: "PUT", headers });
      setMesDemandes((prev) =>
        prev.map((d) => d.id === id ? { ...d, statut: "CONFIRME" } : d)
      );
      setMessageSucces("Transport confirmé !");
    } catch { setMessageErreur("Erreur confirmation."); }
  }

  // ─── SYNERGIE FUNCTIONS ────────────────────────────────────

  async function chargerAnnonces() {
    setAnnoncesLoad(true);
    try {
      const res  = await fetch("/api/synergie/annonces", { headers });
      const data = await res.json();
      setAnnonces(Array.isArray(data) ? data : []);
    } catch { console.error("Erreur annonces"); }
    finally { setAnnoncesLoad(false); }
  }

  async function chargerMesAnnonces() {
    try {
      const res  = await fetch(`/api/synergie/annonces/utilisateur/${userId}`, { headers });
      const data = await res.json();
      setMesAnnonces(Array.isArray(data) ? data : []);
    } catch { console.error("Erreur mes annonces"); }
  }

  async function publierAnnonce(e) {
    e.preventDefault();
    setMessageSucces(""); setMessageErreur("");
    try {
      const url = `/api/synergie/annonce?utilisateurId=${userId}&titre=${encodeURIComponent(annonceForm.titre)}&description=${encodeURIComponent(annonceForm.description)}&typeAnnonce=${annonceForm.typeAnnonce}&categorie=${annonceForm.categorie}&quantite=${annonceForm.quantite}&unite=${annonceForm.unite}&ville=${encodeURIComponent(annonceForm.ville)}&rayonKm=${annonceForm.rayonKm}`;
      const res  = await fetch(url, { method: "POST", headers });
      const data = await res.json();
      if (!res.ok) throw new Error("Erreur publication annonce");
      setAnnonces((prev) => [data, ...prev]);
      setMesAnnonces((prev) => [data, ...prev]);
      setMessageSucces(`Annonce "${data.titre}" publiée !`);
      setAfficherFormAnnonce(false);
      setAnnonceForm({ titre: "", description: "", typeAnnonce: "OFFRE", categorie: "FIENTES", quantite: "", unite: "SAC", ville: "", rayonKm: "20" });
    } catch (err) { setMessageErreur(err.message); }
  }

  async function desactiverAnnonce(id) {
    try {
      await fetch(`/api/synergie/annonce/${id}`, { method: "DELETE", headers });
      setAnnonces((prev) => prev.filter((a) => a.id !== id));
      setMesAnnonces((prev) => prev.filter((a) => a.id !== id));
      setMessageSucces("Annonce retirée.");
    } catch { setMessageErreur("Erreur suppression."); }
  }

  // Filtrage annonces
  const annoncesFiltrees = annonces.filter((a) => {
    const okCat  = filtreCategorie === "TOUS" || a.categorie === filtreCategorie;
    const okType = filtreType === "TOUS" || a.typeAnnonce === filtreType;
    return okCat && okType;
  });

  const ongletStyle = (val) => ({
    flex: 1, padding: "10px", fontSize: "14px", fontWeight: "600",
    border: "none", borderRadius: "8px", cursor: "pointer",
    background: onglet === val ? "#1a3d2b" : "transparent",
    color:      onglet === val ? "#fff"    : "#4a7c5f",
  });

  const btnFiltre = (val, label, setter, actif) => (
    <button
      key={val}
      onClick={() => setter(val)}
      style={{
        padding: "4px 12px", fontSize: "12px", fontWeight: "600",
        border: "1px solid #c8e6d0", borderRadius: "20px", cursor: "pointer",
        background: actif === val ? "#1a3d2b" : "#fff",
        color:      actif === val ? "#fff"    : "#4a7c5f",
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* ONGLETS TRANSPORT / SYNERGIE */}
      <div style={{ display: "flex", background: "#f0f7f2", borderRadius: "10px", padding: "4px", gap: "4px" }}>
        <button style={ongletStyle("transport")} onClick={() => setOnglet("transport")}>
          <MdLocalShipping size={16} style={{ marginRight: "6px", verticalAlign: "middle" }} />
          Transport
        </button>
        <button style={ongletStyle("synergie")} onClick={() => setOnglet("synergie")}>
          <MdSwapHoriz size={16} style={{ marginRight: "6px", verticalAlign: "middle" }} />
          Synergie agricole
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

      {/* ═══ ONGLET TRANSPORT ═══ */}
      {onglet === "transport" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

          {/* Calculateur de devis */}
          <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
              <MdCalculate size={20} color="#1a3d2b" />
              <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Calculateur de devis</h3>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
              <div>
                <label style={labelStyle}>Ville d'origine</label>
                <input value={devisForm.origine} onChange={(e) => setDevisForm({ ...devisForm, origine: e.target.value })} placeholder="Ex: Obala" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Ville de destination</label>
                <input value={devisForm.destination} onChange={(e) => setDevisForm({ ...devisForm, destination: e.target.value })} placeholder="Ex: Yaoundé" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Quantité (kg)</label>
                <input type="number" min="1" value={devisForm.quantite} onChange={(e) => setDevisForm({ ...devisForm, quantite: e.target.value })} placeholder="Ex: 500" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Type de véhicule</label>
                <select value={devisForm.typeVehicule} onChange={(e) => setDevisForm({ ...devisForm, typeVehicule: e.target.value })} style={inputStyle}>
                  {TYPES_VEHICULE.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
            </div>

            <button
              onClick={obtenirDevis}
              disabled={devisLoad || !devisForm.origine || !devisForm.destination || !devisForm.quantite}
              style={{
                background: devisLoad || !devisForm.origine ? "#ccc" : "#0d47a1",
                color: "#fff", border: "none", borderRadius: "8px",
                padding: "10px 20px", fontSize: "13px", fontWeight: "600",
                cursor: devisLoad ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", gap: "6px",
              }}
            >
              <MdCalculate size={16} />
              {devisLoad ? "Calcul en cours..." : "Calculer le devis"}
            </button>

            {/* Résultat devis */}
            {devisTexte && (
              <div style={{ marginTop: "14px", background: "#f0f7f2", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "14px" }}>
                <DevisResultat texte={devisTexte} />
                <button
                  onClick={() => {
                    setAfficherFormDemande(true);
                    setDemandForm((prev) => ({ ...prev, origine: devisForm.origine, destination: devisForm.destination, quantite: devisForm.quantite, typeVehicule: devisForm.typeVehicule }));
                  }}
                  style={{ marginTop: "12px", background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "8px 16px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
                >
                  <MdAdd size={15} /> Créer une demande avec ce devis
                </button>
              </div>
            )}
          </div>

          {/* Formulaire demande */}
          {afficherFormDemande && (
            <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Nouvelle demande de transport</h3>
                <button onClick={() => setAfficherFormDemande(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#4a7c5f" }}><MdClose size={20} /></button>
              </div>
              <form onSubmit={creerDemande} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label style={labelStyle}>Produit à transporter</label>
                    <input value={demandForm.produit} onChange={(e) => setDemandForm({ ...demandForm, produit: e.target.value })} required placeholder="Ex: Tomates, Maïs, Poulets" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Quantité</label>
                    <input type="number" min="1" value={demandForm.quantite} onChange={(e) => setDemandForm({ ...demandForm, quantite: e.target.value })} required placeholder="Ex: 500" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Unité</label>
                    <select value={demandForm.unite} onChange={(e) => setDemandForm({ ...demandForm, unite: e.target.value })} style={inputStyle}>
                      {["KG", "SAC", "TONNE", "TETE", "CAGEOT"].map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Type de véhicule</label>
                    <select value={demandForm.typeVehicule} onChange={(e) => setDemandForm({ ...demandForm, typeVehicule: e.target.value })} style={inputStyle}>
                      {TYPES_VEHICULE.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Origine</label>
                    <input value={demandForm.origine} onChange={(e) => setDemandForm({ ...demandForm, origine: e.target.value })} required placeholder="Ex: Obala" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Destination</label>
                    <input value={demandForm.destination} onChange={(e) => setDemandForm({ ...demandForm, destination: e.target.value })} required placeholder="Ex: Yaoundé" style={inputStyle} />
                  </div>
                </div>
                <button type="submit" style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "10px", fontSize: "14px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <MdCheckCircle size={16} /> Soumettre la demande
                </button>
              </form>
            </div>
          )}

          {/* Mes demandes */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
              <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>
                Mes demandes ({mesDemandes.length})
              </h3>
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={chargerMesDemandes} style={{ background: "#f0f7f2", color: "#1a3d2b", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "6px 12px", fontSize: "12px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}>
                  <MdRefresh size={14} /> Actualiser
                </button>
                <button onClick={() => setAfficherFormDemande(true)} style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "6px 14px", fontSize: "12px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}>
                  <MdAdd size={14} /> Nouvelle demande
                </button>
              </div>
            </div>

            {demandesLoad ? (
              <p style={{ textAlign: "center", color: "#4a7c5f", fontSize: "14px", padding: "20px" }}>Chargement...</p>
            ) : mesDemandes.length === 0 ? (
              <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "32px", textAlign: "center" }}>
                <MdLocalShipping size={40} color="#c8e6d0" />
                <p style={{ fontSize: "14px", fontWeight: "600", color: "#1a3d2b", marginTop: "10px" }}>Aucune demande de transport</p>
                <p style={{ fontSize: "13px", color: "#4a7c5f" }}>Calcule un devis et crée ta première demande</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {mesDemandes.map((d) => {
                  const statut = couleurStatut(d.statut);
                  return (
                    <div key={d.id} style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "10px", padding: "14px" }}>
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
                        <div>
                          <p style={{ fontSize: "14px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>{d.produit}</p>
                          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "4px" }}>
                            <span style={{ fontSize: "12px", color: "#4a7c5f", display: "flex", alignItems: "center", gap: "3px" }}>
                              <MdLocationOn size={12} /> {d.origineVille} → {d.destinationVille}
                            </span>
                            <span style={{ fontSize: "12px", color: "#4a7c5f" }}>
                              {d.quantite} {d.unite} · {d.typeVehicule?.replace("_", " ")}
                            </span>
                            {d.coutEstimeFCFA && (
                              <span style={{ fontSize: "12px", fontWeight: "600", color: "#1a3d2b" }}>
                                {d.coutEstimeFCFA?.toLocaleString("fr-FR")} FCFA
                              </span>
                            )}
                          </div>
                        </div>
                        <span style={{ background: statut.bg, color: statut.color, fontSize: "11px", fontWeight: "600", padding: "3px 10px", borderRadius: "20px", whiteSpace: "nowrap" }}>
                          {d.statut?.replace("_", " ")}
                        </span>
                      </div>
                      {d.statut === "EN_ATTENTE" && (
                        <button
                          onClick={() => confirmerTransport(d.id)}
                          style={{ background: "#2e7d32", color: "#fff", border: "none", borderRadius: "6px", padding: "5px 12px", fontSize: "12px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}
                        >
                          <MdCheckCircle size={13} /> Confirmer le transport
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══ ONGLET SYNERGIE ═══ */}
      {onglet === "synergie" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

          {/* En-tête */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
            <div>
              <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Synergie agricole</h3>
              <p style={{ fontSize: "13px", color: "#4a7c5f", margin: 0 }}>
                Échangez fientes, résidus et intrants avec d'autres agriculteurs
              </p>
            </div>
            <button
              onClick={() => setAfficherFormAnnonce(!afficherFormAnnonce)}
              style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "9px 16px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
            >
              {afficherFormAnnonce ? <MdClose size={16} /> : <MdAdd size={16} />}
              {afficherFormAnnonce ? "Annuler" : "Publier une annonce"}
            </button>
          </div>

          {/* Formulaire annonce */}
          {afficherFormAnnonce && (
            <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "20px" }}>
              <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", marginBottom: "14px" }}>Nouvelle annonce</h3>
              <form onSubmit={publierAnnonce} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label style={labelStyle}>Titre</label>
                    <input value={annonceForm.titre} onChange={(e) => setAnnonceForm({ ...annonceForm, titre: e.target.value })} required placeholder="Ex: Fientes de poulets disponibles" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Type d'annonce</label>
                    <select value={annonceForm.typeAnnonce} onChange={(e) => setAnnonceForm({ ...annonceForm, typeAnnonce: e.target.value })} style={inputStyle}>
                      <option value="OFFRE">Offre — je propose</option>
                      <option value="DEMANDE">Demande — je cherche</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Catégorie</label>
                    <select value={annonceForm.categorie} onChange={(e) => setAnnonceForm({ ...annonceForm, categorie: e.target.value })} style={inputStyle}>
                      {CATEGORIES_SYNERGIE.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Ville</label>
                    <input value={annonceForm.ville} onChange={(e) => setAnnonceForm({ ...annonceForm, ville: e.target.value })} required placeholder="Ex: Obala" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Quantité</label>
                    <input type="number" min="1" value={annonceForm.quantite} onChange={(e) => setAnnonceForm({ ...annonceForm, quantite: e.target.value })} required placeholder="Ex: 20" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Unité</label>
                    <select value={annonceForm.unite} onChange={(e) => setAnnonceForm({ ...annonceForm, unite: e.target.value })} style={inputStyle}>
                      {["SAC", "KG", "TONNE", "BOTTE", "PIECE"].map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Description</label>
                  <textarea value={annonceForm.description} onChange={(e) => setAnnonceForm({ ...annonceForm, description: e.target.value })} placeholder="Décris ton offre ou ta demande..." rows={3} style={{ ...inputStyle, resize: "vertical" }} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label style={labelStyle}>Rayon de diffusion (km)</label>
                    <input type="number" min="1" value={annonceForm.rayonKm} onChange={(e) => setAnnonceForm({ ...annonceForm, rayonKm: e.target.value })} style={inputStyle} />
                  </div>
                </div>
                <button type="submit" style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "10px", fontSize: "14px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <MdCheckCircle size={16} /> Publier l'annonce
                </button>
              </form>
            </div>
          )}

          {/* Filtres */}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#1a3d2b" }}>Type :</span>
            {[["TOUS", "Toutes"], ["OFFRE", "Offres"], ["DEMANDE", "Demandes"]].map(([val, label]) =>
              btnFiltre(val, label, setFiltreType, filtreType)
            )}
            <span style={{ width: "1px", height: "16px", background: "#c8e6d0" }} />
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#1a3d2b" }}>Catégorie :</span>
            {[["TOUS", "Toutes"], ...CATEGORIES_SYNERGIE.map((c) => [c.value, c.label])].map(([val, label]) =>
              btnFiltre(val, label, setFiltreCategorie, filtreCategorie)
            )}
          </div>

          {/* Liste annonces */}
          {annoncesLoad ? (
            <p style={{ textAlign: "center", color: "#4a7c5f", fontSize: "14px", padding: "20px" }}>Chargement...</p>
          ) : annoncesFiltrees.length === 0 ? (
            <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "40px", textAlign: "center" }}>
              <MdSwapHoriz size={40} color="#c8e6d0" />
              <p style={{ fontSize: "14px", fontWeight: "600", color: "#1a3d2b", marginTop: "10px" }}>Aucune annonce disponible</p>
              <p style={{ fontSize: "13px", color: "#4a7c5f" }}>Sois le premier à publier une offre dans ta zone</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "10px" }}>
              {annoncesFiltrees.map((a) => {
                const estMienne = a.utilisateur?.id === parseInt(userId) || mesAnnonces.some((m) => m.id === a.id);
                return (
                  <div key={a.id} style={{ background: "#fff", border: `1px solid ${a.typeAnnonce === "OFFRE" ? "#c8e6d0" : "#90caf9"}`, borderTop: `3px solid ${a.typeAnnonce === "OFFRE" ? "#4caf72" : "#1565c0"}`, borderRadius: "10px", padding: "14px" }}>

                    {/* Badge type */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                      <span style={{ fontSize: "11px", fontWeight: "700", padding: "2px 10px", borderRadius: "12px", background: a.typeAnnonce === "OFFRE" ? "#e8f5e9" : "#e3f2fd", color: a.typeAnnonce === "OFFRE" ? "#2e7d32" : "#1565c0" }}>
                        {a.typeAnnonce === "OFFRE" ? "Offre" : "Demande"}
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", color: "#4a7c5f" }}>
                        {iconeCategorie(a.categorie)}
                        {CATEGORIES_SYNERGIE.find((c) => c.value === a.categorie)?.label || a.categorie}
                      </span>
                    </div>

                    <p style={{ fontSize: "14px", fontWeight: "700", color: "#1a3d2b", margin: "0 0 4px" }}>{a.titre}</p>
                    {a.description && <p style={{ fontSize: "12px", color: "#4a7c5f", margin: "0 0 8px", lineHeight: "1.5" }}>{a.description}</p>}

                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
                      <span style={{ fontSize: "12px", color: "#1a3d2b", fontWeight: "600" }}>
                        {a.quantite} {a.unite}
                      </span>
                      <span style={{ fontSize: "12px", color: "#4a7c5f", display: "flex", alignItems: "center", gap: "3px" }}>
                        <MdLocationOn size={12} /> {a.ville} ({a.rayonKm} km)
                      </span>
                    </div>

                    {estMienne && (
                      <button
                        onClick={() => desactiverAnnonce(a.id)}
                        style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: "6px", padding: "4px 10px", fontSize: "12px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}
                      >
                        <MdDelete size={13} /> Retirer
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}