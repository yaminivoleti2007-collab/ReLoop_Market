
import { useState } from "react";
import { Factory, ShoppingBag, ArrowRight, Recycle } from "lucide-react";
import "./App.css";

import LandingPage from "./components/LandingPage";
import SupplierAuth from "./components/SupplierAuth";
import SupplierDashboard from "./components/SupplierDashboard";
import VerifierDashboard from "./components/VerifierDashboard";
import BuyerDashboard from "./components/BuyerDashboard";

function RoleSelection({ onSelectRole, onBackHome }) {
  return (
    <div className="auth-container">
      <div className="auth-card role-selection-card">

        <div className="role-selection-logo">
          <Recycle size={30} />
        </div>

        <h2>Join ReLoop Market</h2>

        <p>Choose the type of account you want to create.</p>

        <div className="register-options">

          <button
            type="button"
            className="register-option"
            onClick={() => onSelectRole("SUPPLIER")}
          >
            <Factory size={36} />

            <h3>Supplier</h3>

            <p>
              List reusable materials and connect with buyers.
            </p>

            <span>
              Register as Supplier <ArrowRight size={17} />
            </span>
          </button>

          <button
            type="button"
            className="register-option"
            onClick={() => onSelectRole("BUYER")}
          >
            <ShoppingBag size={36} />

            <h3>Buyer</h3>

            <p>
              Discover and request reusable materials.
            </p>

            <span>
              Register as Buyer <ArrowRight size={17} />
            </span>
          </button>

        </div>

        <p className="auth-link">
          Already have an account?{" "}
          <button
            type="button"
            className="role-login-link"
            onClick={() => onSelectRole("LOGIN")}
          >
            Login here
          </button>
        </p>

        <button
          type="button"
          className="role-back-home"
          onClick={onBackHome}
        >
          ← Back to Home
        </button>

      </div>
    </div>
  );
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const [authMode, setAuthMode] = useState("home");
  const [selectedRole, setSelectedRole] = useState("SUPPLIER");

  const role = localStorage.getItem("userRole");

  const handleLogout = () => {
    ["token", "userId", "userName", "userRole"].forEach(
      key => localStorage.removeItem(key)
    );

    setIsLoggedIn(false);
    setAuthMode("login");
  };

  const handleRoleSelection = (role) => {
    if (role === "LOGIN") {
      setAuthMode("login");
      return;
    }

    setSelectedRole(role);
    setAuthMode("register");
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

  // Separate Supplier / Buyer selection screen
  if (authMode === "choose-role") {
    return (
      <RoleSelection
        onSelectRole={handleRoleSelection}
        onBackHome={() => setAuthMode("home")}
      />
    );
  }

  // Login or selected-role registration
  if (authMode === "login" || authMode === "register") {
    return (
      <SupplierAuth
        key={`${authMode}-${selectedRole}`}
        initialMode={authMode}
        initialRole={selectedRole}
        onLogin={() => setIsLoggedIn(true)}
        onBackHome={() => setAuthMode("home")}
        onBackToRoleSelection={() => setAuthMode("choose-role")}
      />
    );
  }

  // Landing page
  return (
    <LandingPage
      onLogin={() => setAuthMode("login")}
      onRegister={() => setAuthMode("choose-role")}
    />
  );
}

export default App;
