
import { Link } from 'react-router-dom';

function Register() {
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Join ReLoop Market</h2>
        <p>Choose the type of account you want to create.</p>

        <div className="register-options">
          <Link to="/supplier/register" className="register-option">
            <h3>Supplier</h3>
            <p>List reusable materials and connect with buyers.</p>
          </Link>

          <Link to="/buyer/register" className="register-option">
            <h3>Buyer</h3>
            <p>Discover and request reusable materials.</p>
          </Link>
        </div>

        <p className="auth-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
