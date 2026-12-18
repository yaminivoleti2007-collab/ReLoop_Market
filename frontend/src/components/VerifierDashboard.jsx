
import { useEffect, useState } from "react";
import {
  CheckCircle, XCircle, Building2, MapPin,
  RefreshCw, LogOut, ShieldCheck, Clock,
  LayoutDashboard, FileCheck2, Search
} from "lucide-react";
import api from "../api";
import "./VerifierDashboard.css";

function VerifierDashboard() {
  const [profiles, setProfiles] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [search, setSearch] = useState("");

  const fetchPendingProfiles = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/business-profiles/pending");
      setProfiles(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load pending supplier applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingProfiles();
  }, []);

  const handleReview = async (profileId, status) => {
    setProcessingId(profileId);
    setError("");

    try {
      await api.put(`/business-profiles/${profileId}/verification`, {
        verificationStatus: status,
        verificationNotes: notes[profileId] || ""
      });

      alert(
        status === "VERIFIED"
          ? "Supplier approved successfully!"
          : "Supplier rejected successfully!"
      );

      setProfiles(previous =>
        previous.filter(profile => profile.id !== profileId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update supplier verification."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleLogout = () => {
    ["token", "userId", "userName", "userRole"].forEach(
      key => localStorage.removeItem(key)
    );
    window.location.reload();
  };

  const filteredProfiles = profiles.filter(profile =>
    `${profile.organizationName} ${profile.businessType} ${profile.serviceArea}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="verifier-layout">

      <aside className="verifier-sidebar">
        <div className="verifier-brand">
          <div className="brand-icon">♻</div>
          <div>
            <h2>ReLoop</h2>
            <span>MARKET</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <div className="sidebar-link active">
          <LayoutDashboard size={19} />
          Dashboard
        </div>

        <div className="sidebar-link">
          <FileCheck2 size={19} />
          Pending Approvals
          <span className="sidebar-count">{profiles.length}</span>
        </div>

        <div className="sidebar-bottom">
          <div className="verifier-user">
            <div className="user-avatar">V</div>
            <div>
              <strong>Network Verifier</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button className="sidebar-logout" onClick={handleLogout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="verifier-main">

        <header className="verifier-topbar">
          <div>
            <span className="breadcrumb">Workspace / Dashboard</span>
            <h1>Verification Dashboard</h1>
          </div>

          <button
            className="refresh-button"
            onClick={fetchPendingProfiles}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        <section className="welcome-banner">
          <div>
            <span className="welcome-tag">NETWORK VERIFICATION</span>
            <h2>Welcome to your workspace!</h2>
            <p>
              Review supplier businesses and help build a trusted
              recycling network.
            </p>
          </div>
          <div className="banner-icon">
            <ShieldCheck size={65} />
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon pending-icon">
              <Clock size={22} />
            </div>
            <div>
              <span>Pending Applications</span>
              <h2>{profiles.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon verified-icon">
              <CheckCircle size={22} />
            </div>
            <div>
              <span>Reviewed This Session</span>
              <h2>—</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon business-icon">
              <Building2 size={22} />
            </div>
            <div>
              <span>Verification Status</span>
              <h2>Active</h2>
            </div>
          </div>
        </section>

        <section className="applications-section">
          <div className="section-heading">
            <div>
              <h2>Supplier Applications</h2>
              <p>Review and manage pending business registrations.</p>
            </div>

            <div className="application-count">
              {profiles.length} Pending
            </div>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search organization, business type or location..."
            />
          </div>

          {error && <div className="verifier-error">{error}</div>}

          {loading ? (
            <div className="empty-state">Loading applications...</div>
          ) : filteredProfiles.length === 0 ? (
            <div className="empty-state">
              <CheckCircle size={45} />
              <h3>No applications found</h3>
              <p>
                {search
                  ? "Try another search term."
                  : "There are currently no pending supplier applications."}
              </p>
            </div>
          ) : (
            <div className="application-grid">
              {filteredProfiles.map(profile => (
                <article className="application-card" key={profile.id}>
                  <div className="application-card-top">
                    <div className="company-icon">
                      <Building2 size={25} />
                    </div>
                    <span className="pending-badge">● Pending Review</span>
                  </div>

                  <h3>{profile.organizationName}</h3>
                  <p className="business-type">{profile.businessType}</p>

                  <div className="company-detail">
                    <MapPin size={17} />
                    <span>{profile.serviceArea}</span>
                  </div>

                  <div className="company-detail">
                    <ShieldCheck size={17} />
                    <span>Supplier ID: {profile.userId}</span>
                  </div>

                  <div className="review-area">
                    <label>Verification Notes</label>
                    <textarea
                      value={notes[profile.id] || ""}
                      onChange={e =>
                        setNotes(previous => ({
                          ...previous,
                          [profile.id]: e.target.value
                        }))
                      }
                      placeholder="Enter review comments..."
                    />
                  </div>

                  <div className="review-actions">
                    <button
                      className="approve-button"
                      disabled={processingId === profile.id}
                      onClick={() => handleReview(profile.id, "VERIFIED")}
                    >
                      <CheckCircle size={17} />
                      {processingId === profile.id ? "Processing..." : "Approve"}
                    </button>

                    <button
                      className="reject-button"
                      disabled={processingId === profile.id}
                      onClick={() => handleReview(profile.id, "REJECTED")}
                    >
                      <XCircle size={17} />
                      Reject
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="verifier-footer">
          © 2026 ReLoop Market · Building a sustainable future.
        </footer>

      </main>
    </div>
  );
}

export default VerifierDashboard;
