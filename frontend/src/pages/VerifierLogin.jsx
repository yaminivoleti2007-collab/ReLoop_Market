
function VerifierLogin() {
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Verifier Login</h2>
        <p>Access your ReLoop Market verification workspace.</p>

        <form>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your verifier email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            required
          />

          <button type="submit">Login as Verifier</button>
        </form>

        <p className="auth-link">
          Authorized network verifiers only.
        </p>
      </div>
    </div>
  );
}

export default VerifierLogin;
