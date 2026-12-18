
import { useState } from "react";

import LandingPage from "./components/LandingPage";
import SupplierAuth from "./components/SupplierAuth";

import SupplierDashboard from "./components/SupplierDashboard";
import VerifierDashboard from "./components/VerifierDashboard";
import BuyerDashboard from "./components/BuyerDashboard";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const [authMode, setAuthMode] = useState("home");
  const role = localStorage.getItem("userRole");

  const handleLogout = () => {
    ["token", "userId", "userName", "userRole"].forEach(
      key => localStorage.removeItem(key)
    );

    setIsLoggedIn(false);
    setAuthMode("login");
  };

  // Logged-in users
  if (isLoggedIn) {

    if (role === "NETWORK_VERIFIER") {
      return <VerifierDashboard />;
    }

    if (role === "SUPPLIER") {
      return <SupplierDashboard />;
    }

    if (role === "BUYER") {
      return <BuyerDashboard />;
    }

    return (
      <div style={{ padding: "40px" }}>
        <h2>Unsupported user role.</h2>
        <p>Please log in again.</p>
        <button onClick={handleLogout}>
          Return to Home
        </button>
      </div>
    );
  }

  // Login and registration
  if (authMode !== "home") {
    return (
      <SupplierAuth
        key={authMode}
        initialMode={authMode}
        onLogin={() => setIsLoggedIn(true)}
        onBackHome={() => setAuthMode("home")}
      />
    );
  }

  // First screen: Landing page
  return (
    <LandingPage
      onLogin={() => setAuthMode("login")}
      onRegister={() => setAuthMode("register")}
    />
  );
}

export default App;
