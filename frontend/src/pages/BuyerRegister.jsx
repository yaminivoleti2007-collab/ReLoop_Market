
function BuyerRegister() {
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Buyer Registration</h2>
        <p>Create your buyer account on ReLoop Market.</p>

        <form>
          <label>Organization Name</label>
          <input
            type="text"
            placeholder="Enter organization name"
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

          <label>Organization Location</label>
          <input
            type="text"
            placeholder="Enter organization location"
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Create password"
            required
          />

          <button type="submit">Create Buyer Account</button>
        </form>

        <p className="auth-link">
          Already registered? <a href="/login">Login here</a>
        </p>
      </div>
    </div>
  );
}

export default BuyerRegister;
