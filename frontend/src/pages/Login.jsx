
function Login() {
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Welcome Back!</h2>
        <p>Login to your ReLoop Market account.</p>

        <form>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            required
          />

          <label>Login As</label>
          <select required defaultValue="">
            <option value="" disabled>Select your role</option>
            <option value="SUPPLIER">Supplier</option>
            <option value="BUYER">Buyer</option>
          </select>

          <button type="submit">Login</button>
        </form>

        <p className="auth-link">
          Don't have an account? <a href="/register">Register here</a>
        </p>
      </div>
    </div>
  );
}

export default Login;
