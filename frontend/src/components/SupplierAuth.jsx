
import { useState } from "react";
import "./SupplierAuth.css";
import api from "../api";
function SupplierAuth({onLogin}) {
  const [isLogin, setIsLogin] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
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

  try {
    let response;

    if (isLogin) {
      response = await api.post("/auth/login", {
        email: formData.email,
        password: formData.password,
      });
    } else {
      response = await api.post("/auth/register", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: "SUPPLIER",
        organizationName: formData.organizationName,
        businessType: formData.businessType,
        serviceArea: formData.serviceArea,
      });
    }
localStorage.setItem("token", response.data.token);
localStorage.setItem("userId", response.data.userId);
localStorage.setItem("userName", response.data.name);
localStorage.setItem("userRole", response.data.role);
console.log("Login role from backend:", response.data.role);
console.log("Full login response:", response.data);if (isLogin) {
  onLogin();
} else {
  alert("Supplier registration successful! Please log in.");
  setIsLogin(true);
}

  } catch (error) {
    console.error("Authentication error:", error);

    alert(
      error.response?.data?.message ||
      "Something went wrong. Please try again."
    );
  }
};

  return (
    <div className="auth-page">
      <div className="auth-card">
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
            onClick={() => setIsLogin(false)}
            type="button"
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <label>Full Name</label>
              <input
                name="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <label>Organization Name</label>
              <input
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
                name="serviceArea"
                placeholder="Enter your city or area"
                value={formData.serviceArea}
                onChange={handleChange}
                required
              />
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
          />

          <button type="submit" className="submit-btn">
            {isLogin ? "Login as Supplier" : "Create Supplier Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SupplierAuth;
