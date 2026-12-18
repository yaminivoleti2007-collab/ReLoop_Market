
import { useState } from "react";
import SupplierAuth from "./components/SupplierAuth";
import SupplierDashboard from "./components/SupplierDashboard";
import VerifierDashboard from "./components/VerifierDashboard";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const role = localStorage.getItem("userRole");

  if (!isLoggedIn) {
    return (
      <SupplierAuth onLogin={() => setIsLoggedIn(true)} />
    );
  }

  if (role === "NETWORK_VERIFIER") {
    return <VerifierDashboard />;
  }

  if (role === "SUPPLIER") {
    return <SupplierDashboard />;
  }

  return <h2>Unsupported user role. Please log in again.</h2>;
}

export default App;
