
import { Link } from "react-router-dom";
import { Factory, ShoppingBag, ArrowRight } from "lucide-react";

function Register() {
  return (
    <div className="auth-container">
      <div className="auth-card register-card">

        <h2>Join ReLoop Market</h2>
        <p>How would you like to use ReLoop Market?</p>

        <div className="register-options">

          <Link to="/supplier/register" className="register-option supplier-option">
            <div className="register-icon">
              <Factory size={32} />
            </div>

            <h3>Supplier</h3>
            <p>
              List reusable materials and connect with buyers.
            </p>

            <span className="register-action">
              Continue as Supplier <ArrowRight size={17} />
            </span>
          </Link>

          <Link to="/buyer/register" className="register-option buyer-option">
            <div className="register-icon">
              <ShoppingBag size={32} />
            </div>

            <h3>Buyer</h3>
            <p>
              Discover and request reusable materials.
            </p>

            <span className="register-action">
              Continue as Buyer <ArrowRight size={17} />
            </span>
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
