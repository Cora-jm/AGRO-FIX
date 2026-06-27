import { useState, useEffect } from "react";
import {
  MdAdd, MdClose, MdCheckCircle, MdWarning, MdError,
  MdInventory2, MdRemove, MdAddCircle, MdArticle, MdRefresh
} from "react-icons/md";
import { GiWheat, GiFertilizerBag, GiChickenLeg, GiMedicines } from "react-icons/gi";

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

const CATEGORIES = [
  { value: "SEMENCE",  label: "Semence",  icone: <GiWheat size={14} /> },
  { value: "ENGRAIS",  label: "Engrais",  icone: <GiFertilizerBag size={14} /> },
  { value: "FIENTES",  label: "Fientes",  icone: <GiChickenLeg size={14} /> },
  { value: "RECOLTE",  label: "Récolte",  icone: <GiWheat size={14} /> },
  { value: "PROVENDE", label: "Provende", icone: <GiMedicines size={14} /> },
  { value: "AUTRE",    label: "Autre",    icone: <MdInventory2 size={14} /> },
];

const UNITES = ["KG", "SAC", "TONNE", "LITRE", "FLACON", "BOITE", "PIECE"];

function iconeCategorie(categorie) {
  switch (categorie) {
    case "SEMENCE":  return <GiWheat size={16} color="#2e7d32" />;
    case "ENGRAIS":  return <GiFertilizerBag size={16} color="#1565c0" />;
    case "FIENTES":  return <GiChickenLeg size={16} color="#e65100" />;
    case "RECOLTE":  return <GiWheat size={16} color="#f9a825" />;
    case "PROVENDE": return <GiMedicines size={16} color="#6a1b9a" />;
    default:         return <MdInventory2 size={16} color="#555" />;
  }
}

function niveauStock(quantite, seuil) {
  if (!seuil || seuil === 0) return "normal";
  const ratio = quantite / seuil;
  if (ratio <= 1)   return "critique";
  if (ratio <= 1.5) return "faible";
  return "normal";
}

function BoutonAction({ onClick, couleur, disabled, children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? "#ccc" : couleur,
        color: "#fff", border: "none", borderRadius: "6px",
        padding: "5px 12px", fontSize: "12px", fontWeight: "600",
        cursor: disabled ? "not-allowed" : "pointer",
        display: "flex", alignItems: "center", gap: "4px",
      }}
    >
      {children}
    </button>
  );
}

