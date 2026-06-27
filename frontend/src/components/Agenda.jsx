import { useState, useEffect, useMemo } from "react";
import {
  MdCalendarMonth, MdCheckCircle, MdWarning, MdSchedule,
  MdEdit, MdClose, MdFilterList, MdForest, MdCheck
} from "react-icons/md";
import { GiChicken } from "react-icons/gi";

function couleurStatut(statut) {
  switch (statut) {
    case "A_FAIRE":     return { bg: "#e3f2fd", color: "#1565c0", label: "À faire" };
    case "FAIT":        return { bg: "#e8f5e9", color: "#2e7d32", label: "Fait" };
    case "REPROGRAMME": return { bg: "#fff8e1", color: "#e65100", label: "Reprogrammé" };
    default:            return { bg: "#f5f5f5", color: "#555",    label: statut };
  }
}

function couleurUrgence(datePrevue, statut) {
  if (statut === "FAIT") return { bg: "#f9fafb", border: "#e5e7eb" };
  const diffJ = Math.ceil((new Date(datePrevue) - new Date()) / (1000 * 60 * 60 * 24));
  if (diffJ < 0)  return { bg: "#fef2f2", border: "#fecaca" };
  if (diffJ <= 3) return { bg: "#fff8e1", border: "#ffd54f" };
  return { bg: "#fff", border: "#c8e6d0" };
}

function CarteStatAgenda({ icone, valeur, label, bg, couleur, actif, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: bg, borderRadius: "10px", padding: "12px 14px",
        display: "flex", alignItems: "center", gap: "10px",
        cursor: onClick ? "pointer" : "default",
        border: actif ? "2px solid " + couleur : "2px solid transparent",
        transition: "border 0.15s",
      }}
    >
      {icone}
      <div>
        <p style={{ fontSize: "20px", fontWeight: "700", color: couleur, margin: 0 }}>{valeur}</p>
        <p style={{ fontSize: "11px", color: couleur, margin: 0, opacity: 0.8 }}>{label}</p>
      </div>
    </div>
  );
}

