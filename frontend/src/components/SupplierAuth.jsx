
import { useState } from "react";
import "./SupplierAuth.css";
import api from "../api";

function SupplierAuth({
  onLogin,
  initialMode = "login",
  initialRole = "SUPPLIER",
  onBackHome,
  onBackToRoleSelection,
}) {
  const [isLogin, setIsLogin] = useState(initialMode === "login");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: initialRole,
    organizationName: "",
    businessType: "Recycling Company",
    serviceArea: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const response = await api.post("/auth/login", {
          email: formData.email,
          password: formData.password,
        });

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("userId", response.data.userId);
        localStorage.setItem("userName", response.data.name);
        localStorage.setItem("userRole", response.data.role);

        onLogin();
      } else {
        const registrationData = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: initialRole,
        };

        if (initialRole === "SUPPLIER") {
          registrationData.organizationName = formData.organizationName;
          registrationData.businessType = formData.businessType;
          registrationData.serviceArea = formData.serviceArea;
        }

        await api.post("/auth/register", registrationData);

        alert("Registration successful! Please log in.");

        setFormData({
          name: "",
          email: formData.email,
          password: "",
          role: initialRole,
          organizationName: "",
          businessType: "Recycling Company",
          serviceArea: "",
        });

        setIsLogin(true);
      }
    } catch (error) {
      console.error("Authentication error:", error);

      alert(
        error.response?.data?.message ||
        error.response?.data?.detail ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        {onBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            className="back-home-btn"
          >
            ← Back to Home
          </button>
        )}

        {!isLogin && onBackToRoleSelection && (
          <button
            type="button"
            onClick={onBackToRoleSelection}
            className="back-home-btn"
          >
            ← Choose another account type
          </button>
        )}

        <h1>ReLoop Market</h1>

        <p className="auth-subtitle">
          Give materials a second life.
        </p>

        <div className="auth-tabs">
          <button
            className={isLogin ? "active" : ""}
            onClick={() => setIsLogin(true)}
            type="button"
          >
            Login
          </button>

          <button
            className={!isLogin ? "active" : ""}
            onClick={() => {
              if (isLogin && onBackToRoleSelection) {
                onBackToRoleSelection();
              } else {
                setIsLogin(false);
              }
            }}
            type="button"
          >
            Register
          </button>
        </div>

        {!isLogin && (
          <div className="selected-role-heading">
            Registering as{" "}
            <strong>
              {initialRole === "SUPPLIER" ? "Supplier" : "Buyer"}
            </strong>
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {!isLogin && (
            <>
              <label>Full Name</label>

              <input
                type="text"
                name="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              {initialRole === "SUPPLIER" && (
                <>
                  <label>Organization Name</label>

                  <input
                    type="text"
                    name="organizationName"
                    placeholder="Enter organization name"
                    value={formData.organizationName}
                    onChange={handleChange}
                    required
                  />

                  <label>Business Type</label>

                  <select
                    name="businessType"
                    value={formData.businessType}
                    onChange={handleChange}
                  >
                    <option>Recycling Company</option>
                    <option>Manufacturer</option>
                    <option>Waste Collection</option>
                    <option>Other</option>
                  </select>

                  <label>Service Area</label>

                  <input
                    type="text"
                    name="serviceArea"
                    placeholder="Enter your city or area"
                    value={formData.serviceArea}
                    onChange={handleChange}
                    required
                  />
                </>
              )}
            </>
          )}

          <label>Email Address</label>

          <input
            type="email"
            name="email"
            placeholder="Enter email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>

          <input
            type="password"
            name="password"
            placeholder="Enter password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength={8}
          />

          <button
            type="submit"
            className="submit-btn"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Login"
                : "Create Account"}
          </button>

        </form>

      </div>
    </div>
  );
}

export default SupplierAuth;
