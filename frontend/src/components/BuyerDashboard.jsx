
import { useState, useEffect } from "react";
import api from "../api";
import {
  LayoutDashboard,
  Search,
  ClipboardList,
  Repeat,
  UserRound,
  LogOut,
  Leaf,
  MapPin,
  Package,
  Filter,
  X,
  Recycle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flag,
  RefreshCw,
  Bell,
  BellRing
} from "lucide-react";
import "./BuyerDashboard.css";

function BuyerDashboard() {
  const [activePage, setActivePage] = useState("dashboard");

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [locationFilter, setLocationFilter] = useState("ALL");
  const [conditionFilter, setConditionFilter] = useState("ALL");

  const [requests, setRequests] = useState([]);

  const [exchanges, setExchanges] = useState([]);
  const [exchangesLoading, setExchangesLoading] = useState(false);
  const [exchangesError, setExchangesError] = useState("");

  const [handoverProofs, setHandoverProofs] = useState({});
  const [handoverForms, setHandoverForms] = useState({});
  const [handoverSubmitting, setHandoverSubmitting] = useState({});
  const [handoverMessages, setHandoverMessages] = useState({});

  const [selectedListing, setSelectedListing] = useState(null);
  const [requestedQty, setRequestedQty] = useState("");
  const [proposedTerms, setProposedTerms] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [requestSuccess, setRequestSuccess] = useState("");

  const [reportListing, setReportListing] = useState(null);
  const [reportReason, setReportReason] = useState("");
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportMessage, setReportMessage] = useState("");
  const [reportError, setReportError] = useState("");

  const [myReports, setMyReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState("");

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [markingRead, setMarkingRead] = useState({});

  const userName = localStorage.getItem("userName") || "Buyer";
  const userId = localStorage.getItem("userId");

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "browse", label: "Browse Materials", icon: Search },
    { id: "requests", label: "My Requests", icon: ClipboardList },
    { id: "exchanges", label: "My Exchanges", icon: Repeat },
    { id: "reports", label: "My Reports", icon: Flag },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "profile", label: "Profile", icon: UserRound }
  ];

  const pageTitles = {
    dashboard: "Buyer Dashboard",
    browse: "Browse Materials",
    requests: "My Requests",
    exchanges: "My Exchanges",
    reports: "My Reports",
    notifications: "Notifications",
    profile: "My Profile"
  };

  // Price helpers
  const hasListingPrice = (listing) =>
    listing?.pricePerUnit !== null &&
    listing?.pricePerUnit !== undefined &&
    listing?.pricePerUnit !== "" &&
    Number.isFinite(Number(listing.pricePerUnit));

  const isFreeListing = (listing) =>
    hasListingPrice(listing) &&
    Number(listing.pricePerUnit) === 0;

  const formatCurrency = (value) =>
    Number(value).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  const getPriceLabel = (listing) => {
    if (!hasListingPrice(listing)) {
      return "Price on discussion";
    }

    if (isFreeListing(listing)) {
      return "FREE";
    }

    return `₹${formatCurrency(listing.pricePerUnit)} / ${listing.unit || "unit"}`;
  };

  // Fetch listings
  const fetchListings = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/listings");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.content || [];

      setListings(data);
    } catch (err) {
      console.error("Unable to fetch listings:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Unable to load materials. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch buyer requests
  const fetchRequests = async () => {
    if (!userId) return;

    try {
      const response = await api.get(
        `/exchange-requests/buyer/${userId}`
      );

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.content || [];

      setRequests(data);
    } catch (err) {
      console.error("Unable to fetch requests:", err);
    }
  };

  // Fetch buyer reports
  const fetchMyReports = async () => {
    setReportsLoading(true);
    setReportsError("");

    try {
      const response = await api.get("/listing-flags/my-reports");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.content || [];

      setMyReports(data);
    } catch (err) {
      console.error("Unable to fetch reports:", err);

      setReportsError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Unable to load your reports. Please try again."
      );
    } finally {
      setReportsLoading(false);
    }
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    setNotificationsLoading(true);
    setNotificationError("");

    try {
      const response = await api.get("/notifications");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.content || [];

      setNotifications(data);
      setUnreadCount(data.filter((item) => !item.isRead).length);
    } catch (err) {
      console.error("Unable to fetch notifications:", err);

      setNotificationError(
        err.response?.data?.message ||
        "Unable to load notifications. Please try again."
      );
    } finally {
      setNotificationsLoading(false);
    }
  };

  // Mark notification as read
  const handleMarkAsRead = async (notificationId) => {
    try {
      setMarkingRead((prev) => ({
        ...prev,
        [notificationId]: true
      }));

      await api.put(`/notifications/${notificationId}/read`);

      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Unable to mark notification as read:", err);

      alert(
        err.response?.data?.message ||
        "Unable to mark notification as read. Please try again."
      );
    } finally {
      setMarkingRead((prev) => ({
        ...prev,
        [notificationId]: false
      }));
    }
  };

  // Fetch exchanges and proofs
  const fetchExchanges = async () => {
    setExchangesLoading(true);
    setExchangesError("");

    try {
      const response = await api.get("/exchanges");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.content || [];

      setExchanges(data);

      const proofResults = await Promise.all(
        data.map(async (exchange) => {
          try {
            const proofResponse = await api.get(
              `/handover-proofs/exchange/${exchange.id}`
            );

            return {
              exchangeId: exchange.id,
              proofs: Array.isArray(proofResponse.data)
                ? proofResponse.data
                : []
            };
          } catch (err) {
            console.error(
              `Unable to fetch proofs for exchange ${exchange.id}:`,
              err
            );

            return {
              exchangeId: exchange.id,
              proofs: []
            };
          }
        })
      );

      const proofMap = {};

      proofResults.forEach((result) => {
        proofMap[result.exchangeId] = result.proofs;
      });

      setHandoverProofs(proofMap);
    } catch (err) {
      console.error("Unable to fetch exchanges:", err);

      setExchangesError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Unable to load your exchanges. Please try again."
      );
    } finally {
      setExchangesLoading(false);
    }
  };

  // Handover confirmation
  const handleHandoverConfirm = async (exchangeId) => {
    const form = handoverForms[exchangeId] || {};
    const quantity = Number(form.confirmedQty);

    if (!quantity || quantity <= 0) {
      setHandoverMessages((prev) => ({
        ...prev,
        [exchangeId]: {
          type: "error",
          text: "Enter a valid confirmed quantity."
        }
      }));
      return;
    }

    const exchange = exchanges.find(
      (item) => String(item.id) === String(exchangeId)
    );

    if (exchange && quantity > Number(exchange.agreedQty)) {
      setHandoverMessages((prev) => ({
        ...prev,
        [exchangeId]: {
          type: "error",
          text: "Confirmed quantity cannot exceed the agreed quantity."
        }
      }));
      return;
    }

    setHandoverSubmitting((prev) => ({
      ...prev,
      [exchangeId]: true
    }));

    setHandoverMessages((prev) => ({
      ...prev,
      [exchangeId]: null
    }));

    try {
      await api.post("/handover-proofs", {
        exchangeId: Number(exchangeId),
        confirmedQty: quantity,
        proofUrl: form.proofUrl?.trim() || null
      });

      setHandoverMessages((prev) => ({
        ...prev,
        [exchangeId]: {
          type: "success",
          text: "Your handover confirmation was submitted successfully!"
        }
      }));

      setHandoverForms((prev) => ({
        ...prev,
        [exchangeId]: {
          confirmedQty: "",
          proofUrl: ""
        }
      }));

      await fetchExchanges();
      await fetchNotifications();
    } catch (err) {
      console.error("Handover confirmation failed:", err);

      const message =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Unable to submit confirmation. Please try again.";

      setHandoverMessages((prev) => ({
        ...prev,
        [exchangeId]: {
          type: "error",
          text: message
        }
      }));
    } finally {
      setHandoverSubmitting((prev) => ({
        ...prev,
        [exchangeId]: false
      }));
    }
  };

  // Report form
  const openReportForm = (listing) => {
    setReportListing(listing);
    setReportReason("");
    setReportError("");
    setReportMessage("");
  };

  const closeReportForm = () => {
    if (reportSubmitting) return;

    setReportListing(null);
    setReportReason("");
    setReportError("");
    setReportMessage("");
  };

  // Submit listing report
  const handleReportSubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      setReportError("Your login session is missing. Please log in again.");
      return;
    }

    if (!reportListing || !reportReason.trim()) {
      setReportError("Please select a reason for reporting.");
      return;
    }

    setReportSubmitting(true);
    setReportError("");

    try {
      await api.post("/listing-flags", {
        listingId: Number(reportListing.id),
        reason: reportReason.trim()
      });

      setReportListing(null);
      setReportReason("");

      setReportMessage(
        "Your report has been submitted successfully. Our network verifier will review it."
      );

      await fetchMyReports();
      await fetchNotifications();
      setActivePage("reports");
    } catch (err) {
      console.error("Unable to submit listing report:", err);

      setReportError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            err.response?.data?.detail ||
            "Unable to submit your report. Please try again."
      );
    } finally {
      setReportSubmitting(false);
    }
  };

  // Fetch data when page changes
  useEffect(() => {
    if (activePage === "browse" || activePage === "dashboard") {
      fetchListings();
    }

    if (
      activePage === "requests" ||
      activePage === "dashboard" ||
      activePage === "exchanges"
    ) {
      fetchRequests();
    }

    if (
      activePage === "exchanges" ||
      activePage === "dashboard"
    ) {
      fetchExchanges();
    }

    if (activePage === "reports") {
      fetchMyReports();
    }

    if (activePage === "notifications") {
      fetchNotifications();
    }
  }, [activePage]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Request form
  const openRequestForm = (listing) => {
    setSelectedListing(listing);
    setRequestedQty("");
    setProposedTerms("");
    setRequestError("");
    setRequestSuccess("");
  };

  const closeRequestForm = () => {
    if (submitting) return;

    setSelectedListing(null);
    setRequestedQty("");
    setProposedTerms("");
    setRequestError("");
  };


  // Submit exchange request
  const handleRequestSubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      setRequestError("Your login session is missing. Please log in again.");
      return;
    }

    const quantity = Number(requestedQty);
    const availableQuantity = Number(selectedListing?.quantity);

    if (!quantity || quantity <= 0) {
      setRequestError("Enter a valid quantity greater than zero.");
      return;
    }

    if (
      Number.isFinite(availableQuantity) &&
      quantity > availableQuantity
    ) {
      setRequestError(
        `Requested quantity cannot exceed the available quantity of ${availableQuantity}.`
      );
      return;
    }

    if (!proposedTerms.trim()) {
      setRequestError("Please enter your proposed terms.");
      return;
    }

    const requestData = {
      listingId: selectedListing.id,
      buyerId: Number(userId),
      requestedQty: quantity,
      proposedTerms: proposedTerms.trim()
    };

    setSubmitting(true);
    setRequestError("");

    try {
      await api.post("/exchange-requests", requestData);

      setSelectedListing(null);
      setRequestedQty("");
      setProposedTerms("");

      await fetchRequests();
      await fetchListings();
      await fetchNotifications();

      setRequestSuccess("Your material request was submitted successfully!");
      setActivePage("requests");
    } catch (err) {
      console.error("Unable to submit request:", err);

      setRequestError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            err.response?.data?.detail ||
            "Unable to submit your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userRole");
    window.location.reload();
  };

  // Filters
  const filteredListings = listings.filter((listing) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      listing.category?.toLowerCase().includes(search) ||
      listing.description?.toLowerCase().includes(search) ||
      listing.location?.toLowerCase().includes(search) ||
      listing.composition?.toLowerCase().includes(search);

    const matchesCategory =
      categoryFilter === "ALL" ||
      listing.category?.toLowerCase() === categoryFilter.toLowerCase();

    const matchesLocation =
      locationFilter === "ALL" ||
      listing.location === locationFilter;

    const matchesCondition =
      conditionFilter === "ALL" ||
      listing.condition?.toLowerCase() === conditionFilter.toLowerCase();

    return (
      matchesSearch &&
      matchesCategory &&
      matchesLocation &&
      matchesCondition
    );
  });

  const locations = [
    ...new Set(
      listings.map((listing) => listing.location).filter(Boolean)
    )
  ];

  const conditions = [
    ...new Set(
      listings.map((listing) => listing.condition).filter(Boolean)
    )
  ];

  const clearFilters = () => {
    setSearchTerm("");
    setCategoryFilter("ALL");
    setLocationFilter("ALL");
    setConditionFilter("ALL");
  };

  const goToBrowse = () => {
    clearFilters();
    setActivePage("browse");
  };

  const getExchangeRequest = (exchange) => {
    return requests.find(
      (request) =>
        String(request.id) === String(exchange.requestId)
    );
  };

  const getExchangeListing = (exchange) => {
    const request = getExchangeRequest(exchange);

    if (!request) return null;

    return listings.find(
      (listing) =>
        String(listing.id) === String(request.listingId)
    );
  };

  const estimatedCost =
    selectedListing &&
    hasListingPrice(selectedListing) &&
    requestedQty !== "" &&
    Number(requestedQty) > 0
      ? Number(requestedQty) * Number(selectedListing.pricePerUnit)
      : null;

  return (
    <div className="buyer-layout">
      <aside className="buyer-sidebar">
        <div className="buyer-brand">
          <Leaf size={28} />
          <span>ReLoop Market</span>
        </div>

        <p className="buyer-menu-heading">MENU</p>

        <nav className="buyer-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={
                  activePage === item.id
                    ? "buyer-nav-item active"
                    : "buyer-nav-item"
                }
                onClick={() => setActivePage(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {item.id === "notifications" && unreadCount > 0 && (
                  <span className="buyer-sidebar-notification-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button className="buyer-logout" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="buyer-main">
        <header className="buyer-header">
          <div>
            <p className="buyer-welcome">Welcome back,</p>
            <h2>{userName}</h2>
          </div>

          <div className="buyer-header-actions">
            <button
              type="button"
              className="buyer-notification-bell"
              onClick={() => setActivePage("notifications")}
              title="View notifications"
            >
              {unreadCount > 0 ? (
                <BellRing size={23} />
              ) : (
                <Bell size={23} />
              )}

              {unreadCount > 0 && (
                <span className="buyer-notification-badge">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            <div className="buyer-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="buyer-content">
          <h1>{pageTitles[activePage]}</h1>

          {/* DASHBOARD */}
          {activePage === "dashboard" && (
            <div className="buyer-dashboard-home">
              <div className="buyer-empty-state">
                <Leaf size={43} />
                <h2>Welcome to ReLoop Market!</h2>
                <p>
                  Discover reusable materials, connect with suppliers
                  and contribute to a sustainable circular economy.
                </p>
                <button onClick={goToBrowse}>
                  Explore Materials <ArrowRight size={17} />
                </button>
              </div>

              <div className="buyer-stats-grid">
                <div className="buyer-stat-card">
                  <div className="buyer-stat-icon green">
                    <Package size={23} />
                  </div>
                  <div>
                    <h3>{listings.length}</h3>
                    <p>Available Materials</p>
                  </div>
                </div>

                <div className="buyer-stat-card">
                  <div className="buyer-stat-icon orange">
                    <ClipboardList size={23} />
                  </div>
                  <div>
                    <h3>{requests.length}</h3>
                    <p>My Requests</p>
                  </div>
                </div>

                <div className="buyer-stat-card">
                  <div className="buyer-stat-icon blue">
                    <Repeat size={23} />
                  </div>
                  <div>
                    <h3>{exchanges.length}</h3>
                    <p>My Exchanges</p>
                  </div>
                </div>

                <div className="buyer-stat-card">
                  <div className="buyer-stat-icon orange">
                    <Flag size={23} />
                  </div>
                  <div>
                    <h3>{myReports.length}</h3>
                    <p>My Reports</p>
                  </div>
                </div>
              </div>

              <div className="buyer-recent-heading">
                <div>
                  <h2>Recently Available Materials</h2>
                  <p>Explore materials available from suppliers.</p>
                </div>

                <button onClick={goToBrowse}>
                  View All <ArrowRight size={16} />
                </button>
              </div>

              {loading && (
                <p className="buyer-message">Loading materials...</p>
              )}

              {error && (
                <div className="buyer-error">
                  {error}
                  <button onClick={fetchListings}>Retry</button>
                </div>
              )}

              <div className="buyer-listings-grid">
                {listings.slice(0, 3).map((listing) => (
                  <MaterialCard
                    key={listing.id}
                    listing={listing}
                    onRequest={() => openRequestForm(listing)}
                    onReport={() => openReportForm(listing)}
                  />
                ))}

                {!loading && listings.length === 0 && !error && (
                  <p className="buyer-message">
                    No materials are available yet.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* BROWSE */}
          {activePage === "browse" && (
            <div className="buyer-browse">
              <div className="buyer-browse-heading">
                <div>
                  <h2>Find the materials you need</h2>
                  <p>
                    Search and filter reusable materials from suppliers.
                  </p>
                </div>
                <Recycle size={35} />
              </div>

              <div className="buyer-search">
                <Search size={20} />

                <input
                  type="text"
                  placeholder="Search by material, description, composition or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                {searchTerm && (
                  <button
                    className="buyer-search-clear"
                    onClick={() => setSearchTerm("")}
                  >
                    <X size={17} />
                  </button>
                )}
              </div>

              <div className="buyer-filter-panel">
                <div className="buyer-filter-title">
                  <Filter size={18} />
                  <span>Filter Materials</span>
                </div>

                <div className="buyer-filters">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="ALL">All Categories</option>
                    <option value="Plastic">Plastic</option>
                    <option value="Metal">Metal</option>
                    <option value="Paper">Paper</option>
                    <option value="Glass">Glass</option>
                    <option value="Textile">Textile</option>
                    <option value="Other">Other</option>
                  </select>

                  <select
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                  >
                    <option value="ALL">All Locations</option>
                    {locations.map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>

                  <select
                    value={conditionFilter}
                    onChange={(e) => setConditionFilter(e.target.value)}
                  >
                    <option value="ALL">All Conditions</option>
                    {conditions.map((condition) => (
                      <option key={condition} value={condition}>
                        {condition}
                      </option>
                    ))}
                  </select>

                  <button
                    className="buyer-clear-filters"
                    onClick={clearFilters}
                  >
                    <X size={15} />
                    Clear Filters
                  </button>
                </div>
              </div>

              <div className="buyer-results-header">
                <p>
                  <strong>{filteredListings.length}</strong> materials found
                </p>
                <button onClick={fetchListings}>Refresh</button>
              </div>

              {loading && (
                <p className="buyer-message">
                  Loading available materials...
                </p>
              )}

              {error && (
                <div className="buyer-error">
                  {error}
                  <button onClick={fetchListings}>Retry</button>
                </div>
              )}

              {!loading && !error && (
                <div className="buyer-listings-grid">
                  {filteredListings.map((listing) => (
                    <MaterialCard
                      key={listing.id}
                      listing={listing}
                      onRequest={() => openRequestForm(listing)}
                      onReport={() => openReportForm(listing)}
                    />
                  ))}

                  {filteredListings.length === 0 && (
                    <div className="buyer-placeholder">
                      <Package size={35} />
                      <h2>No materials found</h2>
                      <p>Try changing your search or filters.</p>
                      <button
                        className="buyer-clear-filters"
                        onClick={clearFilters}
                      >
                        Clear Filters
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

         

          {/* MY REQUESTS */}
          {activePage === "requests" && (
            <div className="buyer-placeholder">
              <ClipboardList size={35} />
              <h2>My Exchange Requests</h2>

              {requestSuccess && (
                <p style={{ color: "#23834b", fontWeight: "700" }}>
                  {requestSuccess}
                </p>
              )}

              <p>You have {requests.length} exchange requests.</p>

              {requests.length > 0 ? (
                <div className="buyer-requests-list">
                  {requests.map((request) => (
                    <div className="buyer-request-item" key={request.id}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "10px"
                        }}
                      >
                        <strong>Request #{request.id}</strong>

                        <span
                          style={{
                            padding: "6px 12px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "700",
                            background:
                              request.status === "ACCEPTED"
                                ? "#dcfce7"
                                : request.status === "REJECTED"
                                ? "#fee2e2"
                                : request.status === "PENDING"
                                ? "#fef3c7"
                                : "#e5e7eb",
                            color:
                              request.status === "ACCEPTED"
                                ? "#166534"
                                : request.status === "REJECTED"
                                ? "#b42318"
                                : request.status === "PENDING"
                                ? "#92400e"
                                : "#374151"
                          }}
                        >
                          {request.status}
                        </span>
                      </div>

                      <p>
                        <strong>Listing ID:</strong> {request.listingId}
                      </p>

                      <p>
                        <strong>Requested Quantity:</strong>{" "}
                        {request.requestedQty}
                      </p>

                      {request.proposedTerms && (
                        <p>
                          <strong>Proposed Terms:</strong>{" "}
                          {request.proposedTerms}
                        </p>
                      )}

                      <p>
                        <strong>Submitted:</strong>{" "}
                        {request.createdAt
                          ? new Date(request.createdAt).toLocaleString()
                          : "Not available"}
                      </p>

                      {request.status === "REJECTED" && (
                        <div
                          style={{
                            marginTop: "14px",
                            padding: "15px",
                            background: "#fff3f2",
                            border: "1px solid #f0ceca",
                            borderRadius: "10px",
                            textAlign: "left",
                            width: "100%",
                            boxSizing: "border-box"
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              color: "#b42318",
                              fontWeight: "700",
                              marginBottom: "8px"
                            }}
                          >
                            <Flag size={17} />
                            Supplier's Rejection Reason
                          </div>

                          <p
                            style={{
                              color: "#654545",
                              lineHeight: "1.6",
                              margin: 0
                            }}
                          >
                            {request.rejectionReason ||
                              "The supplier did not provide a rejection reason."}
                          </p>
                        </div>
                      )}

                      {request.status === "ACCEPTED" && (
                        <p
                          style={{
                            marginTop: "12px",
                            color: "#237344",
                            fontWeight: "600"
                          }}
                        >
                          <CheckCircle2 size={16} />
                          {" "}Your request has been accepted by the supplier.
                        </p>
                      )}

                      {request.status === "PENDING" && (
                        <p
                          style={{
                            marginTop: "12px",
                            color: "#946200",
                            fontWeight: "600"
                          }}
                        >
                          <Clock size={16} />
                          {" "}Waiting for supplier response.
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p>No requests submitted yet.</p>
              )}

              <button onClick={goToBrowse}>
                Browse Materials
              </button>
            </div>
          )}

          {/* MY EXCHANGES */}

          {/* MY EXCHANGES */}
          {activePage === "exchanges" && (
            <div className="buyer-exchanges-page">
              <div className="buyer-exchanges-heading">
                <div>
                  <h2>Your Material Exchanges</h2>
                  <p>
                    Track your scheduled and completed material exchanges.
                  </p>
                </div>

                <button
                  className="buyer-refresh-exchanges"
                  onClick={() => {
                    fetchRequests();
                    fetchListings();
                    fetchExchanges();
                  }}
                  disabled={exchangesLoading}
                >
                  {exchangesLoading ? "Refreshing..." : "Refresh"}
                </button>
              </div>

              {exchangesLoading && (
                <p className="buyer-message">Loading your exchanges...</p>
              )}

              {exchangesError && (
                <div className="buyer-error">
                  {exchangesError}
                  <button onClick={fetchExchanges}>Retry</button>
                </div>
              )}

              {!exchangesLoading &&
                !exchangesError &&
                exchanges.length === 0 && (
                  <div className="buyer-placeholder">
                    <Repeat size={40} />
                    <h2>No exchanges yet</h2>
                    <p>
                      When a supplier accepts and schedules your request,
                      your exchange details will appear here.
                    </p>
                    <button onClick={goToBrowse}>Browse Materials</button>
                  </div>
                )}

              {!exchangesLoading &&
                !exchangesError &&
                exchanges.length > 0 && (
                  <>
                    <div className="buyer-exchange-count">
                      <Repeat size={19} />
                      <strong>{exchanges.length}</strong>
                      <span>
                        {exchanges.length === 1
                          ? "Exchange found"
                          : "Exchanges found"}
                      </span>
                    </div>

                    <div className="buyer-exchanges-grid">
                      {exchanges.map((exchange) => {
                        const request = getExchangeRequest(exchange);
                        const listing = getExchangeListing(exchange);

                        const status = exchange.status || "UNKNOWN";
                        const proofs = handoverProofs[exchange.id] || [];

                        const myConfirmation = proofs.find(
                          (proof) =>
                            String(proof.confirmedBy) === String(userId)
                        );

                        const supplierConfirmation = proofs.find(
                          (proof) => proof.confirmedRole === "SUPPLIER"
                        );

                        const buyerConfirmation = proofs.find(
                          (proof) => proof.confirmedRole === "BUYER"
                        );

                        const statusClass =
                          status === "COMPLETED"
                            ? "completed"
                            : status === "SCHEDULED"
                            ? "scheduled"
                            : "other";

                        return (
                          <div
                            className="buyer-exchange-card"
                            key={exchange.id}
                          >
                            <div className="buyer-exchange-card-top">
                              <div className="buyer-exchange-icon">
                                <Package size={25} />
                              </div>

                              <span
                                className={`buyer-exchange-status ${statusClass}`}
                              >
                                {status === "SCHEDULED" ? (
                                  <CalendarDays size={14} />
                                ) : status === "COMPLETED" ? (
                                  <CheckCircle2 size={14} />
                                ) : (
                                  <Clock size={14} />
                                )}
                                {status}
                              </span>
                            </div>

                            <p className="buyer-exchange-label">
                              MATERIAL EXCHANGE
                            </p>

                            <h3>
                              {listing?.category ||
                                `Listing #${request?.listingId || "N/A"}`}
                            </h3>

                            {listing?.description && (
                              <p className="buyer-exchange-description">
                                {listing.description}
                              </p>
                            )}

                            <div className="buyer-exchange-details">
                              <div>
                                <span>Exchange ID</span>
                                <strong>#{exchange.id}</strong>
                              </div>

                              <div>
                                <span>Request ID</span>
                                <strong>#{exchange.requestId}</strong>
                              </div>

                              <div>
                                <span>Agreed Quantity</span>
                                <strong>
                                  {exchange.agreedQty} {listing?.unit || ""}
                                </strong>
                              </div>

                              <div>
                                <span>Supplier Listing</span>
                                <strong>
                                  {request?.listingId
                                    ? `#${request.listingId}`
                                    : "Not available"}
                                </strong>
                              </div>

                              <div>
                                <span>Location</span>
                                <strong>
                                  {listing?.location || "Not available"}
                                </strong>
                              </div>
                            </div>

                            <div className="buyer-pickup-info">
                              <CalendarDays size={21} />
                              <div>
                                <strong>Pickup Schedule</strong>
                                <p>
                                  {exchange.pickupSlot
                                    ? new Date(
                                        exchange.pickupSlot
                                      ).toLocaleDateString(undefined, {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric"
                                      })
                                    : "Not scheduled"}
                                </p>
                                <p>
                                  {exchange.pickupSlot
                                    ? new Date(
                                        exchange.pickupSlot
                                      ).toLocaleTimeString(undefined, {
                                        hour: "2-digit",
                                        minute: "2-digit"
                                      })
                                    : ""}
                                </p>
                              </div>
                            </div>

                            {(status === "SCHEDULED" ||
                              status === "COMPLETED") && (
                              <div className="buyer-handover-section">
                                <h4>Handover Confirmation</h4>

                                {myConfirmation ? (
                                  <div className="buyer-handover-confirmed">
                                    <CheckCircle2 size={18} />
                                    You have confirmed receiving the material.
                                    <p>
                                      Confirmed quantity:{" "}
                                      {myConfirmation.confirmedQty}{" "}
                                      {listing?.unit || ""}
                                    </p>
                                  </div>
                                ) : status === "SCHEDULED" ? (
                                  <form
                                    className="buyer-handover-form"
                                    onSubmit={(e) => {
                                      e.preventDefault();
                                      handleHandoverConfirm(exchange.id);
                                    }}
                                  >
                                    <p>
                                      After receiving the material, confirm
                                      the actual quantity received.
                                    </p>

                                    <label>Quantity Received</label>
                                    <input
                                      type="number"
                                      min="0.01"
                                      max={exchange.agreedQty}
                                      step="0.01"
                                      placeholder="Enter received quantity"
                                      value={
                                        handoverForms[exchange.id]
                                          ?.confirmedQty || ""
                                      }
                                      onChange={(e) =>
                                        setHandoverForms((prev) => ({
                                          ...prev,
                                          [exchange.id]: {
                                            ...prev[exchange.id],
                                            confirmedQty: e.target.value
                                          }
                                        }))
                                      }
                                      required
                                    />

                                    <label>Proof URL (Optional)</label>
                                    <input
                                      type="url"
                                      maxLength="500"
                                      placeholder="Paste image proof URL"
                                      value={
                                        handoverForms[exchange.id]
                                          ?.proofUrl || ""
                                      }
                                      onChange={(e) =>
                                        setHandoverForms((prev) => ({
                                          ...prev,
                                          [exchange.id]: {
                                            ...prev[exchange.id],
                                            proofUrl: e.target.value
                                          }
                                        }))
                                      }
                                    />

                                    <button
                                      type="submit"
                                      disabled={
                                        !!handoverSubmitting[exchange.id]
                                      }
                                    >
                                      {handoverSubmitting[exchange.id]
                                        ? "Submitting..."
                                        : "Confirm Handover"}
                                    </button>
                                  </form>
                                ) : null}

                                {supplierConfirmation && (
                                  <p className="buyer-other-confirmation">
                                    <CheckCircle2 size={16} />
                                    Supplier confirmed:{" "}
                                    {supplierConfirmation.confirmedQty}{" "}
                                    {listing?.unit || ""}
                                  </p>
                                )}

                                {buyerConfirmation && !myConfirmation && (
                                  <p className="buyer-other-confirmation">
                                    <CheckCircle2 size={16} />
                                    Buyer confirmation recorded.
                                  </p>
                                )}

                                {handoverMessages[exchange.id] && (
                                  <p
                                    className={
                                      handoverMessages[exchange.id].type ===
                                      "success"
                                        ? "buyer-handover-success"
                                        : "buyer-handover-error"
                                    }
                                  >
                                    {handoverMessages[exchange.id].text}
                                  </p>
                                )}

                                {status === "COMPLETED" && (
                                  <p className="buyer-handover-success">
                                    Both participants have confirmed the
                                    handover.
                                  </p>
                                )}
                              </div>
                            )}

                            <div className="buyer-exchange-footer">
                              {status === "SCHEDULED" ? (
                                <>
                                  <CheckCircle2 size={17} />
                                  Your exchange is scheduled.
                                </>
                              ) : status === "COMPLETED" ? (
                                <>
                                  <CheckCircle2 size={17} />
                                  This exchange is completed.
                                </>
                              ) : (
                                <>
                                  <Clock size={17} />
                                  Exchange status: {status}
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
            </div>
          )}

          {/* MY REPORTS */}
          {activePage === "reports" && (
            <div className="buyer-reports-page">
              <div className="buyer-exchanges-heading">
                <div>
                  <h2>My Submitted Reports</h2>
                  <p>
                    Track issues you have reported to the network verifier.
                  </p>
                </div>

                <button
                  className="buyer-refresh-exchanges"
                  onClick={fetchMyReports}
                  disabled={reportsLoading}
                >
                  <RefreshCw size={16} />
                  {reportsLoading ? "Refreshing..." : "Refresh"}
                </button>
              </div>

              {reportsLoading && (
                <p className="buyer-message">Loading your reports...</p>
              )}

              {reportsError && (
                <div className="buyer-error">
                  {reportsError}
                  <button onClick={fetchMyReports}>Retry</button>
                </div>
              )}

              {!reportsLoading &&
                !reportsError &&
                myReports.length === 0 && (
                  <div className="buyer-placeholder">
                    <Flag size={40} />
                    <h2>No reports submitted yet</h2>
                    <p>
                      Report incorrect or suspicious listings from Browse
                      Materials. You can track their progress here.
                    </p>
                    <button onClick={goToBrowse}>
                      Browse Materials
                    </button>
                  </div>
                )}

              {!reportsLoading &&
                !reportsError &&
                myReports.length > 0 && (
                  <>
                    <div className="buyer-exchange-count">
                      <Flag size={19} />
                      <strong>{myReports.length}</strong>
                      <span>
                        {myReports.length === 1
                          ? "Report submitted"
                          : "Reports submitted"}
                      </span>
                    </div>

                    <div className="buyer-reports-grid">
                      {myReports.map((report) => {
                        const status = (
                          report.status || "PENDING"
                        ).toUpperCase();

                        const statusClass = {
                          PENDING: "pending",
                          UNDER_REVIEW: "under-review",
                          RESOLVED: "resolved",
                          REJECTED: "rejected"
                        }[status] || "pending";

                        return (
                          <div
                            className="buyer-report-card"
                            key={report.id}
                          >
                            <div className="buyer-report-top">
                              <div>
                                <span className="buyer-report-label">
                                  LISTING REPORT
                                </span>
                                <h3>Report #{report.id}</h3>
                              </div>

                              <span
                                className={`buyer-report-status ${statusClass}`}
                              >
                                {status.replace("_", " ")}
                              </span>
                            </div>

                            <div className="buyer-report-details">
                              <p>
                                <strong>Listing ID:</strong>{" "}
                                #{report.listingId}
                              </p>

                              <p>
                                <strong>Reason:</strong>{" "}
                                {report.reason}
                              </p>

                              <p>
                                <strong>Submitted:</strong>{" "}
                                {report.createdAt
                                  ? new Date(
                                      report.createdAt
                                    ).toLocaleString()
                                  : "Date unavailable"}
                              </p>

                              {report.reviewedAt && (
                                <p>
                                  <strong>Reviewed:</strong>{" "}
                                  {new Date(
                                    report.reviewedAt
                                  ).toLocaleString()}
                                </p>
                              )}
                            </div>

                            {report.resolutionNotes && (
                              <div className="buyer-report-resolution">
                                <strong>Verifier's Response</strong>
                                <p>{report.resolutionNotes}</p>
                              </div>
                            )}

                            <div className="buyer-report-footer">
                              {status === "PENDING" && (
                                <>
                                  <Clock size={16} />
                                  Waiting for verifier review.
                                </>
                              )}

                              {status === "UNDER_REVIEW" && (
                                <>
                                  <Clock size={16} />
                                  Your report is being reviewed.
                                </>
                              )}

                              {status === "RESOLVED" && (
                                <>
                                  <CheckCircle2 size={16} />
                                  Your report has been resolved.
                                </>
                              )}

                              {status === "REJECTED" && (
                                <>
                                  <Flag size={16} />
                                  Your report was reviewed and rejected.
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activePage === "notifications" && (
            <div className="buyer-notifications-page">
              <div className="buyer-notifications-heading">
                <div>
                  <h2>Your Notifications</h2>
                  <p>
                    Stay updated about your reports and material exchanges.
                  </p>
                </div>

                <button
                  className="buyer-refresh-exchanges"
                  onClick={fetchNotifications}
                  disabled={notificationsLoading}
                >
                  <RefreshCw
                    size={16}
                    className={
                      notificationsLoading
                        ? "buyer-refresh-spinning"
                        : ""
                    }
                  />
                  {notificationsLoading ? "Refreshing..." : "Refresh"}
                </button>
              </div>

              <div className="buyer-notification-summary">
                <div>
                  <strong>{notifications.length}</strong>
                  <span>Total Notifications</span>
                </div>

                <div>
                  <strong>{unreadCount}</strong>
                  <span>Unread Notifications</span>
                </div>
              </div>

              {notificationsLoading && (
                <p className="buyer-message">
                  Loading notifications...
                </p>
              )}

              {notificationError && (
                <div className="buyer-error">
                  {notificationError}
                  <button onClick={fetchNotifications}>Retry</button>
                </div>
              )}

              {!notificationsLoading &&
                !notificationError &&
                notifications.length === 0 && (
                  <div className="buyer-placeholder">
                    <Bell size={40} />
                    <h2>No notifications yet</h2>
                    <p>
                      Notifications about your reports and exchanges
                      will appear here.
                    </p>
                  </div>
                )}

              {!notificationsLoading &&
                !notificationError &&
                notifications.length > 0 && (
                  <div className="buyer-notification-list">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={
                          notification.isRead
                            ? "buyer-notification-card read"
                            : "buyer-notification-card unread"
                        }
                      >
                        <div className="buyer-notification-icon">
                          {notification.isRead ? (
                            <Bell size={20} />
                          ) : (
                            <BellRing size={20} />
                          )}
                        </div>

                        <div className="buyer-notification-content">
                          <div className="buyer-notification-top">
                            <strong>
                              {(notification.type || "UPDATE")
                                .replaceAll("_", " ")}
                            </strong>

                            {!notification.isRead && (
                              <span className="buyer-unread-label">
                                NEW
                              </span>
                            )}
                          </div>

                          <p>{notification.message}</p>

                          <span className="buyer-notification-date">
                            {notification.createdAt
                              ? new Date(
                                  notification.createdAt
                                ).toLocaleString()
                              : "Date unavailable"}
                          </span>
                        </div>

                        <div className="buyer-notification-action">
                          {notification.isRead ? (
                            <span className="buyer-already-read">
                              <CheckCircle2 size={15} />
                              Read
                            </span>
                          ) : (
                            <button
                              onClick={() =>
                                handleMarkAsRead(notification.id)
                              }
                              disabled={!!markingRead[notification.id]}
                            >
                              {markingRead[notification.id]
                                ? "Updating..."
                                : "Mark as read"}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          )}

          {/* PROFILE */}
          {activePage === "profile" && (
            <div className="buyer-placeholder">
              <UserRound size={35} />
              <h2>Buyer Profile</h2>
              <p>Name: {userName}</p>
              <p>User ID: {userId || "Not available"}</p>
              <p>Role: Buyer</p>
            </div>
          )}
        </section>
      </main>

      {/* REQUEST MODAL */}
      {selectedListing && (
        <div className="buyer-modal-overlay">
          <div className="buyer-request-modal">
            <div className="buyer-modal-header">
              <div>
                <span>NEW MATERIAL REQUEST</span>
                <h2>Request Material</h2>
              </div>

              <button
                type="button"
                onClick={closeRequestForm}
                disabled={submitting}
                className="buyer-modal-close"
              >
                <X size={21} />
              </button>
            </div>

            <div className="buyer-modal-material">
              <Package size={22} />
              <div>
                <strong>
                  {selectedListing.description || selectedListing.category}
                </strong>

                <p>
                  Available: {selectedListing.quantity} {selectedListing.unit}
                </p>

                <p>
                  Price: {getPriceLabel(selectedListing)}
                </p>

                {selectedListing.isPriceNegotiable && (
                  <span className="buyer-negotiable-label">
                    Negotiable
                  </span>
                )}
              </div>
            </div>

            <form onSubmit={handleRequestSubmit}>
              <label htmlFor="requestedQty">Requested Quantity</label>

              <input
                id="requestedQty"
                type="number"
                min="0.01"
                step="0.01"
                max={selectedListing.quantity}
                placeholder="Enter quantity"
                value={requestedQty}
                onChange={(e) => setRequestedQty(e.target.value)}
                required
              />

              {/* LIVE ESTIMATED COST */}
              {estimatedCost !== null && (
                <div className="buyer-estimated-cost">
                  <span>Estimated Material Cost</span>

                  <strong>
                    {isFreeListing(selectedListing)
                      ? "FREE"
                      : `₹${formatCurrency(estimatedCost)}`}
                  </strong>

                  <small>
                    {requestedQty} {selectedListing.unit} × ₹
                    {formatCurrency(selectedListing.pricePerUnit)} per{" "}
                    {selectedListing.unit}
                  </small>

                  {selectedListing.isPriceNegotiable && (
                    <small>
                      Final price may change after negotiation with the supplier.
                    </small>
                  )}

                  <small>
                    This is an estimate, not a confirmed transaction amount.
                  </small>
                </div>
              )}

              {!hasListingPrice(selectedListing) && (
                <div className="buyer-estimated-cost">
                  <span>Estimated Material Cost</span>
                  <strong>Price on discussion</strong>
                  <small>
                    Please discuss the final price with the supplier.
                  </small>
                </div>
              )}

              <label htmlFor="proposedTerms">Proposed Terms</label>

              <textarea
                id="proposedTerms"
                rows="4"
                placeholder="Example: I can collect the material this weekend. Please let me know the suitable pickup time."
                value={proposedTerms}
                onChange={(e) => setProposedTerms(e.target.value)}
                required
              />

              {requestError && (
                <div className="buyer-form-error">{requestError}</div>
              )}

              <div className="buyer-modal-actions">
                <button
                  type="button"
                  className="buyer-cancel-button"
                  onClick={closeRequestForm}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="buyer-submit-button"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Request"}
                  {!submitting && <ArrowRight size={16} />}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPORT MODAL */}
      {reportListing && (
        <div
          className="buyer-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeReportForm();
            }
          }}
        >
          <div className="buyer-request-modal">
            <div className="buyer-modal-header">
              <div>
                <span>REPORT MATERIAL</span>
                <h2>Report Listing</h2>
              </div>

              <button
                type="button"
                onClick={closeReportForm}
                disabled={reportSubmitting}
                className="buyer-modal-close"
              >
                <X size={21} />
              </button>
            </div>

            <div className="buyer-modal-material">
              <Flag size={22} />
              <div>
                <strong>
                  {reportListing.description || reportListing.category}
                </strong>
                <p>Listing ID: #{reportListing.id}</p>
              </div>
            </div>

            <form onSubmit={handleReportSubmit}>
              <label htmlFor="reportReason">
                Why are you reporting this listing?
              </label>

              <select
                id="reportReason"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "12px",
                  marginTop: "8px",
                  marginBottom: "18px",
                  border: "1px solid #d5ddd7",
                  borderRadius: "8px",
                  background: "#fff",
                  fontSize: "14px"
                }}
              >
                <option value="">Select a reason</option>
                <option value="Incorrect or misleading material information">
                  Incorrect or misleading information
                </option>
                <option value="Material is unavailable">
                  Material is unavailable
                </option>
                <option value="Fake or suspicious listing">
                  Fake or suspicious listing
                </option>
                <option value="Incorrect quantity or condition">
                  Incorrect quantity or condition
                </option>
                <option value="Inappropriate listing content">
                  Inappropriate listing content
                </option>
                <option value="Other">Other</option>
              </select>

              {reportError && (
                <div className="buyer-form-error">{reportError}</div>
              )}

              <div className="buyer-modal-actions">
                <button
                  type="button"
                  className="buyer-cancel-button"
                  onClick={closeReportForm}
                  disabled={reportSubmitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="buyer-submit-button"
                  disabled={reportSubmitting || !reportReason}
                >
                  {reportSubmitting ? "Submitting..." : "Submit Report"}
                  {!reportSubmitting && <Flag size={16} />}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPORT SUCCESS MESSAGE */}
      {reportMessage && (
        <div className="buyer-report-toast">
          <strong>
            <CheckCircle2 size={17} />
            Report submitted
          </strong>
          <p>{reportMessage}</p>
          <button onClick={() => setReportMessage("")}>
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}

function MaterialCard({ listing, onRequest, onReport }) {
  const hasPrice =
    listing.pricePerUnit !== null &&
    listing.pricePerUnit !== undefined &&
    listing.pricePerUnit !== "" &&
    Number.isFinite(Number(listing.pricePerUnit));

  const price = Number(listing.pricePerUnit);
  const isFree = hasPrice && price === 0;
  const isNegotiable = listing.isPriceNegotiable === true;

  const formatPrice = (value) =>
    Number(value).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  return (
    <div className="buyer-listing-card">
      <div className="buyer-listing-icon">
        <Package size={27} />
      </div>

      <span className="buyer-category-tag">
        {listing.category}
      </span>

      <h3>{listing.description || listing.category}</h3>

      {/* MATERIAL PRICE */}
      <div className="buyer-material-price">
        <span>Material Price</span>

        {isFree ? (
          <strong className="buyer-free-price">FREE</strong>
        ) : hasPrice ? (
          <strong>
            ₹{formatPrice(price)} / {listing.unit || "unit"}
          </strong>
        ) : (
          <strong>Price on discussion</strong>
        )}

        {isNegotiable && !isFree && (
          <span className="buyer-negotiable-label">
            Negotiable
          </span>
        )}

        {!isNegotiable && !isFree && hasPrice && (
          <span className="buyer-fixed-label">
            Fixed Price
          </span>
        )}
      </div>

      <div className="buyer-listing-details">
        <span>Quantity</span>
        <strong>
          {listing.quantity} {listing.unit}
        </strong>
      </div>

      <div className="buyer-listing-details">
        <span>Condition</span>
        <strong>{listing.condition || "Not specified"}</strong>
      </div>

      <div className="buyer-listing-details">
        <span>Composition</span>
        <strong>{listing.composition || "Not specified"}</strong>
      </div>

      <div className="buyer-listing-details">
        <span>Location</span>
        <strong>
          <MapPin size={14} />
          {listing.location || "Not specified"}
        </strong>
      </div>

      <button
        className="buyer-request-button"
        onClick={onRequest}
      >
        Request Material <ArrowRight size={16} />
      </button>

      <button
        type="button"
        onClick={onReport}
        style={{
          width: "100%",
          marginTop: "9px",
          padding: "10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          border: "1px solid #e2caca",
          borderRadius: "8px",
          background: "#fff",
          color: "#a13c36",
          fontWeight: "600",
          cursor: "pointer"
        }}
      >
        <Flag size={16} />
        Report Listing
      </button>
    </div>
  );
}

export default BuyerDashboard;