export default function Stocks({ headers }) {
  const userId = localStorage.getItem("userId");

  const [stocks, setStocks]                 = useState([]);
  const [chargement, setChargement]         = useState(false);
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);
  const [messageSucces, setMessageSucces]   = useState("");
  const [messageErreur, setMessageErreur]   = useState("");

  // Formulaire création
  const [form, setForm] = useState({
    nom: "", categorie: "SEMENCE", quantite: "",
    unite: "KG", seuilAlerte: "",
  });

  // Mouvements de stock (consommer / ravitailler)
  const [mouvementStock, setMouvementStock] = useState(null); // { stock, type: "consommer"|"ravitailler" }
  const [quantiteMouvement, setQuantiteMouvement] = useState("");

  // Fiche stockage
  const [ficheEnCours, setFicheEnCours]   = useState(null);
  const [ficheTexte, setFicheTexte]       = useState("");
  const [ficheChargement, setFicheChargement] = useState(false);

  useEffect(() => { chargerStocks(); }, []);

  async function chargerStocks() {
    setChargement(true);
    try {
      const res  = await fetch(`/api/stocks/utilisateur/${userId}`, { headers });
      const data = await res.json();
      setStocks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erreur chargement stocks", err);
    } finally {
      setChargement(false);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function reinitialiser() {
    setForm({ nom: "", categorie: "SEMENCE", quantite: "", unite: "KG", seuilAlerte: "" });
    setMessageErreur("");
    setMessageSucces("");
  }

  async function creerStock(e) {
    e.preventDefault();
    setMessageSucces("");
    setMessageErreur("");
    try {
      const body = {
        nom: form.nom,
        categorie: form.categorie,
        quantite: parseFloat(form.quantite),
        unite: form.unite,
        seuilAlerte: form.seuilAlerte ? parseFloat(form.seuilAlerte) : 0,
        utilisateur: { id: parseInt(userId) },
      };
      const res  = await fetch("/api/stocks/creer", { method: "POST", headers, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error("Erreur création stock");
      setStocks((prev) => [...prev, data]);
      setMessageSucces(`Stock "${data.nom}" créé avec succès !`);
      setAfficherFormulaire(false);
      reinitialiser();
    } catch (err) {
      setMessageErreur(err.message);
    }
  }

  async function effectuerMouvement() {
    if (!quantiteMouvement || !mouvementStock) return;
    setMessageSucces("");
    setMessageErreur("");
    try {
      const { stock, type } = mouvementStock;
      const url = `/api/stocks/${stock.id}/${type}?quantite=${quantiteMouvement}`;
      const res = await fetch(url, { method: "PUT", headers });
      const msg = await res.text();
      if (!res.ok) throw new Error(msg);

      // Mise à jour locale
      const delta = parseFloat(quantiteMouvement);
      setStocks((prev) =>
        prev.map((s) =>
          s.id === stock.id
            ? { ...s, quantite: type === "consommer" ? s.quantite - delta : s.quantite + delta }
            : s
        )
      );
      setMessageSucces(msg);
      setMouvementStock(null);
      setQuantiteMouvement("");
    } catch (err) {
      setMessageErreur(err.message);
    }
  }

  async function obtenirFiche(stock) {
    if (ficheEnCours === stock.id) { setFicheEnCours(null); setFicheTexte(""); return; }
    setFicheEnCours(stock.id);
    setFicheTexte("");
    setFicheChargement(true);
    try {
      const res = await fetch(`/api/stocks/${stock.id}/fiche-stockage`, { headers });
      setFicheTexte(await res.text());
    } catch {
      setFicheTexte("Impossible de récupérer la fiche.");
    } finally {
      setFicheChargement(false);
    }
  }

  // Stats
  const enAlerte   = stocks.filter((s) => niveauStock(s.quantite, s.seuilAlerte) === "critique").length;
  const enFaible   = stocks.filter((s) => niveauStock(s.quantite, s.seuilAlerte) === "faible").length;
  const total      = stocks.length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* EN-TÊTE */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Stocks & Intrants</h2>
          <p style={{ fontSize: "13px", color: "#4a7c5f", margin: 0 }}>
            {total} produit{total > 1 ? "s" : ""} — {enAlerte} en alerte critique
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={chargerStocks}
            style={{ background: "#f0f7f2", color: "#1a3d2b", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "8px 12px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
          >
            <MdRefresh size={16} /> Actualiser
          </button>
          <button
            onClick={() => { setAfficherFormulaire(!afficherFormulaire); reinitialiser(); }}
            style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "9px 16px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
          >
            {afficherFormulaire ? <MdClose size={16} /> : <MdAdd size={16} />}
            {afficherFormulaire ? "Annuler" : "Nouveau stock"}
          </button>
        </div>
      </div>

      {/* CARTES STATS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "10px" }}>
        <div style={{ background: "#f0f7f2", borderRadius: "10px", padding: "12px 14px" }}>
          <p style={{ fontSize: "20px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>{total}</p>
          <p style={{ fontSize: "11px", color: "#4a7c5f", margin: 0 }}>Total produits</p>
        </div>
        <div style={{ background: "#fff8e1", borderRadius: "10px", padding: "12px 14px" }}>
          <p style={{ fontSize: "20px", fontWeight: "700", color: "#e67e00", margin: 0 }}>{enFaible}</p>
          <p style={{ fontSize: "11px", color: "#e67e00", margin: 0 }}>Stock faible</p>
        </div>
        <div style={{ background: "#fef2f2", borderRadius: "10px", padding: "12px 14px" }}>
          <p style={{ fontSize: "20px", fontWeight: "700", color: "#dc2626", margin: 0 }}>{enAlerte}</p>
          <p style={{ fontSize: "11px", color: "#dc2626", margin: 0 }}>Alerte critique</p>
        </div>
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

      {/* FORMULAIRE CRÉATION */}
      {afficherFormulaire && (
        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "20px" }}>
          <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", marginBottom: "16px" }}>Nouveau stock</h3>
          <form onSubmit={creerStock} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>

            {/* Nom + Catégorie */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Nom du produit</label>
                <input name="nom" value={form.nom} onChange={handleChange} required placeholder="Ex: Engrais NPK 20-10-10" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Catégorie</label>
                <select name="categorie" value={form.categorie} onChange={handleChange} style={inputStyle}>
                  {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
            </div>

            {/* Quantité + Unité */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Quantité initiale</label>
                <input name="quantite" value={form.quantite} onChange={handleChange} required type="number" min="0" step="0.1" placeholder="Ex: 10" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Unité</label>
                <select name="unite" value={form.unite} onChange={handleChange} style={inputStyle}>
                  {UNITES.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>

            {/* Seuil alerte */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>
                  Seuil d'alerte <span style={{ fontWeight: "400", color: "#4a7c5f" }}>— optionnel</span>
                </label>
                <input name="seuilAlerte" value={form.seuilAlerte} onChange={handleChange} type="number" min="0" step="0.1" placeholder="Ex: 2 (alerte sous 2 unités)" style={inputStyle} />
              </div>
            </div>

            <button
              type="submit"
              style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "10px", fontSize: "14px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
            >
              <MdCheckCircle size={16} /> Créer le stock
            </button>
          </form>
        </div>
      )}

      {/* LISTE DES STOCKS */}
      {chargement ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#4a7c5f", fontSize: "14px" }}>Chargement...</div>
      ) : stocks.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "48px", textAlign: "center" }}>
          <MdInventory2 size={48} color="#c8e6d0" />
          <p style={{ fontSize: "15px", fontWeight: "600", color: "#1a3d2b", marginTop: "12px" }}>Aucun stock enregistré</p>
          <p style={{ fontSize: "13px", color: "#4a7c5f", marginTop: "4px" }}>Clique sur "Nouveau stock" pour commencer</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {stocks.map((stock) => {
            const niveau    = niveauStock(stock.quantite, stock.seuilAlerte);
            const ficheActive = ficheEnCours === stock.id;
            const pct       = stock.seuilAlerte > 0 ? Math.min((stock.quantite / (stock.seuilAlerte * 2)) * 100, 100) : 100;

            const bordureGauche = niveau === "critique" ? "#dc2626" : niveau === "faible" ? "#e67e00" : "#4caf72";

            return (
              <div
                key={stock.id}
                style={{
                  background: "#fff",
                  border: "1px solid #c8e6d0",
                  borderLeft: `4px solid ${bordureGauche}`,
                  borderRadius: "10px",
                  padding: "14px 16px",
                }}
              >
                {/* Ligne principale */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "36px", height: "36px", background: "#f0f7f2", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {iconeCategorie(stock.categorie)}
                    </div>
                    <div>
                      <p style={{ fontSize: "14px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>{stock.nom}</p>
                      <p style={{ fontSize: "12px", color: "#4a7c5f", margin: "2px 0 0" }}>
                        {CATEGORIES.find((c) => c.value === stock.categorie)?.label || stock.categorie}
                        {stock.seuilAlerte > 0 && ` · Seuil : ${stock.seuilAlerte} ${stock.unite}`}
                      </p>
                    </div>
                  </div>

                  {/* Quantité + badge */}
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontSize: "20px", fontWeight: "700", color: bordureGauche, margin: 0 }}>
                      {stock.quantite} <span style={{ fontSize: "13px", fontWeight: "400" }}>{stock.unite}</span>
                    </p>
                    {niveau !== "normal" && (
                      <span style={{
                        fontSize: "11px", fontWeight: "600", padding: "2px 8px", borderRadius: "12px",
                        background: niveau === "critique" ? "#fef2f2" : "#fff8e1",
                        color: niveau === "critique" ? "#dc2626" : "#e67e00",
                      }}>
                        {niveau === "critique" ? "Critique" : "Stock faible"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Barre de niveau */}
                {stock.seuilAlerte > 0 && (
                  <div style={{ marginBottom: "10px" }}>
                    <div style={{ height: "6px", background: "#f0f7f2", borderRadius: "3px", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: bordureGauche, borderRadius: "3px", transition: "width 0.3s" }} />
                    </div>
                  </div>
                )}

                {/* Boutons actions */}
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <BoutonAction couleur="#2e7d32" onClick={() => { setMouvementStock({ stock, type: "ravitailler" }); setQuantiteMouvement(""); setMessageErreur(""); }}>
                    <MdAddCircle size={14} /> Ravitailler
                  </BoutonAction>
                  <BoutonAction couleur="#c62828" onClick={() => { setMouvementStock({ stock, type: "consommer" }); setQuantiteMouvement(""); setMessageErreur(""); }}>
                    <MdRemove size={14} /> Consommer
                  </BoutonAction>
                  <BoutonAction couleur="#6a1b9a" actif={ficheActive} onClick={() => obtenirFiche(stock)}>
                    <MdArticle size={14} /> {ficheActive ? "Fermer fiche" : "Fiche stockage"}
                  </BoutonAction>
                </div>

                {/* Fiche stockage */}
                {ficheActive && (
                  <div style={{ marginTop: "12px", background: "#f3e5f5", border: "1px solid #ce93d8", borderRadius: "8px", padding: "14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
                      <MdArticle size={16} color="#6a1b9a" />
                      <span style={{ fontSize: "13px", fontWeight: "700", color: "#6a1b9a" }}>Fiche conseil stockage</span>
                    </div>
                    {ficheChargement
                      ? <p style={{ fontSize: "13px", color: "#6a1b9a", fontStyle: "italic", margin: 0 }}>Chargement...</p>
                      : <p style={{ fontSize: "13px", color: "#4a148c", lineHeight: "1.8", margin: 0, whiteSpace: "pre-wrap" }}>{ficheTexte.replace(/📦|✅|❌/g, "")}</p>
                    }
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL MOUVEMENT STOCK */}
      {mouvementStock && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.4)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", width: "100%", maxWidth: "380px", display: "flex", flexDirection: "column", gap: "16px" }}>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>
                {mouvementStock.type === "ravitailler" ? "Ravitailler le stock" : "Consommer du stock"}
              </h3>
              <button onClick={() => setMouvementStock(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#4a7c5f" }}>
                <MdClose size={20} />
              </button>
            </div>

            <div style={{ background: "#f0f7f2", borderRadius: "8px", padding: "12px" }}>
              <p style={{ fontSize: "14px", fontWeight: "600", color: "#1a3d2b", margin: 0 }}>{mouvementStock.stock.nom}</p>
              <p style={{ fontSize: "12px", color: "#4a7c5f", margin: "4px 0 0" }}>
                Stock actuel : <strong>{mouvementStock.stock.quantite} {mouvementStock.stock.unite}</strong>
              </p>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#1a3d2b", marginBottom: "6px" }}>
                Quantité à {mouvementStock.type === "ravitailler" ? "ajouter" : "retirer"} ({mouvementStock.stock.unite})
              </label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={quantiteMouvement}
                onChange={(e) => setQuantiteMouvement(e.target.value)}
                placeholder={`Ex: 5 ${mouvementStock.stock.unite}`}
                style={{ width: "100%", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "8px 12px", fontSize: "14px", color: "#1a3d2b", outline: "none" }}
              />
            </div>

            {messageErreur && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "8px 12px", borderRadius: "8px", fontSize: "13px" }}>
                {messageErreur}
              </div>
            )}

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setMouvementStock(null)}
                style={{ flex: 1, background: "#f0f7f2", color: "#4a7c5f", border: "none", borderRadius: "8px", padding: "10px", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}
              >
                Annuler
              </button>
              <button
                onClick={effectuerMouvement}
                disabled={!quantiteMouvement}
                style={{
                  flex: 1,
                  background: !quantiteMouvement ? "#ccc" : mouvementStock.type === "ravitailler" ? "#2e7d32" : "#c62828",
                  color: "#fff", border: "none", borderRadius: "8px",
                  padding: "10px", fontSize: "13px", fontWeight: "600",
                  cursor: !quantiteMouvement ? "not-allowed" : "pointer",
                }}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}