export default function Agenda({ headers }) {
  const userId = localStorage.getItem("userId");

  const [taches, setTaches]         = useState([]);
  const [chargement, setChargement] = useState(false);
  const [filtre, setFiltre]         = useState("TOUS");
  const [typeFiltre, setTypeFiltre] = useState("TOUS");

  const [tacheAReprogrammer, setTacheAReprogrammer] = useState(null);
  const [nouvelleDate, setNouvelleDate]             = useState("");
  const [messageSucces, setMessageSucces]           = useState("");
  const [messageErreur, setMessageErreur]           = useState("");
  const [marquageEnCours, setMarquageEnCours]       = useState(null);

  useEffect(() => { chargerTaches(); }, []);

  async function chargerTaches() {
  setChargement(true);
  try {
    const [resChamps, resElevages] = await Promise.all([
      fetch(`/api/agenda/utilisateur/${userId}/champs`,   { headers }),
      fetch(`/api/agenda/utilisateur/${userId}/elevages`, { headers }),
    ]);

    const tachesChamps   = await resChamps.json();
    const tachesElevages = await resElevages.json();

    const toutes = [
      ...(Array.isArray(tachesChamps)
        ? tachesChamps.map((t) => ({ ...t, sourceNom: t.champ?.nom || "Champ", sourceType: "CHAMP" }))
        : []),
      ...(Array.isArray(tachesElevages)
        ? tachesElevages.map((t) => ({ ...t, sourceNom: t.elevage?.nom || "Élevage", sourceType: "ELEVAGE" }))
        : []),
    ];

    toutes.sort((a, b) => new Date(a.datePrevue) - new Date(b.datePrevue));
    setTaches(toutes);
  } catch (err) {
    console.error("Erreur chargement tâches", err);
  } finally {
    setChargement(false);
  }
}

  async function marquerFait(tache) {
    setMarquageEnCours(tache.id);
    setMessageSucces("");
    setMessageErreur("");
    try {
      const res = await fetch(`/api/agenda/taches/${tache.id}/marquer-fait`, {
        method: "PUT",
        headers,
      });
      if (!res.ok) throw new Error(await res.text());
      // Mise à jour locale immédiate sans recharger toute la liste
      setTaches((prev) =>
        prev.map((t) => t.id === tache.id ? { ...t, statut: "FAIT" } : t)
      );
      setMessageSucces(`"${tache.titre}" marquée comme faite.`);
    } catch (err) {
      setMessageErreur(err.message);
    } finally {
      setMarquageEnCours(null);
    }
  }

  async function reprogrammerTache() {
    if (!nouvelleDate || !tacheAReprogrammer) return;
    setMessageErreur("");
    setMessageSucces("");
    try {
      const res = await fetch(
        `/api/agenda/taches/${tacheAReprogrammer.id}/reprogrammer?nouvelleDate=${nouvelleDate}`,
        { method: "PUT", headers }
      );
      const msg = await res.text();
      if (!res.ok) throw new Error(msg);
      setTaches((prev) =>
        prev.map((t) =>
          t.id === tacheAReprogrammer.id
            ? { ...t, datePrevue: nouvelleDate, statut: "REPROGRAMME" }
            : t
        )
      );
      setMessageSucces(msg);
      setTacheAReprogrammer(null);
      setNouvelleDate("");
    } catch (err) {
      setMessageErreur(err.message);
    }
  }

  const tachesFiltrees = useMemo(() => {
    return taches.filter((t) => {
      const okStatut = filtre     === "TOUS" || t.statut     === filtre;
      const okType   = typeFiltre === "TOUS" || t.sourceType === typeFiltre;
      return okStatut && okType;
    });
  }, [taches, filtre, typeFiltre]);

  const aFaire   = taches.filter((t) => t.statut === "A_FAIRE").length;
  const faites   = taches.filter((t) => t.statut === "FAIT").length;
  const reprog   = taches.filter((t) => t.statut === "REPROGRAMME").length;
  const enRetard = taches.filter((t) => t.statut === "A_FAIRE" && new Date(t.datePrevue) < new Date()).length;

  const btnType = (val, label) => (
    <button
      onClick={() => setTypeFiltre(val)}
      style={{
        padding: "5px 12px", fontSize: "12px", fontWeight: "600",
        border: "1px solid #c8e6d0", borderRadius: "6px", cursor: "pointer",
        background: typeFiltre === val ? "#1a3d2b" : "#fff",
        color:      typeFiltre === val ? "#fff"    : "#4a7c5f",
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* EN-TÊTE */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Agenda</h2>
          <p style={{ fontSize: "13px", color: "#4a7c5f", margin: 0 }}>
            {taches.length} tâche{taches.length > 1 ? "s" : ""} planifiée{taches.length > 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={chargerTaches}
          style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "9px 16px", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}
        >
          {chargement ? "Chargement..." : "Actualiser"}
        </button>
      </div>

      {/* CARTES STATS — cliquables pour filtrer */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "10px" }}>
        <CarteStatAgenda icone={<MdSchedule size={18} color="#1565c0" />}     valeur={aFaire}   label="À faire"        bg="#e3f2fd" couleur="#1565c0" actif={filtre === "A_FAIRE"}     onClick={() => setFiltre(filtre === "A_FAIRE"     ? "TOUS" : "A_FAIRE")} />
        <CarteStatAgenda icone={<MdCheckCircle size={18} color="#2e7d32" />}  valeur={faites}   label="Faites"         bg="#e8f5e9" couleur="#2e7d32" actif={filtre === "FAIT"}        onClick={() => setFiltre(filtre === "FAIT"        ? "TOUS" : "FAIT")} />
        <CarteStatAgenda icone={<MdCalendarMonth size={18} color="#e65100" />} valeur={reprog}  label="Reprogrammées"  bg="#fff8e1" couleur="#e65100" actif={filtre === "REPROGRAMME"} onClick={() => setFiltre(filtre === "REPROGRAMME" ? "TOUS" : "REPROGRAMME")} />
        <CarteStatAgenda icone={<MdWarning size={18} color="#dc2626" />}      valeur={enRetard} label="En retard"      bg="#fef2f2" couleur="#dc2626" actif={false} />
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

      {/* FILTRES */}
      <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "10px", padding: "10px 14px", display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <MdFilterList size={16} color="#1a3d2b" />
          <span style={{ fontSize: "13px", fontWeight: "600", color: "#1a3d2b" }}>Source :</span>
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          {btnType("TOUS",    "Tout")}
          {btnType("CHAMP",   "Champs")}
          {btnType("ELEVAGE", "Élevages")}
        </div>
      </div>

      {/* LISTE DES TÂCHES */}
      {chargement ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#4a7c5f", fontSize: "14px" }}>
          Chargement des tâches...
        </div>
      ) : tachesFiltrees.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "48px", textAlign: "center" }}>
          <MdCalendarMonth size={48} color="#c8e6d0" />
          <p style={{ fontSize: "15px", fontWeight: "600", color: "#1a3d2b", marginTop: "12px" }}>
            {taches.length === 0
              ? "Aucune tâche — génère d'abord l'agenda depuis un champ ou élevage"
              : "Aucune tâche pour ce filtre"}
          </p>
          {taches.length === 0 && (
            <p style={{ fontSize: "13px", color: "#4a7c5f", marginTop: "4px" }}>
              Va dans "Mes Champs" ou "Mes Élevages" et clique sur "Générer l'agenda"
            </p>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {tachesFiltrees.map((tache) => {
            const statut   = couleurStatut(tache.statut);
            const urgence  = couleurUrgence(tache.datePrevue, tache.statut);
            const estFaite = tache.statut === "FAIT";
            const estPassee = !estFaite && new Date(tache.datePrevue) < new Date();

            return (
              <div
                key={tache.id}
                style={{
                  background: urgence.bg,
                  border: `1px solid ${urgence.border}`,
                  borderRadius: "10px",
                  padding: "12px 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                  opacity: estFaite ? 0.65 : 1,
                  transition: "opacity 0.2s",
                }}
              >
                {/* Icône source */}
                <div style={{ flexShrink: 0 }}>
                  {tache.sourceType === "CHAMP"
                    ? <MdForest size={18} color="#1a3d2b" />
                    : <GiChicken size={18} color="#1a3d2b" />}
                </div>

                {/* Infos */}
                <div style={{ flex: 1, minWidth: "160px" }}>
                  <p style={{
                    fontSize: "14px", fontWeight: "600", color: "#1a3d2b", margin: 0,
                    textDecoration: estFaite ? "line-through" : "none",
                  }}>
                    {tache.titre}
                  </p>
                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "3px" }}>
                    <span style={{ fontSize: "12px", color: "#4a7c5f" }}>{tache.sourceNom}</span>
                    <span style={{
                      fontSize: "12px",
                      color: estPassee ? "#dc2626" : "#4a7c5f",
                      fontWeight: estPassee ? "600" : "400",
                    }}>
                      {tache.datePrevue
                        ? new Date(tache.datePrevue).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
                        : "—"}
                      {estPassee && " — EN RETARD"}
                    </span>
                  </div>
                </div>

                {/* Badge statut */}
                <span style={{
                  background: statut.bg, color: statut.color,
                  fontSize: "11px", fontWeight: "600",
                  padding: "3px 10px", borderRadius: "20px", whiteSpace: "nowrap",
                }}>
                  {statut.label}
                </span>

                {/* Actions */}
                {!estFaite && (
                  <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                    {/* Marquer comme fait */}
                    <button
                      onClick={() => marquerFait(tache)}
                      disabled={marquageEnCours === tache.id}
                      title="Marquer comme faite"
                      style={{
                        background: marquageEnCours === tache.id ? "#ccc" : "#2e7d32",
                        color: "#fff", border: "none", borderRadius: "6px",
                        padding: "5px 10px", fontSize: "12px", fontWeight: "600",
                        cursor: marquageEnCours === tache.id ? "not-allowed" : "pointer",
                        display: "flex", alignItems: "center", gap: "4px",
                      }}
                    >
                      <MdCheck size={14} />
                      {marquageEnCours === tache.id ? "..." : "Fait"}
                    </button>

                    {/* Reprogrammer */}
                    <button
                      onClick={() => { setTacheAReprogrammer(tache); setNouvelleDate(""); setMessageErreur(""); setMessageSucces(""); }}
                      style={{
                        background: "#f0f7f2", color: "#1a3d2b",
                        border: "1px solid #c8e6d0", borderRadius: "6px",
                        padding: "5px 10px", fontSize: "12px", fontWeight: "600",
                        cursor: "pointer", display: "flex", alignItems: "center", gap: "4px",
                      }}
                    >
                      <MdEdit size={13} /> Reprogrammer
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL REPROGRAMMATION */}
      {tacheAReprogrammer && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.4)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", width: "100%", maxWidth: "400px", display: "flex", flexDirection: "column", gap: "16px" }}>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Reprogrammer la tâche</h3>
              <button onClick={() => setTacheAReprogrammer(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#4a7c5f" }}>
                <MdClose size={20} />
              </button>
            </div>

            <div style={{ background: "#f0f7f2", borderRadius: "8px", padding: "12px" }}>
              <p style={{ fontSize: "14px", fontWeight: "600", color: "#1a3d2b", margin: 0 }}>{tacheAReprogrammer.titre}</p>
              <p style={{ fontSize: "12px", color: "#4a7c5f", margin: "4px 0 0" }}>
                Source : {tacheAReprogrammer.sourceNom}
              </p>
              <p style={{ fontSize: "12px", color: "#4a7c5f", margin: "2px 0 0" }}>
                Date actuelle : {tacheAReprogrammer.datePrevue
                  ? new Date(tacheAReprogrammer.datePrevue).toLocaleDateString("fr-FR")
                  : "—"}
              </p>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#1a3d2b", marginBottom: "6px" }}>
                Nouvelle date
              </label>
              <input
                type="date"
                value={nouvelleDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setNouvelleDate(e.target.value)}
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
                onClick={() => setTacheAReprogrammer(null)}
                style={{ flex: 1, background: "#f0f7f2", color: "#4a7c5f", border: "none", borderRadius: "8px", padding: "10px", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}
              >
                Annuler
              </button>
              <button
                onClick={reprogrammerTache}
                disabled={!nouvelleDate}
                style={{ flex: 1, background: !nouvelleDate ? "#ccc" : "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "10px", fontSize: "13px", fontWeight: "600", cursor: !nouvelleDate ? "not-allowed" : "pointer" }}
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