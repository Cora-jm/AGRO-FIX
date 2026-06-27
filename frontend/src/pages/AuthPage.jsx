import { useState } from "react";

const API = "/api/auth";

export default function AuthPage({ onConnexion }) {
  const [mode, setMode] = useState("connexion");
  const [form, setForm] = useState({
    nom: "",
    email: "",
    mdp: "",
    telephone: "",
    ville: "",
  });
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function changerMode(nouveauMode) {
    setMode(nouveauMode);
    setErreur("");
    setForm({ nom: "", email: "", mdp: "", telephone: "", ville: "" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      if (mode === "connexion") {
  const res = await fetch(
    `${API}/connexion?email=${encodeURIComponent(form.email)}&mdp=${encodeURIComponent(form.mdp)}`,
    { method: "POST" }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.erreur || "Erreur de connexion");

  localStorage.setItem("token", data.token);
  localStorage.setItem("userId", data.userId);
  // On vérifie que nom existe avant de le stocker
  localStorage.setItem("nom", data.nom || form.email.split("@")[0]);

  onConnexion(data);

} else {
  const res = await fetch(`${API}/inscription`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(form),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.erreur || "Erreur d'inscription");

  localStorage.setItem("token", data.token);
  localStorage.setItem("userId", data.userId || "");
  // À l'inscription, le backend renvoie juste token+message, donc on prend le nom du formulaire
  localStorage.setItem("nom", form.nom || form.email.split("@")[0]);

  onConnexion(data);
}
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f0f7f2] flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo et titre — plus compact */}
        <div className="text-center mb-4">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#1a3d2b] rounded-2xl mb-3">
            <span className="text-2xl">🌿</span>
          </div>
          <h1 style={{ color: "#1a3d2b", fontSize: "22px", fontWeight: "700" }}>
            AgroFix
          </h1>
          <p style={{ color: "#4a7c5f", fontSize: "13px", marginTop: "2px" }}>
            Gestion Agropastorale · Cameroun
          </p>
        </div>

        {/* Carte formulaire */}
        <div className="bg-white rounded-2xl border border-[#c8e6d0] p-6">

          {/* Toggle */}
          <div className="flex bg-[#f0f7f2] rounded-xl p-1 mb-5">
            <button
              onClick={() => changerMode("connexion")}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === "connexion"
                  ? "bg-[#1a3d2b] text-white"
                  : "text-[#4a7c5f] hover:text-[#1a3d2b]"
              }`}
            >
              Connexion
            </button>
            <button
              onClick={() => changerMode("inscription")}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === "inscription"
                  ? "bg-[#1a3d2b] text-white"
                  : "text-[#4a7c5f] hover:text-[#1a3d2b]"
              }`}
            >
              Inscription
            </button>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">

            {mode === "inscription" && (
              <>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#1a3d2b", marginBottom: "4px" }}>
                    Nom complet
                  </label>
                  <input
                    type="text"
                    name="nom"
                    value={form.nom}
                    onChange={handleChange}
                    required
                    placeholder="Ex : Jean Mbarga"
                    style={{ width: "100%", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "8px 12px", fontSize: "14px", outline: "none", color: "#1a3d2b", backgroundColor: "#fff" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#1a3d2b", marginBottom: "4px" }}>
                    Téléphone
                  </label>
                  <input
                    type="tel"
                    name="telephone"
                    value={form.telephone}
                    onChange={handleChange}
                    placeholder="Ex : 699000000"
                    style={{ width: "100%", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "8px 12px", fontSize: "14px", outline: "none", color: "#1a3d2b", backgroundColor: "#fff" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#1a3d2b", marginBottom: "4px" }}>
                    Ville
                  </label>
                  <input
                    type="text"
                    name="ville"
                    value={form.ville}
                    onChange={handleChange}
                    placeholder="Ex : Yaoundé, Obala, Soa"
                    style={{ width: "100%", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "8px 12px", fontSize: "14px", outline: "none", color: "#1a3d2b", backgroundColor: "#fff" }}
                  />
                </div>
              </>
            )}

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#1a3d2b", marginBottom: "4px" }}>
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="email@exemple.com"
                style={{ width: "100%", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "8px 12px", fontSize: "14px", outline: "none", color: "#1a3d2b", backgroundColor: "#fff" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#1a3d2b", marginBottom: "4px" }}>
                Mot de passe
              </label>
              <input
                type="password"
                name="mdp"
                value={form.mdp}
                onChange={handleChange}
                required
                placeholder="••••••••"
                style={{ width: "100%", border: "1px solid #c8e6d0", borderRadius: "8px", padding: "8px 12px", fontSize: "14px", outline: "none", color: "#1a3d2b", backgroundColor: "#fff" }}
              />
            </div>

            {erreur && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", fontSize: "13px", padding: "8px 12px", borderRadius: "8px" }}>
                ⚠️ {erreur}
              </div>
            )}

            <button
              type="submit"
              disabled={chargement}
              style={{
                width: "100%",
                backgroundColor: chargement ? "#4a7c5f" : "#1a3d2b",
                color: "#fff",
                padding: "10px",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: "600",
                border: "none",
                cursor: chargement ? "not-allowed" : "pointer",
                marginTop: "4px"
              }}
            >
              {chargement ? "Chargement..." : mode === "connexion" ? "Se connecter" : "Créer mon compte"}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", fontSize: "12px", color: "#4a7c5f", marginTop: "16px" }}>
          AgroFix · Cameroun 🌍
        </p>
      </div>
    </div>
  );
}