import { useState, useEffect, useMemo } from "react";
import {
  MdSearch, MdTrendingUp, MdTrendingDown, MdTrendingFlat,
  MdAdd, MdClose, MdCheckCircle, MdWarning, MdRefresh,
  MdStorefront, MdLocationOn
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

function iconeTendance(tendance) {
  switch (tendance) {
    case "HAUSSE": return <MdTrendingUp  size={16} color="#dc2626" />;
    case "BAISSE": return <MdTrendingDown size={16} color="#2e7d32" />;
    default:       return <MdTrendingFlat size={16} color="#e67e00" />;
  }
}

function couleurTendance(tendance) {
  switch (tendance) {
    case "HAUSSE": return { bg: "#fef2f2", color: "#dc2626" };
    case "BAISSE": return { bg: "#e8f5e9", color: "#2e7d32" };
    default:       return { bg: "#fff8e1", color: "#e67e00" };
  }
}

// Parse le texte de comparaison retourné par le backend
function ComparaisonResultat({ texte }) {
  const lignes = texte.split("\n").filter((l) => l.trim());
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      {lignes.map((ligne, i) => {
        const isTitre   = ligne.includes("===");
        const isMeilleur = ligne.includes("Meilleur prix");
        const isMoinsCher = ligne.includes("Prix le plus bas");
        const isMarche  = ligne.includes(":");

        if (isTitre) return (
          <p key={i} style={{ fontSize: "13px", fontWeight: "700", color: "#1a3d2b", margin: "4px 0" }}>
            {ligne.replace(/[=]/g, "").trim()}
          </p>
        );

        if (isMeilleur) return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", background: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: "8px", padding: "8px 12px" }}>
            <MdTrendingUp size={16} color="#2e7d32" />
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#2e7d32" }}>
              {ligne.replace(/[💰]/g, "").trim()}
            </span>
          </div>
        );

        if (isMoinsCher) return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", background: "#e3f2fd", border: "1px solid #90caf9", borderRadius: "8px", padding: "8px 12px" }}>
            <MdTrendingDown size={16} color="#1565c0" />
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#1565c0" }}>
              {ligne.replace(/[💸]/g, "").trim()}
            </span>
          </div>
        );

        if (isMarche) {
          const [lieu, prix] = ligne.split(":");
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f0f7f2" }}>
              <span style={{ fontSize: "13px", color: "#1a3d2b", display: "flex", alignItems: "center", gap: "5px" }}>
                <MdLocationOn size={13} color="#4a7c5f" />
                {lieu?.replace(/[📍]/g, "").trim()}
              </span>
              <span style={{ fontSize: "13px", fontWeight: "600", color: "#1a3d2b" }}>{prix?.trim()}</span>
            </div>
          );
        }

        return <p key={i} style={{ fontSize: "12px", color: "#4a7c5f", margin: 0 }}>{ligne}</p>;
      })}
    </div>
  );
}

