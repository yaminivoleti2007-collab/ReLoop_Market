
import { useEffect, useState } from "react";
import {
  Leaf,
  LayoutDashboard,
  Package,
  PlusCircle,
  Building2,
  LogOut,
  MapPin,
  CheckCircle2,
  Clock
} from "lucide-react";

import api from "../api";
import CreateListing from "./CreatingListing";
import "./SupplierDashboard.css";

function SupplierDashboard() {
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("dashboard");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileResponse = await api.get("/business-profiles/me");
        setProfile(profileResponse.data);

        const supplierId = localStorage.getItem("userId");

        try {
          const listingsResponse = await api.get(
            `/listings/supplier/${supplierId}`
          );
          setListings(listingsResponse.data);
        } catch (listingError) {
          console.error("Unable to load listings:", listingError);
        } finally {
          setListingsLoading(false);
        }
      } catch (err) {
        setError("Unable to load your business profile. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLogout = () => {
    ["token", "userId", "userName", "userRole"].forEach(
      key => localStorage.removeItem(key)
    );
    window.location.reload();
  };

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="dashboard-loading">{error}</div>;
  }

  const verified = profile?.verificationStatus === "VERIFIED";

  const pageTitles = {
    dashboard: "Dashboard",
    listings: "My Listings",
    create: "Create Listing",
    business: "Business Profile"
  };

  return (
    <div className="supplier-layout">

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon"><Leaf size={23} /></div>
          <span>
            ReLoop<span className="brand-light">Market</span>
          </span>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <button
          className={`nav-link ${activePage === "dashboard" ? "active" : ""}`}
          onClick={() => setActivePage("dashboard")}
        >
          <LayoutDashboard size={19} /> Dashboard
        </button>

        <button
          className={`nav-link ${activePage === "listings" ? "active" : ""}`}
          onClick={() => setActivePage("listings")}
        >
          <Package size={19} /> My Listings
        </button>

        <button
          className={`nav-link ${activePage === "create" ? "active" : ""}`}
          onClick={() => setActivePage("create")}
          disabled={!verified}
        >
          <PlusCircle size={19} /> Create Listing
        </button>

        <button
          className={`nav-link ${activePage === "business" ? "active" : ""}`}
          onClick={() => setActivePage("business")}
        >
          <Building2 size={19} /> Business Profile
        </button>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <Leaf size={20} />
            <p>
              Give materials a second life. Build a more circular future.
            </p>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            <LogOut size={18} /> Logout
          </button>
        </div>

      </aside>

      <main className="dashboard-main">

        <header className="topbar">
          <div>
            <p className="topbar-label">SUPPLIER WORKSPACE</p>
            <h2>{pageTitles[activePage]}</h2>
          </div>

          <div className="user-chip">
            <div className="user-avatar">
              {(localStorage.getItem("userName") || "S")
                .charAt(0)
                .toUpperCase()}
            </div>
            <span>{localStorage.getItem("userName")}</span>
          </div>
        </header>

        {activePage === "dashboard" && (
          <>
            <section className="welcome-banner">
              <div>
                <p className="welcome-eyebrow">WELCOME BACK 👋</p>
                <h1>
                  Let's make something
                  <br />
                  useful out of waste.
                </h1>
                <p className="welcome-description">
                  Manage your business and connect your recyclable
                  materials with buyers.
                </p>
              </div>

              <div className="welcome-art">
                <Leaf size={105} strokeWidth={1.1} />
              </div>
            </section>

            <section className="dashboard-section">
              <div className="section-heading">
                <div>
                  <h3>Dashboard Overview</h3>
                  <p>Here's a summary of your supplier account.</p>
                </div>
              </div>

              <div className="overview-grid">

                <div className="info-card">
                  <div className="card-icon">
                    <Building2 size={21} />
                  </div>
                  <p className="card-label">BUSINESS NAME</p>
                  <h3>{profile?.organizationName || "Not provided"}</h3>
                  <p className="muted-text">
                    {profile?.businessType || "Business type not provided"}
                  </p>
                </div>

                <div className="info-card">
                  <div className="card-icon">
                    <Package size={21} />
                  </div>
                  <p className="card-label">TOTAL LISTINGS</p>
                  <h3>{listings.length}</h3>
                  <p className="muted-text">Your published materials</p>
                </div>

                <div className="info-card">
                  <div className="card-icon">
                    {verified
                      ? <CheckCircle2 size={21} />
                      : <Clock size={21} />}
                  </div>
                  <p className="card-label">VERIFICATION STATUS</p>
                  <span className={`status-pill ${verified ? "verified" : "pending"}`}>
                    {profile?.verificationStatus || "UNKNOWN"}
                  </span>
                  <p className="muted-text">
                    {verified
                      ? "Your business is approved."
                      : "Awaiting verifier approval."}
                  </p>
                </div>

              </div>
            </section>
          </>
        )}

        {activePage === "listings" && (
          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h3>My Material Listings</h3>
                <p>Manage your published recyclable materials.</p>
              </div>

              <span className="coming-label">
                {listings.length} LISTINGS
              </span>
            </div>

            {listingsLoading ? (
              <p>Loading your listings...</p>
            ) : listings.length === 0 ? (
              <div className="empty-listings">
                <div className="empty-icon">
                  <Package size={30} />
                </div>
                <h3>No materials listed yet</h3>
                <p>Create your first material listing to connect with buyers.</p>
              </div>
            ) : (
              <div className="overview-grid">
                {listings.map((listing) => (
                  <div className="info-card" key={listing.id}>
                    <div className="card-icon">
                      <Package size={21} />
                    </div>

                    <p className="card-label">MATERIAL CATEGORY</p>
                    <h3>{listing.category}</h3>

                    <p className="muted-text">{listing.description}</p>
                    <p>
                      <strong>Quantity:</strong> {listing.quantity} {listing.unit}
                    </p>
                    <p>
                      <strong>Condition:</strong> {listing.condition}
                    </p>
                    <p>
                      <strong>Location:</strong> {listing.location}
                    </p>

                    <span className="status-pill verified">
                      {listing.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activePage === "business" && (
          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h3>Business Profile</h3>
                <p>Your business information and verification progress.</p>
              </div>
            </div>

            <div className="overview-grid">

              <div className="info-card">
                <div className="card-icon">
                  <Building2 size={21} />
                </div>
                <p className="card-label">BUSINESS NAME</p>
                <h3>{profile?.organizationName || "Not provided"}</h3>
                <p className="muted-text">
                  {profile?.businessType || "Business type not provided"}
                </p>
              </div>

              <div className="info-card">
                <div className="card-icon">
                  <MapPin size={21} />
                </div>
                <p className="card-label">SERVICE AREA</p>
                <h3>{profile?.serviceArea || "Not provided"}</h3>
                <p className="muted-text">Your operating location</p>
              </div>

              <div className="info-card">
                <div className="card-icon">
                  {verified
                    ? <CheckCircle2 size={21} />
                    : <Clock size={21} />}
                </div>
                <p className="card-label">VERIFICATION STATUS</p>
                <span className={`status-pill ${verified ? "verified" : "pending"}`}>
                  {profile?.verificationStatus || "UNKNOWN"}
                </span>
                <p className="muted-text">
                  {verified
                    ? "Your business is approved."
                    : "Awaiting verifier approval."}
                </p>
              </div>

            </div>

            {profile?.verificationNotes && (
              <div className="info-card" style={{ marginTop: "20px" }}>
                <h3>Verification Notes</h3>
                <p>{profile.verificationNotes}</p>
              </div>
            )}
          </section>
        )}

        {activePage === "create" && (
          <CreateListing
            onBack={() => setActivePage("listings")}
          />
        )}

        <footer className="dashboard-footer">
          ReLoop Market · Turning waste into opportunity.
        </footer>

      </main>
    </div>
  );
}

export default SupplierDashboard;
