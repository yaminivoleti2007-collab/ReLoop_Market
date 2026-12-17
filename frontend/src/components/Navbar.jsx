
function Navbar() {
  return (
    <nav className="navbar">
      <div className="logo">
        ReLoop Market
      </div>

      <div className="nav-links">
        <a href="/">Home</a>
        <a href="/marketplace">Marketplace</a>
        <a href="/login">Login</a>
        <a href="/register" className="register-btn">
          Register
        </a>
      </div>
    </nav>
  );
}

export default Navbar;