export default function Marche({ headers }) {
  const [mercuriale, setMercuriale]       = useState([]);
  const [chargement, setChargement]       = useState(false);
  const [recherche, setRecherche]         = useState("");
  const [comparaison, setComparaison]     = useState(null);
  const [comparaisonLoad, setComparaisonLoad] = useState(false);
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);
  const [messageSucces, setMessageSucces] = useState("");
  const [messageErreur, setMessageErreur] = useState("");
  const [filtreMarche, setFiltreMarche]   = useState("TOUS");

  const [form, setForm] = useState({
    produit: "", marche: "", prixMin: "", prixMax: "",
    prixMoyen: "", unite: "KG", tendance: "STABLE",
  });

  useEffect(() => { chargerMercuriale(); }, []);

  async function chargerMercuriale() {
    setChargement(true);
    try {
      const res  = await fetch("/api/marche/mercuriale", { headers });
      const data = await res.json();
      setMercuriale(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erreur mercuriale", err);
    } finally {
      setChargement(false);
    }
  }

  async function comparerProduit() {
    if (!recherche.trim()) return;
    setComparaisonLoad(true);
    setComparaison(null);
    try {
      const res = await fetch(`/api/marche/recherche?produit=${encodeURIComponent(recherche)}`, { headers });
      setComparaison(await res.text());
    } catch {
      setComparaison("Erreur lors de la recherche.");
    } finally {
      setComparaisonLoad(false);
    }
  }

  async function ajouterPrix(e) {
    e.preventDefault();
    setMessageSucces("");
    setMessageErreur("");
    try {
      const body = {
        produit:   form.produit,
        marche:    form.marche,
        prixMin:   parseFloat(form.prixMin),
        prixMax:   parseFloat(form.prixMax),
        prixMoyen: parseFloat(form.prixMoyen),
        unite:     form.unite,
        tendance:  form.tendance,
        dateMaj:   new Date().toISOString().split("T")[0],
      };
      const res  = await fetch("/api/marche/prix", { method: "POST", headers, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error("Erreur ajout prix");
      setMercuriale((prev) => [data, ...prev]);
      setMessageSucces(`Prix de "${data.produit}" ajouté avec succès !`);
      setAfficherFormulaire(false);
      setForm({ produit: "", marche: "", prixMin: "", prixMax: "", prixMoyen: "", unite: "KG", tendance: "STABLE" });
    } catch (err) {
      setMessageErreur(err.message);
    }
  }

  // Marchés uniques pour le filtre
  const marches = useMemo(() => {
    const set = new Set(mercuriale.map((p) => p.marche).filter(Boolean));
    return ["TOUS", ...Array.from(set)];
  }, [mercuriale]);

  // Filtrage local
  const mercurialeFiltree = useMemo(() => {
    return mercuriale.filter((p) => {
      const okMarche  = filtreMarche === "TOUS" || p.marche === filtreMarche;
      const okRecherche = !recherche.trim() ||
        p.produit?.toLowerCase().includes(recherche.toLowerCase()) ||
        p.marche?.toLowerCase().includes(recherche.toLowerCase());
      return okMarche && okRecherche;
    });
  }, [mercuriale, filtreMarche, recherche]);

  // Stats
  const enHausse = mercuriale.filter((p) => p.tendance === "HAUSSE").length;
  const enBaisse = mercuriale.filter((p) => p.tendance === "BAISSE").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* EN-TÊTE */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Marché</h2>
          <p style={{ fontSize: "13px", color: "#4a7c5f", margin: 0 }}>
            Mercuriale des prix — {mercuriale.length} produits suivis
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={chargerMercuriale}
            style={{ background: "#f0f7f2", color: "#1a3d2b", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "8px 12px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
          >
            <MdRefresh size={16} /> Actualiser
          </button>
          <button
            onClick={() => { setAfficherFormulaire(!afficherFormulaire); setMessageErreur(""); setMessageSucces(""); }}
            style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "9px 16px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
          >
            {afficherFormulaire ? <MdClose size={16} /> : <MdAdd size={16} />}
            {afficherFormulaire ? "Annuler" : "Ajouter un prix"}
          </button>
        </div>
      </div>

      {/* STATS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "10px" }}>
        <div style={{ background: "#f0f7f2", borderRadius: "10px", padding: "12px 14px" }}>
          <p style={{ fontSize: "20px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>{mercuriale.length}</p>
          <p style={{ fontSize: "11px", color: "#4a7c5f", margin: 0 }}>Produits suivis</p>
        </div>
        <div style={{ background: "#fef2f2", borderRadius: "10px", padding: "12px 14px", display: "flex", alignItems: "center", gap: "8px" }}>
          <MdTrendingUp size={20} color="#dc2626" />
          <div>
            <p style={{ fontSize: "20px", fontWeight: "700", color: "#dc2626", margin: 0 }}>{enHausse}</p>
            <p style={{ fontSize: "11px", color: "#dc2626", margin: 0 }}>En hausse</p>
          </div>
        </div>
        <div style={{ background: "#e8f5e9", borderRadius: "10px", padding: "12px 14px", display: "flex", alignItems: "center", gap: "8px" }}>
          <MdTrendingDown size={20} color="#2e7d32" />
          <div>
            <p style={{ fontSize: "20px", fontWeight: "700", color: "#2e7d32", margin: 0 }}>{enBaisse}</p>
            <p style={{ fontSize: "11px", color: "#2e7d32", margin: 0 }}>En baisse</p>
          </div>
        </div>
        <div style={{ background: "#e3f2fd", borderRadius: "10px", padding: "12px 14px", display: "flex", alignItems: "center", gap: "8px" }}>
          <MdStorefront size={20} color="#1565c0" />
          <div>
            <p style={{ fontSize: "20px", fontWeight: "700", color: "#1565c0", margin: 0 }}>{marches.length - 1}</p>
            <p style={{ fontSize: "11px", color: "#1565c0", margin: 0 }}>Marchés</p>
          </div>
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

      {/* BARRE RECHERCHE + COMPARAISON */}
      <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "14px" }}>
        <p style={{ fontSize: "13px", fontWeight: "700", color: "#1a3d2b", margin: "0 0 10px" }}>
          Comparer un produit entre marchés
        </p>
        <div style={{ display: "flex", gap: "8px" }}>
          <div style={{ flex: 1, position: "relative" }}>
            <MdSearch size={16} color="#4a7c5f" style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)" }} />
            <input
              value={recherche}
              onChange={(e) => { setRecherche(e.target.value); setComparaison(null); }}
              onKeyDown={(e) => e.key === "Enter" && comparerProduit()}
              placeholder="Ex: Tomate, Maïs, Piment..."
              style={{ ...inputStyle, paddingLeft: "34px" }}
            />
          </div>
          <button
            onClick={comparerProduit}
            disabled={!recherche.trim() || comparaisonLoad}
            style={{
              background: !recherche.trim() ? "#ccc" : "#0d47a1",
              color: "#fff", border: "none", borderRadius: "8px",
              padding: "8px 16px", fontSize: "13px", fontWeight: "600",
              cursor: !recherche.trim() ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", gap: "6px", whiteSpace: "nowrap",
            }}
          >
            <MdSearch size={15} />
            {comparaisonLoad ? "Recherche..." : "Comparer"}
          </button>
        </div>

        {/* Résultat comparaison */}
        {comparaison && (
          <div style={{ marginTop: "12px", background: "#f0f7f2", borderRadius: "8px", padding: "14px" }}>
            <ComparaisonResultat texte={comparaison} />
          </div>
        )}
      </div>

      {/* FORMULAIRE AJOUT PRIX */}
      {afficherFormulaire && (
        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "20px" }}>
          <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", marginBottom: "16px" }}>Ajouter / mettre à jour un prix</h3>
          <form onSubmit={ajouterPrix} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Produit</label>
                <input name="produit" value={form.produit} onChange={(e) => setForm({ ...form, produit: e.target.value })} required placeholder="Ex: Tomate fraîche" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Marché</label>
                <input name="marche" value={form.marche} onChange={(e) => setForm({ ...form, marche: e.target.value })} required placeholder="Ex: Mfoundi Yaoundé" style={inputStyle} />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Prix min (FCFA)</label>
                <input type="number" min="0" value={form.prixMin} onChange={(e) => setForm({ ...form, prixMin: e.target.value })} required placeholder="Ex: 300" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Prix max (FCFA)</label>
                <input type="number" min="0" value={form.prixMax} onChange={(e) => setForm({ ...form, prixMax: e.target.value })} required placeholder="Ex: 500" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Prix moyen (FCFA)</label>
                <input type="number" min="0" value={form.prixMoyen} onChange={(e) => setForm({ ...form, prixMoyen: e.target.value })} required placeholder="Ex: 400" style={inputStyle} />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Unité</label>
                <select value={form.unite} onChange={(e) => setForm({ ...form, unite: e.target.value })} style={inputStyle}>
                  {["KG", "SAC_50KG", "CAGEOT", "TONNE", "BOTTE", "PIECE"].map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Tendance</label>
                <select value={form.tendance} onChange={(e) => setForm({ ...form, tendance: e.target.value })} style={inputStyle}>
                  <option value="STABLE">Stable</option>
                  <option value="HAUSSE">En hausse</option>
                  <option value="BAISSE">En baisse</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "10px", fontSize: "14px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
            >
              <MdCheckCircle size={16} /> Enregistrer le prix
            </button>
          </form>
        </div>
      )}

      {/* FILTRE PAR MARCHÉ */}
      {marches.length > 1 && (
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: "600", color: "#1a3d2b" }}>Marché :</span>
          {marches.map((m) => (
            <button
              key={m}
              onClick={() => setFiltreMarche(m)}
              style={{
                padding: "4px 12px", fontSize: "12px", fontWeight: "600",
                border: "1px solid #c8e6d0", borderRadius: "20px", cursor: "pointer",
                background: filtreMarche === m ? "#1a3d2b" : "#fff",
                color:      filtreMarche === m ? "#fff"    : "#4a7c5f",
              }}
            >
              {m === "TOUS" ? "Tous" : m}
            </button>
          ))}
        </div>
      )}

      {/* MERCURIALE */}
      {chargement ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#4a7c5f", fontSize: "14px" }}>Chargement...</div>
      ) : mercurialeFiltree.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "48px", textAlign: "center" }}>
          <MdStorefront size={48} color="#c8e6d0" />
          <p style={{ fontSize: "15px", fontWeight: "600", color: "#1a3d2b", marginTop: "12px" }}>
            Aucun prix disponible
          </p>
          <p style={{ fontSize: "13px", color: "#4a7c5f", marginTop: "4px" }}>
            Clique sur "Ajouter un prix" pour alimenter la mercuriale
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "10px" }}>
          {mercurialeFiltree.map((prix) => {
            const tendance = couleurTendance(prix.tendance);
            return (
              <div
                key={prix.id}
                style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "14px" }}
              >
                {/* En-tête carte */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{ width: "32px", height: "32px", background: "#f0f7f2", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <GiWheat size={16} color="#1a3d2b" />
                    </div>
                    <div>
                      <p style={{ fontSize: "14px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>{prix.produit}</p>
                      <p style={{ fontSize: "11px", color: "#4a7c5f", margin: "2px 0 0", display: "flex", alignItems: "center", gap: "3px" }}>
                        <MdLocationOn size={11} /> {prix.marche}
                      </p>
                    </div>
                  </div>
                  <span style={{ background: tendance.bg, color: tendance.color, fontSize: "11px", fontWeight: "600", padding: "3px 8px", borderRadius: "12px", display: "flex", alignItems: "center", gap: "3px", whiteSpace: "nowrap" }}>
                    {iconeTendance(prix.tendance)} {prix.tendance || "STABLE"}
                  </span>
                </div>

                {/* Prix */}
                <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginBottom: "8px" }}>
                  <span style={{ fontSize: "22px", fontWeight: "700", color: "#1a3d2b" }}>
                    {prix.prixMoyen?.toLocaleString("fr-FR")}
                  </span>
                  <span style={{ fontSize: "12px", color: "#4a7c5f" }}>FCFA / {prix.unite}</span>
                </div>

                {/* Min / Max */}
                <div style={{ display: "flex", gap: "8px" }}>
                  <div style={{ flex: 1, background: "#e8f5e9", borderRadius: "6px", padding: "5px 8px", textAlign: "center" }}>
                    <p style={{ fontSize: "10px", color: "#2e7d32", margin: 0 }}>Min</p>
                    <p style={{ fontSize: "13px", fontWeight: "600", color: "#2e7d32", margin: 0 }}>{prix.prixMin?.toLocaleString("fr-FR")}</p>
                  </div>
                  <div style={{ flex: 1, background: "#fef2f2", borderRadius: "6px", padding: "5px 8px", textAlign: "center" }}>
                    <p style={{ fontSize: "10px", color: "#dc2626", margin: 0 }}>Max</p>
                    <p style={{ fontSize: "13px", fontWeight: "600", color: "#dc2626", margin: 0 }}>{prix.prixMax?.toLocaleString("fr-FR")}</p>
                  </div>
                </div>

                {/* Date MAJ */}
                {prix.dateMaj && (
                  <p style={{ fontSize: "11px", color: "#4a7c5f", margin: "8px 0 0", textAlign: "right" }}>
                    Mis à jour : {new Date(prix.dateMaj).toLocaleDateString("fr-FR")}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}