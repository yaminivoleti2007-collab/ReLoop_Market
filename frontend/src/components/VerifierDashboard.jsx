import { useEffect, useState, useCallback } from "react";
import {
  CheckCircle, XCircle, Building2, MapPin,
  RefreshCw, LogOut, ShieldCheck, Clock,
  LayoutDashboard, FileCheck2, Search,
  Flag, ClipboardCheck, AlertCircle, Package,
  UserRound, CalendarDays
} from "lucide-react";

import api from "../api";
import "./VerifierDashboard.css";

function VerifierDashboard() {
  const [activeTab, setActiveTab] = useState("applications");
  const [supplierStatusTab, setSupplierStatusTab] = useState("PENDING");

  // Supplier applications
  const [profiles, setProfiles] = useState([]);
  const [approvedProfiles, setApprovedProfiles] = useState([]);
  const [rejectedProfiles, setRejectedProfiles] = useState([]);
  const [notes, setNotes] = useState({});
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [processingProfileId, setProcessingProfileId] = useState(null);
  const [profileSearch, setProfileSearch] = useState("");

  // Listing reports
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [reportError, setReportError] = useState("");
  const [reportSearch, setReportSearch] = useState("");
  const [reportFilter, setReportFilter] = useState("ALL");
  const [resolutionNotes, setResolutionNotes] = useState({});
  const [processingReportId, setProcessingReportId] = useState(null);

  // Fetch all three supplier verification lists
  const fetchSupplierProfiles = useCallback(async (silent = false) => {
    if (!silent) {
      setLoadingProfiles(true);
      setProfileError("");
    }

    try {
      const [pendingResponse, approvedResponse, rejectedResponse] =
        await Promise.all([
          api.get("/business-profiles/status/PENDING"),
          api.get("/business-profiles/status/VERIFIED"),
          api.get("/business-profiles/status/REJECTED")
        ]);

      setProfiles(
        Array.isArray(pendingResponse.data)
          ? pendingResponse.data
          : []
      );

      setApprovedProfiles(
        Array.isArray(approvedResponse.data)
          ? approvedResponse.data
          : []
      );

      setRejectedProfiles(
        Array.isArray(rejectedResponse.data)
          ? rejectedResponse.data
          : []
      );
    } catch (err) {
      if (!silent) {
        setProfileError(
          err.response?.data?.message ||
          "Unable to load supplier applications."
        );
      }
    } finally {
      if (!silent) {
        setLoadingProfiles(false);
      }
    }
  }, []);

  // Fetch listing reports
  const fetchReports = useCallback(async (silent = false) => {
    if (!silent) {
      setLoadingReports(true);
      setReportError("");
    }

    try {
      const response = await api.get("/listing-flags");

      setReports(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      if (!silent) {
        setReportError(
          err.response?.data?.message ||
          "Unable to load listing reports."
        );
      }
    } finally {
      if (!silent) {
        setLoadingReports(false);
      }
    }
  }, []);

  // Manual refresh
  const refreshDashboard = async () => {
    await Promise.all([
      fetchSupplierProfiles(),
      fetchReports()
    ]);
  };

  // Initial loading
  useEffect(() => {
    refreshDashboard();
  }, []);

  // Background refresh every 15 seconds
  useEffect(() => {
    const refreshInBackground = async () => {
      if (document.visibilityState !== "visible") return;

      await Promise.allSettled([
        fetchSupplierProfiles(true),
        fetchReports(true)
      ]);
    };

    const intervalId = window.setInterval(
      refreshInBackground,
      15000
    );

    return () => window.clearInterval(intervalId);
  }, [fetchSupplierProfiles, fetchReports]);

  // Supplier verification
  const handleReview = async (profileId, status) => {
    const verificationNotes = (notes[profileId] || "").trim();

    if (status === "REJECTED" && !verificationNotes) {
      setProfileError(
        "Please enter a reason before rejecting an application."
      );
      return;
    }

    setProcessingProfileId(profileId);
    setProfileError("");

    try {
      await api.put(
        `/business-profiles/${profileId}/verification`,
        {
          verificationStatus: status,
          verificationNotes
        }
      );

      setNotes(previous => {
        const updated = { ...previous };
        delete updated[profileId];
        return updated;
      });

      alert(
        status === "VERIFIED"
          ? "Supplier approved successfully!"
          : "Supplier rejected successfully!"
      );

      await fetchSupplierProfiles(true);
    } catch (err) {
      setProfileError(
        err.response?.data?.message ||
        "Unable to update supplier verification."
      );
    } finally {
      setProcessingProfileId(null);
    }
  };

  // Listing report review
  const handleReportStatus = async (reportId, status) => {
    const report = reports.find(item => item.id === reportId);
    if (!report) return;

    const currentStatus = (report.status || "").toUpperCase();
    const notesText = (resolutionNotes[reportId] || "").trim();

    if (
      currentStatus === "PENDING" &&
      status !== "UNDER_REVIEW"
    ) {
      setReportError(
        "Start reviewing the report before resolving or rejecting it."
      );
      return;
    }

    if (
      currentStatus === "UNDER_REVIEW" &&
      !["RESOLVED", "REJECTED"].includes(status)
    ) {
      setReportError(
        "This report can only be resolved or rejected now."
      );
      return;
    }

    if (
      ["RESOLVED", "REJECTED"].includes(status) &&
      notesText.length < 5
    ) {
      setReportError(
        "Please enter resolution notes of at least 5 characters."
      );
      return;
    }

    setProcessingReportId(reportId);
    setReportError("");

    try {
      const response = await api.put(
        `/listing-flags/${reportId}/status`,
        null,
        {
          params: {
            status,
            resolutionNotes: notesText
          }
        }
      );

      setReports(previous =>
        previous.map(item =>
          item.id === reportId ? response.data : item
        )
      );

      setResolutionNotes(previous => ({
        ...previous,
        [reportId]: ""
      }));

      alert(
        status === "UNDER_REVIEW"
          ? "Report moved to under review."
          : status === "RESOLVED"
            ? "Report resolved successfully."
            : "Report rejected successfully."
      );

      await fetchReports(true);
    } catch (err) {
      setReportError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Unable to update listing report."
      );
    } finally {
      setProcessingReportId(null);
    }
  };

  // Logout
  const handleLogout = () => {
    [
      "token",
      "userId",
      "userName",
      "userRole"
    ].forEach(key => localStorage.removeItem(key));

    window.location.reload();
  };

  // Current supplier list based on selected status
  const currentProfiles =
    supplierStatusTab === "PENDING"
      ? profiles
      : supplierStatusTab === "VERIFIED"
        ? approvedProfiles
        : rejectedProfiles;

  const filteredProfiles = currentProfiles.filter(profile =>
    `${profile.organizationName || ""} ${profile.businessType || ""} ${profile.serviceArea || ""} ${profile.userId || ""}`
      .toLowerCase()
      .includes(profileSearch.toLowerCase())
  );

  // Listing report filtering
  const filteredReports = reports.filter(report => {
    const matchesFilter =
      reportFilter === "ALL" ||
      (report.status || "").toUpperCase() === reportFilter;

    const searchText = [
      report.id,
      report.listingId,
      report.listingCategory,
      report.listingDescription,
      report.listingLocation,
      report.supplierName,
      report.reporterName,
      report.reason,
      report.status
    ].join(" ").toLowerCase();

    return (
      matchesFilter &&
      searchText.includes(reportSearch.toLowerCase())
    );
  });

  // Report statistics
  const pendingReports = reports.filter(
    report =>
      (report.status || "").toUpperCase() === "PENDING"
  ).length;

  const underReviewReports = reports.filter(
    report =>
      (report.status || "").toUpperCase() === "UNDER_REVIEW"
  ).length;

  const finalizedReports = reports.filter(
    report =>
      ["RESOLVED", "REJECTED"].includes(
        (report.status || "").toUpperCase()
      )
  ).length;

  const formatDate = date => {
    if (!date) return "Not available";
    return new Date(date).toLocaleString();
  };

  const getStatusClass = status =>
    (status || "PENDING").toLowerCase().replace("_", "-");

  const formatPrice = (price, unit) => {
    if (price === null || price === undefined) {
      return "Not provided";
    }

    return `₹${Number(price).toLocaleString("en-IN")} / ${unit || "unit"}`;
  };

  const getProfileStatusLabel = () => {
    if (supplierStatusTab === "VERIFIED") return "Approved";
    if (supplierStatusTab === "REJECTED") return "Rejected";
    return "Pending";
  };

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

        <button
          className={`sidebar-link ${activeTab === "applications" ? "active" : ""}`}
          onClick={() => setActiveTab("applications")}
        >
          <LayoutDashboard size={19} />
          Supplier Management
          <span className="sidebar-count">{profiles.length}</span>
        </button>

        <button
          className={`sidebar-link ${activeTab === "reports" ? "active" : ""}`}
          onClick={() => setActiveTab("reports")}
        >
          <Flag size={19} />
          Listing Reports
          <span className="sidebar-count">{pendingReports}</span>
        </button>

        <div className="sidebar-bottom">
          <div className="verifier-user">
            <div className="user-avatar">V</div>
            <div>
              <strong>Network Verifier</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="verifier-main">

        <header className="verifier-topbar">
          <div>
            <span className="breadcrumb">
              Workspace / Dashboard
            </span>
            <h1>Network Verifier Dashboard</h1>
          </div>

          <button
            className="refresh-button"
            onClick={refreshDashboard}
            disabled={loadingProfiles || loadingReports}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        <section className="welcome-banner">
          <div>
            <span className="welcome-tag">
              NETWORK VERIFICATION
            </span>
            <h2>Welcome to your workspace!</h2>
            <p>
              Verify supplier businesses and review reported
              material listings to maintain a trusted recycling network.
            </p>
          </div>

          <div className="banner-icon">
            <ShieldCheck size={65} />
          </div>
        </section>

        {/* DASHBOARD STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon pending-icon">
              <Clock size={22} />
            </div>
            <div>
              <span>Pending Suppliers</span>
              <h2>{profiles.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon verified-icon">
              <CheckCircle size={22} />
            </div>
            <div>
              <span>Approved Suppliers</span>
              <h2>{approvedProfiles.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon business-icon">
              <XCircle size={22} />
            </div>
            <div>
              <span>Rejected Suppliers</span>
              <h2>{rejectedProfiles.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon pending-icon">
              <Flag size={22} />
            </div>
            <div>
              <span>Pending Reports</span>
              <h2>{pendingReports}</h2>
            </div>
          </div>

        </section>

        <div className="verifier-tabs">
          <button
            className={activeTab === "applications" ? "active" : ""}
            onClick={() => setActiveTab("applications")}
          >
            <Building2 size={17} />
            Supplier Management
          </button>

          <button
            className={activeTab === "reports" ? "active" : ""}
            onClick={() => setActiveTab("reports")}
          >
            <Flag size={17} />
            Listing Reports
          </button>
        </div>

        {/* SUPPLIER MANAGEMENT */}
        {activeTab === "applications" && (
          <section className="applications-section">

            <div className="section-heading">
              <div>
                <h2>Supplier Management</h2>
                <p>
                  View supplier applications and their verification status.
                </p>
              </div>

              <div className="application-count">
                {currentProfiles.length} {getProfileStatusLabel()}
              </div>
            </div>

            {/* SUPPLIER STATUS TABS */}
            <div className="verifier-tabs supplier-status-tabs">
              <button
                className={supplierStatusTab === "PENDING" ? "active" : ""}
                onClick={() => {
                  setSupplierStatusTab("PENDING");
                  setProfileSearch("");
                  setProfileError("");
                }}
              >
                <Clock size={17} />
                Pending ({profiles.length})
              </button>

              <button
                className={supplierStatusTab === "VERIFIED" ? "active" : ""}
                onClick={() => {
                  setSupplierStatusTab("VERIFIED");
                  setProfileSearch("");
                  setProfileError("");
                }}
              >
                <CheckCircle size={17} />
                Approved ({approvedProfiles.length})
              </button>

              <button
                className={supplierStatusTab === "REJECTED" ? "active" : ""}
                onClick={() => {
                  setSupplierStatusTab("REJECTED");
                  setProfileSearch("");
                  setProfileError("");
                }}
              >
                <XCircle size={17} />
                Rejected ({rejectedProfiles.length})
              </button>
            </div>

            <div className="search-box">
              <Search size={18} />
              <input
                value={profileSearch}
                onChange={e => setProfileSearch(e.target.value)}
                placeholder="Search organization, business type or location..."
              />
            </div>

            {profileError && (
              <div className="verifier-error">
                {profileError}
              </div>
            )}

            {loadingProfiles ? (
              <div className="empty-state">
                Loading supplier applications...
              </div>
            ) : filteredProfiles.length === 0 ? (
              <div className="empty-state">
                {supplierStatusTab === "PENDING" ? (
                  <Clock size={45} />
                ) : supplierStatusTab === "VERIFIED" ? (
                  <CheckCircle size={45} />
                ) : (
                  <XCircle size={45} />
                )}

                <h3>No {getProfileStatusLabel().toLowerCase()} suppliers found</h3>
                <p>
                  {profileSearch
                    ? "Try another search term."
                    : `There are currently no ${getProfileStatusLabel().toLowerCase()} supplier applications.`}
                </p>
              </div>
            ) : (
              <div className="application-grid">
                {filteredProfiles.map(profile => (
                  <article
                    className="application-card"
                    key={profile.id}
                  >

                    <div className="application-card-top">
                      <div className="company-icon">
                        <Building2 size={25} />
                      </div>

                      <span
                        className={
                          supplierStatusTab === "PENDING"
                            ? "pending-badge"
                            : supplierStatusTab === "VERIFIED"
                              ? "approved-badge"
                              : "rejected-badge"
                        }
                      >
                        ● {getProfileStatusLabel()}
                      </span>
                    </div>

                    <h3>{profile.organizationName || "Unnamed Organization"}</h3>

                    <p className="business-type">
                      {profile.businessType || "Business type not provided"}
                    </p>

                    <div className="company-detail">
                      <MapPin size={17} />
                      <span>
                        {profile.serviceArea || "Not provided"}
                      </span>
                    </div>

                    <div className="company-detail">
                      <ShieldCheck size={17} />
                      <span>
                        Supplier ID: {profile.userId}
                      </span>
                    </div>

                    {profile.verificationReviewedAt && (
                      <div className="company-detail">
                        <CalendarDays size={17} />
                        <span>
                          Reviewed: {formatDate(profile.verificationReviewedAt)}
                        </span>
                      </div>
                    )}

                    {profile.verifiedBy && (
                      <div className="company-detail">
                        <UserRound size={17} />
                        <span>
                          Verifier ID: {profile.verifiedBy}
                        </span>
                      </div>
                    )}

                    {profile.verificationNotes && (
                      <div className="report-resolution">
                        <strong>
                          <ClipboardCheck size={16} />
                          Verification Notes
                        </strong>
                        <p>{profile.verificationNotes}</p>
                      </div>
                    )}

                    {/* ACTIONS ONLY FOR PENDING APPLICATIONS */}
                    {supplierStatusTab === "PENDING" && (
                      <>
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
                            disabled={processingProfileId === profile.id}
                          />
                        </div>

                        <div className="review-actions">
                          <button
                            className="approve-button"
                            disabled={processingProfileId === profile.id}
                            onClick={() =>
                              handleReview(profile.id, "VERIFIED")
                            }
                          >
                            <CheckCircle size={17} />
                            {processingProfileId === profile.id
                              ? "Processing..."
                              : "Approve"}
                          </button>

                          <button
                            className="reject-button"
                            disabled={processingProfileId === profile.id}
                            onClick={() =>
                              handleReview(profile.id, "REJECTED")
                            }
                          >
                            <XCircle size={17} />
                            Reject
                          </button>
                        </div>
                      </>
                    )}

                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* LISTING REPORTS */}
        {activeTab === "reports" && (
          <section className="applications-section">

            <div className="section-heading">
              <div>
                <h2>Reported Material Listings</h2>
                <p>
                  Investigate complaints using listing and supplier details.
                </p>
              </div>

              <div className="application-count">
                {reports.length} Total Reports
              </div>
            </div>

            <div className="report-summary-grid">
              <div className="report-summary-card">
                <Clock size={21} />
                <span>Pending</span>
                <strong>{pendingReports}</strong>
              </div>

              <div className="report-summary-card">
                <AlertCircle size={21} />
                <span>Under Review</span>
                <strong>{underReviewReports}</strong>
              </div>

              <div className="report-summary-card">
                <CheckCircle size={21} />
                <span>Finalized</span>
                <strong>{finalizedReports}</strong>
              </div>
            </div>

            <div className="report-toolbar">
              <div className="search-box">
                <Search size={18} />
                <input
                  value={reportSearch}
                  onChange={e => setReportSearch(e.target.value)}
                  placeholder="Search category, supplier, reporter or complaint..."
                />
              </div>

              <select
                value={reportFilter}
                onChange={e => setReportFilter(e.target.value)}
                className="report-filter"
              >
                <option value="ALL">All Reports</option>
                <option value="PENDING">Pending</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="RESOLVED">Resolved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            {reportError && (
              <div className="verifier-error">
                {reportError}
              </div>
            )}

            {loadingReports ? (
              <div className="empty-state">
                Loading listing reports...
              </div>
            ) : filteredReports.length === 0 ? (
              <div className="empty-state">
                <FileCheck2 size={45} />
                <h3>No reports found</h3>
                <p>
                  {reportSearch || reportFilter !== "ALL"
                    ? "Try changing your search or status filter."
                    : "There are currently no reported listings."}
                </p>
              </div>
            ) : (
              <div className="report-grid">
                {filteredReports.map(report => {
                  const status = (
                    report.status || "PENDING"
                  ).toUpperCase();

                  const isProcessing =
                    processingReportId === report.id;

                  return (
                    <article
                      className="report-card enhanced-report-card"
                      key={report.id}
                    >

                      <div className="report-card-header">
                        <div>
                          <span className="report-id">
                            REPORT #{report.id}
                          </span>
                          <h3>
                            {report.listingCategory || "Material Listing"}
                          </h3>
                          <span>
                            Listing ID: #{report.listingId}
                          </span>
                        </div>

                        <span
                          className={`report-status ${getStatusClass(status)}`}
                        >
                          {status.replace("_", " ")}
                        </span>
                      </div>

                      <div className="report-material-panel">
                        <h4>
                          <Package size={17} />
                          Material Information
                        </h4>

                        <p>
                          <strong>Category:</strong>{" "}
                          {report.listingCategory || "Not provided"}
                        </p>

                        <p>
                          <strong>Description:</strong>{" "}
                          {report.listingDescription || "Not provided"}
                        </p>

                        <p>
                          <strong>Location:</strong>{" "}
                          {report.listingLocation || "Not provided"}
                        </p>

                        <p>
                          <strong>Price:</strong>{" "}
                          {formatPrice(
                            report.pricePerUnit,
                            report.unit
                          )}
                        </p>
                      </div>

                      <div className="report-people-grid">

                        <div className="report-person">
                          <Building2 size={19} />
                          <div>
                            <span>Supplier</span>
                            <strong>
                              {report.supplierName || "Not available"}
                            </strong>
                            <small>
                              ID: {report.supplierId ?? "Not available"}
                            </small>
                          </div>
                        </div>

                        <div className="report-person">
                          <UserRound size={19} />
                          <div>
                            <span>Reported by</span>
                            <strong>
                              {report.reporterName || "Not available"}
                            </strong>
                            <small>
                              ID: {report.reporterId ?? "Not available"}
                            </small>
                          </div>
                        </div>

                      </div>

                      <div className="report-details">
                        <p>
                          <CalendarDays size={15} />
                          <strong>Submitted:</strong>{" "}
                          {formatDate(report.createdAt)}
                        </p>

                        <p>
                          <strong>Report ID:</strong> #{report.id}
                        </p>
                      </div>

                      <div className="report-reason">
                        <strong>
                          <Flag size={16} />
                          Reporter's Complaint
                        </strong>
                        <p>
                          {report.reason || "No reason provided."}
                        </p>
                      </div>

                      {report.reviewedAt && (
                        <div className="report-review-info">
                          <p>
                            <strong>Reviewed by User:</strong>{" "}
                            {report.reviewedBy ?? "Not available"}
                          </p>
                          <p>
                            <strong>Reviewed at:</strong>{" "}
                            {formatDate(report.reviewedAt)}
                          </p>
                        </div>
                      )}

                      {report.resolutionNotes && (
                        <div className="report-resolution">
                          <strong>
                            <ClipboardCheck size={16} />
                            Verifier's Resolution Notes
                          </strong>
                          <p>{report.resolutionNotes}</p>
                        </div>
                      )}

                      {!["RESOLVED", "REJECTED"].includes(status) && (
                        <>
                          <div className="review-area">
                            <label>
                              Verification / Resolution Notes
                            </label>
                            <textarea
                              value={resolutionNotes[report.id] || ""}
                              onChange={e =>
                                setResolutionNotes(previous => ({
                                  ...previous,
                                  [report.id]: e.target.value
                                }))
                              }
                              placeholder={
                                status === "PENDING"
                                  ? "Optional notes before starting review..."
                                  : "Explain why this report is resolved or rejected..."
                              }
                              disabled={isProcessing}
                            />
                          </div>

                          <div className="report-actions">

                            {status === "PENDING" && (
                              <button
                                className="review-report-button"
                                disabled={isProcessing}
                                onClick={() =>
                                  handleReportStatus(
                                    report.id,
                                    "UNDER_REVIEW"
                                  )
                                }
                              >
                                <Clock size={17} />
                                {isProcessing
                                  ? "Processing..."
                                  : "Start Review"}
                              </button>
                            )}

                            {status === "UNDER_REVIEW" && (
                              <>
                                <button
                                  className="approve-button"
                                  disabled={isProcessing}
                                  onClick={() =>
                                    handleReportStatus(
                                      report.id,
                                      "RESOLVED"
                                    )
                                  }
                                >
                                  <CheckCircle size={17} />
                                  {isProcessing
                                    ? "Processing..."
                                    : "Resolve"}
                                </button>

                                <button
                                  className="reject-button"
                                  disabled={isProcessing}
                                  onClick={() =>
                                    handleReportStatus(
                                      report.id,
                                      "REJECTED"
                                    )
                                  }
                                >
                                  <XCircle size={17} />
                                  Reject Report
                                </button>
                              </>
                            )}

                          </div>
                        </>
                      )}

                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        <footer className="verifier-footer">
          © 2026 ReLoop Market · Building a sustainable future.
        </footer>

      </main>
    </div>
  );
}

export default VerifierDashboard;