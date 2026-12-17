
function SupplierRegister() {
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Supplier Registration</h2>
        <p>Create your supplier account on ReLoop Market.</p>

        <form>
          <label>Business Name</label>
          <input
            type="text"
            placeholder="Enter business name"
            required
          />

          <label>Contact Person</label>
          <input
            type="text"
            placeholder="Enter your name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter email address"
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            placeholder="Enter phone number"
            required
          />

          <label>Business Location</label>
          <input
            type="text"
            placeholder="Enter business location"
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Create password"
            required
          />

          <button type="submit">Create Supplier Account</button>
        </form>

        <p className="auth-link">
          Already registered? <a href="/login">Login here</a>
        </p>
      </div>
    </div>
  );
}

export default SupplierRegister;
