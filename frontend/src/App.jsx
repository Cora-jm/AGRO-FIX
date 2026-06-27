import { useState } from "react";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [utilisateur, setUtilisateur] = useState(() => {
    const token = localStorage.getItem("token");
    return token ? { token } : null;
  });

  function handleConnexion(data) {
    setUtilisateur(data);
  }

  function handleDeconnexion() {
    localStorage.clear();
    setUtilisateur(null);
  }

  if (!utilisateur) {
    return <AuthPage onConnexion={handleConnexion} />;
  }

  return <Dashboard onDeconnexion={handleDeconnexion} />;
}