import { useState, useEffect } from "react";
import {
  MdAdd, MdClose, MdCheckCircle, MdWarning, MdRefresh,
  MdForum, MdThumbUp, MdComment, MdSend, MdLocationOn
} from "react-icons/md";

const labelStyle = {
  display: "block", fontSize: "13px", fontWeight: "600",
  color: "#1a3d2b", marginBottom: "4px",
};

const inputStyle = {
  width: "100%", border: "1px solid #c8e6d0", borderRadius: "8px",
  padding: "8px 12px", fontSize: "14px", color: "#1a3d2b",
  backgroundColor: "#fff", outline: "none",
};

const CATEGORIES = [
  { value: "PARTAGE",         label: "Partage",          couleur: "#1565c0", bg: "#e3f2fd" },
  { value: "QUESTION",        label: "Question",         couleur: "#e67e00", bg: "#fff8e1" },
  { value: "ALERTE_RAVAGEUR", label: "Alerte ravageur",  couleur: "#dc2626", bg: "#fef2f2" },
  { value: "ASTUCE",          label: "Astuce",           couleur: "#2e7d32", bg: "#e8f5e9" },
];

function safeparse(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    localStorage.removeItem(key);
    return [];
  }
}

function badgeCategorie(categorie) {
  const cat = CATEGORIES.find((c) => c.value === categorie) || CATEGORIES[0];
  return (
    <span style={{ fontSize: "11px", fontWeight: "600", padding: "2px 10px", borderRadius: "12px", background: cat.bg, color: cat.couleur, whiteSpace: "nowrap" }}>
      {cat.label}
    </span>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

export default function Forum({ headers }) {
  const userId  = localStorage.getItem("userId");
  const nomUser = localStorage.getItem("nom") || "Moi";

  const [posts, setPosts]                   = useState([]);
  const [chargement, setChargement]         = useState(false);
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);
  const [filtreCategorie, setFiltreCategorie] = useState("TOUS");
  const [messageSucces, setMessageSucces]   = useState("");
  const [messageErreur, setMessageErreur]   = useState("");

  // Post ouvert pour les commentaires
  const [postOuvert, setPostOuvert]         = useState(null);
  const [commentaires, setCommentaires]     = useState({});
  const [commentLoad, setCommentLoad]       = useState(null);
  const [newComment, setNewComment]         = useState("");

  const [form, setForm] = useState({
    titre: "", contenu: "", village: "", categorie: "PARTAGE",
  });

  useEffect(() => { chargerPosts(); }, []);

  async function chargerPosts() {
  setChargement(true);
  try {
    const res  = await fetch("/api/forum/posts", { headers });
    const data = await res.json();
    const propres = Array.isArray(data) ? data.map((p) => ({
      id: p.id,
      titre: p.titre,
      contenu: p.contenu,
      village: p.village,
      categorie: p.categorie,
      likes: p.likes || 0,
      dateCreation: p.dateCreation,
      commentaires: [],
      utilisateur: { id: p.utilisateur?.id, nom: p.utilisateur?.nom },
    })) : [];
    setPosts(propres);
  } catch { console.error("Erreur forum"); }
  finally { setChargement(false); }
}

  async function publierPost(e) {
  e.preventDefault();
  setMessageSucces(""); setMessageErreur("");
  try {
    const url = `/api/forum/post?utilisateurId=${userId}&titre=${encodeURIComponent(form.titre)}&contenu=${encodeURIComponent(form.contenu)}&village=${encodeURIComponent(form.village)}&categorie=${form.categorie}`;
    const res  = await fetch(url, { method: "POST", headers });
    const data = await res.json();
    if (!res.ok) throw new Error("Erreur publication");
    const postPropre = {
      id: data.id,
      titre: data.titre,
      contenu: data.contenu,
      village: data.village,
      categorie: data.categorie,
      likes: data.likes || 0,
      dateCreation: data.dateCreation,
      commentaires: [],
      utilisateur: { id: data.utilisateur?.id, nom: data.utilisateur?.nom },
    };
    setPosts((prev) => [postPropre, ...prev]);
    setMessageSucces("Post publié avec succès !");
    setAfficherFormulaire(false);
    setForm({ titre: "", contenu: "", village: "", categorie: "PARTAGE" });
  } catch (err) { setMessageErreur(err.message); }
}

  async function likerPost(postId) {
    try {
      const res  = await fetch(`/api/forum/post/${postId}/like`, { method: "PUT", headers });
      const data = await res.json();
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, likes: data.likes } : p));
    } catch { console.error("Erreur like"); }
  }

  async function chargerCommentaires(postId) {
  if (postOuvert === postId) { setPostOuvert(null); return; }
  setPostOuvert(postId);
  setCommentLoad(postId);
  try {
    const res  = await fetch(`/api/forum/post/${postId}/commentaires`, { headers });
    const data = await res.json();
    const propres = Array.isArray(data) ? data.map((c) => ({
      id: c.id,
      contenu: c.contenu,
      dateCreation: c.dateCreation,
      utilisateur: { id: c.utilisateur?.id, nom: c.utilisateur?.nom },
    })) : [];
    setCommentaires((prev) => ({ ...prev, [postId]: propres }));
  } catch { console.error("Erreur commentaires"); }
  finally { setCommentLoad(null); }
}

  async function ajouterCommentaire(postId) {
  if (!newComment.trim()) return;
  try {
    const url = `/api/forum/post/${postId}/commentaire?utilisateurId=${userId}&contenu=${encodeURIComponent(newComment)}`;
    const res  = await fetch(url, { method: "POST", headers });
    const data = await res.json();
    const commentPropre = {
      id: data.id,
      contenu: data.contenu,
      dateCreation: data.dateCreation,
      utilisateur: { id: data.utilisateur?.id, nom: data.utilisateur?.nom },
    };
    setCommentaires((prev) => ({
      ...prev,
      [postId]: [...(prev[postId] || []), commentPropre],
    }));
    setNewComment("");
  } catch { setMessageErreur("Erreur ajout commentaire."); }
}

  const postsFiltres = posts.filter((p) =>
    filtreCategorie === "TOUS" || p.categorie === filtreCategorie
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* EN-TÊTE */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: "700", color: "#1a3d2b", margin: 0 }}>Forum</h2>
          <p style={{ fontSize: "13px", color: "#4a7c5f", margin: 0 }}>
            {posts.length} discussion{posts.length > 1 ? "s" : ""} dans la communauté
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={chargerPosts} style={{ background: "#f0f7f2", color: "#1a3d2b", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "8px 12px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}>
            <MdRefresh size={16} /> Actualiser
          </button>
          <button
            onClick={() => { setAfficherFormulaire(!afficherFormulaire); setMessageErreur(""); }}
            style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "9px 16px", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
          >
            {afficherFormulaire ? <MdClose size={16} /> : <MdAdd size={16} />}
            {afficherFormulaire ? "Annuler" : "Nouveau post"}
          </button>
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

      {/* FORMULAIRE NOUVEAU POST */}
      {afficherFormulaire && (
        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "20px" }}>
          <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", marginBottom: "14px" }}>Nouveau post</h3>
          <form onSubmit={publierPost} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Titre</label>
                <input value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} required placeholder="Ex: Mon maïs jaunit..." style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Catégorie</label>
                <select value={form.categorie} onChange={(e) => setForm({ ...form, categorie: e.target.value })} style={inputStyle}>
                  {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label style={labelStyle}>Village / Localité</label>
              <input value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} required placeholder="Ex: Obala, Soa, Mfou" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Contenu</label>
              <textarea
                value={form.contenu}
                onChange={(e) => setForm({ ...form, contenu: e.target.value })}
                required rows={4}
                placeholder="Décris ta situation, ta question ou ton astuce..."
                style={{ ...inputStyle, resize: "vertical" }}
              />
            </div>
            <button type="submit" style={{ background: "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "10px", fontSize: "14px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              <MdSend size={16} /> Publier
            </button>
          </form>
        </div>
      )}

      {/* FILTRES */}
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ fontSize: "12px", fontWeight: "600", color: "#1a3d2b" }}>Catégorie :</span>
        {[{ value: "TOUS", label: "Toutes", couleur: "#1a3d2b", bg: "#f0f7f2" }, ...CATEGORIES].map((c) => (
          <button
            key={c.value}
            onClick={() => setFiltreCategorie(c.value)}
            style={{
              padding: "4px 12px", fontSize: "12px", fontWeight: "600",
              border: "1px solid #c8e6d0", borderRadius: "20px", cursor: "pointer",
              background: filtreCategorie === c.value ? "#1a3d2b" : "#fff",
              color:      filtreCategorie === c.value ? "#fff"    : "#4a7c5f",
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* LISTE DES POSTS */}
      {chargement ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#4a7c5f" }}>Chargement...</div>
      ) : postsFiltres.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", padding: "48px", textAlign: "center" }}>
          <MdForum size={48} color="#c8e6d0" />
          <p style={{ fontSize: "15px", fontWeight: "600", color: "#1a3d2b", marginTop: "12px" }}>Aucun post pour l'instant</p>
          <p style={{ fontSize: "13px", color: "#4a7c5f" }}>Sois le premier à partager avec la communauté</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {postsFiltres.map((post) => {
            const ouvert = postOuvert === post.id;
            const comms  = commentaires[post.id] || [];

            return (
              <div key={post.id} style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "12px", overflow: "hidden" }}>

                {/* Corps du post */}
                <div style={{ padding: "16px" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "8px", marginBottom: "8px" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
                        {badgeCategorie(post.categorie)}
                        <span style={{ fontSize: "11px", color: "#4a7c5f", display: "flex", alignItems: "center", gap: "3px" }}>
                          <MdLocationOn size={11} /> {post.village}
                        </span>
                        <span style={{ fontSize: "11px", color: "#4a7c5f" }}>{formatDate(post.dateCreation)}</span>
                      </div>
                      <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3d2b", margin: "0 0 6px" }}>{post.titre}</h3>
                      <p style={{ fontSize: "13px", color: "#4a7c5f", margin: 0, lineHeight: "1.6" }}>{post.contenu}</p>
                    </div>
                  </div>

                  {/* Auteur */}
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "10px" }}>
                    <div style={{ width: "24px", height: "24px", background: "#1a3d2b", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "#fff", fontWeight: "700" }}>
                      {(post.utilisateur?.nom || "A")[0].toUpperCase()}
                    </div>
                    <span style={{ fontSize: "12px", color: "#4a7c5f" }}>{post.utilisateur?.nom || "Agriculteur"}</span>
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                    <button
                      onClick={() => likerPost(post.id)}
                      style={{ display: "flex", alignItems: "center", gap: "5px", background: "#f0f7f2", border: "1px solid #c8e6d0", borderRadius: "6px", padding: "5px 12px", fontSize: "12px", fontWeight: "600", color: "#1a3d2b", cursor: "pointer" }}
                    >
                      <MdThumbUp size={14} /> {post.likes || 0}
                    </button>
                    <button
                      onClick={() => chargerCommentaires(post.id)}
                      style={{ display: "flex", alignItems: "center", gap: "5px", background: ouvert ? "#1a3d2b" : "#f0f7f2", border: "1px solid #c8e6d0", borderRadius: "6px", padding: "5px 12px", fontSize: "12px", fontWeight: "600", color: ouvert ? "#fff" : "#1a3d2b", cursor: "pointer" }}
                    >
                      <MdComment size={14} />
                      {ouvert ? "Fermer" : `Commentaires (${post.commentaires?.length || 0})`}
                    </button>
                  </div>
                </div>

                {/* SECTION COMMENTAIRES */}
                {ouvert && (
                  <div style={{ borderTop: "1px solid #f0f7f2", background: "#f9fafb", padding: "14px 16px" }}>

                    {commentLoad === post.id ? (
                      <p style={{ fontSize: "13px", color: "#4a7c5f", margin: 0 }}>Chargement...</p>
                    ) : comms.length === 0 ? (
                      <p style={{ fontSize: "13px", color: "#4a7c5f", margin: "0 0 10px" }}>Aucun commentaire — sois le premier !</p>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
                        {comms.map((c, i) => (
                          <div key={i} style={{ display: "flex", gap: "8px" }}>
                            <div style={{ width: "24px", height: "24px", background: "#4caf72", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "#fff", fontWeight: "700", flexShrink: 0 }}>
                              {(c.utilisateur?.nom || "A")[0].toUpperCase()}
                            </div>
                            <div style={{ background: "#fff", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "8px 12px", flex: 1 }}>
                              <p style={{ fontSize: "12px", fontWeight: "600", color: "#1a3d2b", margin: "0 0 2px" }}>
                                {c.utilisateur?.nom || "Agriculteur"}
                                <span style={{ fontWeight: "400", color: "#4a7c5f", marginLeft: "8px" }}>{formatDate(c.dateCreation)}</span>
                              </p>
                              <p style={{ fontSize: "13px", color: "#1a3d2b", margin: 0, lineHeight: "1.5" }}>{c.contenu}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Saisie commentaire */}
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && ajouterCommentaire(post.id)}
                        placeholder="Écrire un commentaire..."
                        style={{ ...inputStyle, flex: 1, fontSize: "13px", padding: "7px 12px" }}
                      />
                      <button
                        onClick={() => ajouterCommentaire(post.id)}
                        disabled={!newComment.trim()}
                        style={{ background: !newComment.trim() ? "#ccc" : "#1a3d2b", color: "#fff", border: "none", borderRadius: "8px", padding: "7px 14px", fontSize: "13px", fontWeight: "600", cursor: !newComment.trim() ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: "4px" }}
                      >
                        <MdSend size={14} />
                      </button>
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