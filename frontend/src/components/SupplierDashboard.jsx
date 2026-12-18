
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
  Clock,
  CalendarDays,
  Bell,
  BellRing,
  Check,
  RefreshCw
} from "lucide-react";

import api from "../api";
import CreateListing from "./CreatingListing";
import "./SupplierDashboard.css";

function SupplierDashboard() {
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [exchanges, setExchanges] = useState([]);

  const [requestsLoading, setRequestsLoading] = useState(true);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [exchangesLoading, setExchangesLoading] = useState(true);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("dashboard");

  // Notification state
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [markingRead, setMarkingRead] = useState({});

  // Schedule exchange form state
  const [scheduleRequestId, setScheduleRequestId] = useState(null);
  const [agreedQty, setAgreedQty] = useState("");
  const [pickupSlot, setPickupSlot] = useState("");
  const [scheduling, setScheduling] = useState(false);

  // Rejection reason popup state
  const [rejectionRequestId, setRejectionRequestId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionSubmitting, setRejectionSubmitting] = useState(false);
  const [rejectionError, setRejectionError] = useState("");

  // Handover confirmation state
  const [handoverProofs, setHandoverProofs] = useState({});
  const [handoverForms, setHandoverForms] = useState({});
  const [handoverSubmitting, setHandoverSubmitting] = useState({});
  const [handoverMessages, setHandoverMessages] = useState({});

  const supplierId = localStorage.getItem("userId");

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setNotificationsLoading(true);
      setNotificationError("");

      const response = await api.get("/notifications");
      const data = Array.isArray(response.data) ? response.data : [];

      setNotifications(data);
      setUnreadCount(data.filter(item => !item.isRead).length);
    } catch (err) {
      console.error("Unable to load notifications:", err);
      setNotificationError(
        "Unable to load notifications. Please try again."
      );
    } finally {
      setNotificationsLoading(false);
    }
  };

  // Mark notification as read
  const handleMarkAsRead = async (notificationId) => {
    try {
      setMarkingRead(previous => ({
        ...previous,
        [notificationId]: true
      }));

      await api.put(`/notifications/${notificationId}/read`);

      setNotifications(previous =>
        previous.map(notification =>
          notification.id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount(previous => Math.max(0, previous - 1));
    } catch (err) {
      console.error("Unable to mark notification as read:", err);
      alert(
        err.response?.data?.message ||
        "Unable to mark notification as read. Please try again."
      );
    } finally {
      setMarkingRead(previous => ({
        ...previous,
        [notificationId]: false
      }));
    }
  };

  const fetchHandoverProofs = async (exchangeId) => {
    try {
      const response = await api.get(
        `/handover-proofs/exchange/${exchangeId}`
      );

      setHandoverProofs(previous => ({
        ...previous,
        [exchangeId]: Array.isArray(response.data) ? response.data : []
      }));
    } catch (err) {
      console.error(
        `Unable to load handover proofs for exchange ${exchangeId}:`,
        err
      );
    }
  };

  const fetchExchanges = async () => {
    try {
      setExchangesLoading(true);

      const response = await api.get("/exchanges");
      const data = Array.isArray(response.data) ? response.data : [];

      setExchanges(data);

      await Promise.all(
        data.map(exchange => fetchHandoverProofs(exchange.id))
      );
    } catch (err) {
      console.error("Unable to load exchanges:", err);
    } finally {
      setExchangesLoading(false);
    }
  };

  const fetchRequests = async () => {
  try {
    setRequestsLoading(true);

    const response = await api.get("/exchange-requests/supplier");

    setIncomingRequests(
      Array.isArray(response.data) ? response.data : []
    );
  } catch (err) {
    console.error("Unable to load incoming requests:", err);
  } finally {
    setRequestsLoading(false);
  }
};

const fetchListings = async () => {
  try {
    setListingsLoading(true);

    const response = await api.get(
      `/listings/supplier/${supplierId}`
    );

    setListings(
      Array.isArray(response.data) ? response.data : []
    );
  } catch (err) {
    console.error("Unable to refresh listings:", err);
  } finally {
    setListingsLoading(false);
  }
};

const updateHandoverForm = (exchangeId, field, value) => {
  setHandoverForms(previous => ({
    ...previous,
    [exchangeId]: {
      ...previous[exchangeId],
      [field]: value
    }
  }));
};


// Load all supplier dashboard data when the component opens
useEffect(() => {
  const loadDashboard = async () => {
    try {
      setLoading(true);

      if (!supplierId) {
        throw new Error("Supplier login session is missing. Please log in again.");
      }

      const results = await Promise.allSettled([
        api.get("/business-profiles/me").then(response => {
          setProfile(response.data);
        }),
        fetchListings(),
        fetchRequests(),
        fetchExchanges(),
        fetchNotifications()
      ]);

      results.forEach((result, index) => {
        if (result.status === "rejected") {
          console.error(`Dashboard loading task ${index + 1} failed:`, result.reason);
        }
      });
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  loadDashboard();
}, []);


  const handleLogout = () => {
    ["token", "userId", "userName", "userRole"].forEach(
      key => localStorage.removeItem(key)
    );
    window.location.reload();
  };

  // Accept or reject an exchange request
  const handleRequestStatus = async (
    requestId,
    status,
    reason = ""
  ) => {
    try {
      const params = { status };

      if (status === "REJECTED") {
        if (!reason.trim()) {
          setRejectionError("Please enter a rejection reason.");
          return;
        }

        if (reason.trim().length < 5) {
          setRejectionError(
            "Rejection reason must contain at least 5 characters."
          );
          return;
        }

        params.rejectionReason = reason.trim();
      }

      setRejectionSubmitting(true);
      setRejectionError("");

      const response = await api.put(
        `/exchange-requests/${requestId}/status`,
        null,
        { params }
      );

      const updatedRequest = response.data;

      setIncomingRequests(previousRequests =>
        previousRequests.map(request =>
          request.id === requestId
            ? updatedRequest
            : request
        )
      );

      setRejectionRequestId(null);
      setRejectionReason("");
      setRejectionError("");

      alert(
        status === "ACCEPTED"
          ? "Request accepted successfully!"
          : "Request rejected successfully!"
      );

      fetchNotifications();

    } catch (err) {
      const message =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Unable to update request. Please try again.";

      if (status === "REJECTED") {
        setRejectionError(message);
      } else {
        alert(message);
      }
    } finally {
      setRejectionSubmitting(false);
    }
  };

  const openScheduleForm = (request) => {
    setScheduleRequestId(request.id);
    setAgreedQty(request.requestedQty?.toString() || "");
    setPickupSlot("");
  };

 const handleScheduleExchange = async (request) => {
  if (!agreedQty || Number(agreedQty) <= 0) {
    alert("Please enter a valid agreed quantity.");
    return;
  }

  if (!pickupSlot) {
    alert("Please select a pickup date and time.");
    return;
  }

  if (Number(agreedQty) > Number(request.requestedQty)) {
    alert("Agreed quantity cannot exceed the requested quantity.");
    return;
  }

  try {
    setScheduling(true);

    await api.post("/exchanges", {
      requestId: request.id,
      agreedQty: Number(agreedQty),
      pickupSlot: pickupSlot
    });

    setScheduleRequestId(null);
    setAgreedQty("");
    setPickupSlot("");

    // Refresh available material quantity
    await fetchListings();

    // Refresh scheduled exchanges
    await fetchExchanges();

    // Refresh notifications
    await fetchNotifications();

    alert(
      "Exchange scheduled successfully! Available material quantity has been updated."
    );

  } catch (err) {
    console.error("Exchange scheduling error:", err);

    alert(
      err.response?.data?.message ||
      err.response?.data ||
      "Unable to schedule exchange. Please try again."
    );

  } finally {
    setScheduling(false);
  }
};

  const handleHandoverSubmit = async (exchange) => {
    const exchangeId = exchange.id;
    const form = handoverForms[exchangeId] || {};
    const quantity = Number(form.confirmedQty);

    if (!form.confirmedQty || !Number.isFinite(quantity) || quantity <= 0) {
      setHandoverMessages(previous => ({
        ...previous,
        [exchangeId]: {
          type: "error",
          text: "Please enter a valid confirmed quantity."
        }
      }));
      return;
    }

    if (quantity > Number(exchange.agreedQty)) {
      setHandoverMessages(previous => ({
        ...previous,
        [exchangeId]: {
          type: "error",
          text: "Confirmed quantity cannot exceed the agreed quantity."
        }
      }));
      return;
    }

    try {
      setHandoverSubmitting(previous => ({
        ...previous,
        [exchangeId]: true
      }));

      setHandoverMessages(previous => ({
        ...previous,
        [exchangeId]: null
      }));

      await api.post("/handover-proofs", {
        exchangeId: Number(exchangeId),
        confirmedQty: quantity,
        proofUrl: (form.proofUrl || "").trim() || null
      });

      setHandoverForms(previous => ({
        ...previous,
        [exchangeId]: {
          confirmedQty: "",
          proofUrl: ""
        }
      }));

      setHandoverMessages(previous => ({
        ...previous,
        [exchangeId]: {
          type: "success",
          text: "Your handover confirmation was submitted successfully."
        }
      }));

      await fetchHandoverProofs(exchangeId);
      await fetchExchanges();
      fetchNotifications();
    } catch (err) {
      const message =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            err.message ||
            "Unable to submit handover confirmation.";

      setHandoverMessages(previous => ({
        ...previous,
        [exchangeId]: {
          type: "error",
          text: message
        }
      }));
    } finally {
      setHandoverSubmitting(previous => ({
        ...previous,
        [exchangeId]: false
      }));
    }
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
    requests: "Incoming Requests",
    exchanges: "My Exchanges",
    create: "Create Listing",
    business: "Business Profile",
    notifications: "Notifications"
  };

  return (
    <div className="supplier-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Leaf size={23} />
          </div>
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
          className={`nav-link ${activePage === "requests" ? "active" : ""}`}
          onClick={() => setActivePage("requests")}
        >
          <Clock size={19} /> Incoming Requests
          {incomingRequests.length > 0 && (
            <span className="request-count">
              {incomingRequests.length}
            </span>
          )}
        </button>

        <button
          className={`nav-link ${activePage === "exchanges" ? "active" : ""}`}
          onClick={() => {
            setActivePage("exchanges");
            fetchExchanges();
          }}
        >
          <CalendarDays size={19} /> My Exchanges
          {exchanges.length > 0 && (
            <span className="request-count">{exchanges.length}</span>
          )}
        </button>

        <button
          className={`nav-link ${activePage === "notifications" ? "active" : ""}`}
          onClick={() => {
            setActivePage("notifications");
            fetchNotifications();
          }}
        >
          <Bell size={19} /> Notifications
          {unreadCount > 0 && (
            <span className="request-count">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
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

          <div className="topbar-actions">
            <button
              className="notification-bell"
              onClick={() => {
                setActivePage("notifications");
                fetchNotifications();
              }}
              title="Notifications"
              aria-label="Open notifications"
            >
              {unreadCount > 0 ? (
                <BellRing size={21} />
              ) : (
                <Bell size={21} />
              )}
              {unreadCount > 0 && (
                <span className="notification-badge">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            <div className="user-chip">
              <div className="user-avatar">
                {(localStorage.getItem("userName") || "S")
                  .charAt(0)
                  .toUpperCase()}
              </div>
              <span>{localStorage.getItem("userName")}</span>
            </div>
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
                <p>
                  Create your first material listing to connect with buyers.
                </p>
              </div>
            ) : (
              <div className="overview-grid">
                {listings.map(listing => (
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

        {activePage === "requests" && (
          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h3>Incoming Exchange Requests</h3>
                <p>Review requests from buyers for your materials.</p>
              </div>

              <span className="coming-label">
                {incomingRequests.length} REQUESTS
              </span>
            </div>

            {requestsLoading ? (
              <p>Loading incoming requests...</p>
            ) : incomingRequests.length === 0 ? (
              <div className="empty-listings">
                <div className="empty-icon">
                  <Package size={30} />
                </div>
                <h3>No incoming requests yet</h3>
                <p>Buyer requests for your materials will appear here.</p>
              </div>
            ) : (
              <div className="overview-grid">
                {incomingRequests.map(request => {
                  const listing = listings.find(
                    item => Number(item.id) === Number(request.listingId)
                  );

                  const existingExchange = exchanges.find(
                    exchange => Number(exchange.requestId) === Number(request.id)
                  );

                  return (
                    <div className="info-card" key={request.id}>
                      <div className="card-icon">
                        <Package size={21} />
                      </div>

                      <p className="card-label">EXCHANGE REQUEST</p>
                      <h3>
                        {listing?.category || `Listing #${request.listingId}`}
                      </h3>

                      <p>
                        <strong>Buyer ID:</strong> {request.buyerId}
                      </p>

                      <p>
                        <strong>Requested quantity:</strong>{" "}
                        {request.requestedQty} {listing?.unit || ""}
                      </p>

                      <p>
                        <strong>Proposed terms:</strong>{" "}
                        {request.proposedTerms || "Not provided"}
                      </p>

                      <p>
                        <strong>Request date:</strong>{" "}
                        {request.createdAt
                          ? new Date(request.createdAt).toLocaleDateString()
                          : "Not available"}
                      </p>

                      <p>
                        <strong>Status:</strong>{" "}
                        <span className={`status-pill ${
                          request.status === "ACCEPTED"
                            ? "verified"
                            : request.status === "REJECTED"
                              ? "rejected"
                              : "pending"
                        }`}>
                          {request.status}
                        </span>
                      </p>

                      {/* Accept and Reject buttons */}
                      {request.status === "PENDING" && (
                        <div className="request-actions">
                          <button
                            className="approve-button"
                            onClick={() =>
                              handleRequestStatus(request.id, "ACCEPTED")
                            }
                            disabled={rejectionSubmitting}
                          >
                            Accept
                          </button>

                          <button
                            className="reject-button"
                            onClick={() => {
                              setRejectionRequestId(request.id);
                              setRejectionReason("");
                              setRejectionError("");
                            }}
                            disabled={rejectionSubmitting}
                          >
                            Reject
                          </button>
                        </div>
                      )}

                      {/* Rejection reason popup */}
                      {rejectionRequestId === request.id && (
                        <div className="rejection-form">
                          <h4>Reject Exchange Request</h4>

                          <p>
                            Please explain why you cannot accept this
                            buyer's request. The buyer will be able to
                            see your reason.
                          </p>

                          <textarea
                            value={rejectionReason}
                            onChange={e => {
                              setRejectionReason(e.target.value);
                              setRejectionError("");
                            }}
                            placeholder="Enter your reason for rejection..."
                            maxLength={1000}
                            rows={4}
                          />

                          <div className="rejection-character-count">
                            {rejectionReason.length}/1000 characters
                          </div>

                          {rejectionError && (
                            <p className="rejection-error">
                              {rejectionError}
                            </p>
                          )}

                          <div className="request-actions">
                            <button
                              className="reject-button"
                              onClick={() =>
                                handleRequestStatus(
                                  request.id,
                                  "REJECTED",
                                  rejectionReason
                                )
                              }
                              disabled={rejectionSubmitting}
                            >
                              {rejectionSubmitting
                                ? "Rejecting..."
                                : "Confirm Rejection"}
                            </button>

                            <button
                              className="approve-button"
                              onClick={() => {
                                setRejectionRequestId(null);
                                setRejectionReason("");
                                setRejectionError("");
                              }}
                              disabled={rejectionSubmitting}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Display saved rejection reason */}
                      {request.status === "REJECTED" && (
                        <div className="rejection-reason-display">
                          <strong>Reason for rejection</strong>
                          <p>
                            {request.rejectionReason ||
                              "No rejection reason available."}
                          </p>
                        </div>
                      )}

                      {request.status === "ACCEPTED" && !existingExchange && (
                        <div className="schedule-section">
                          {scheduleRequestId === request.id ? (
                            <div className="schedule-form">
                              <h4>
                                <CalendarDays size={18} />
                                Schedule Exchange
                              </h4>

                              <label>Agreed Quantity</label>
                              <input
                                type="number"
                                min="0.01"
                                max={request.requestedQty}
                                step="0.01"
                                value={agreedQty}
                                onChange={e => setAgreedQty(e.target.value)}
                                placeholder="Enter agreed quantity"
                              />

                              <label>Pickup Date and Time</label>
                              <input
                                type="datetime-local"
                                min={new Date(
                                  Date.now() -
                                  new Date().getTimezoneOffset() * 60000
                                ).toISOString().slice(0, 16)}
                                value={pickupSlot}
                                onChange={e => setPickupSlot(e.target.value)}
                              />

                              <div className="request-actions">
                                <button
                                  className="approve-button"
                                  onClick={() => handleScheduleExchange(request)}
                                  disabled={scheduling}
                                >
                                  {scheduling
                                    ? "Scheduling..."
                                    : "Confirm Schedule"}
                                </button>

                                <button
                                  className="reject-button"
                                  onClick={() => setScheduleRequestId(null)}
                                  disabled={scheduling}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              className="approve-button schedule-button"
                              onClick={() => openScheduleForm(request)}
                            >
                              <CalendarDays size={17} />
                              Schedule Exchange
                            </button>
                          )}
                        </div>
                      )}

                      {existingExchange && (
                        <div className="scheduled-message">
                          <CheckCircle2 size={18} />
                          <div>
                            <strong>Exchange Scheduled</strong>
                            <p>
                              Quantity: {existingExchange.agreedQty}{" "}
                              {listing?.unit || ""}
                            </p>
                            <p>
                              Pickup:{" "}
                              {existingExchange.pickupSlot
                                ? new Date(existingExchange.pickupSlot).toLocaleString()
                                : "Not available"}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activePage === "exchanges" && (
          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h3>My Scheduled Exchanges</h3>
                <p>Track pickups and confirm completed handovers.</p>
              </div>

              <span className="coming-label">
                {exchanges.length} EXCHANGES
              </span>
            </div>

            {exchangesLoading ? (
              <p>Loading your exchanges...</p>
            ) : exchanges.length === 0 ? (
              <div className="empty-listings">
                <div className="empty-icon">
                  <CalendarDays size={30} />
                </div>
                <h3>No exchanges scheduled yet</h3>
                <p>Exchanges scheduled with buyers will appear here.</p>
              </div>
            ) : (
              <div className="overview-grid">
                {exchanges.map(exchange => {
                  const request = incomingRequests.find(
                    item => Number(item.id) === Number(exchange.requestId)
                  );

                  const listing = listings.find(
                    item => Number(item.id) === Number(request?.listingId)
                  );

                  const proofs = handoverProofs[exchange.id] || [];

                  const supplierProof = proofs.find(
                    proof => proof.confirmedRole === "SUPPLIER"
                  );

                  const buyerProof = proofs.find(
                    proof => proof.confirmedRole === "BUYER"
                  );

                  const alreadyConfirmed = proofs.some(
                    proof =>
                      Number(proof.confirmedBy) === Number(supplierId)
                  );

                  const isCompleted = exchange.status === "COMPLETED";

                  return (
                    <div className="info-card" key={exchange.id}>
                      <div className="card-icon">
                        <Package size={21} />
                      </div>

                      <p className="card-label">SCHEDULED EXCHANGE</p>
                      <h3>
                        {listing?.category ||
                          `Listing #${request?.listingId || "N/A"}`}
                      </h3>

                      <p>
                        <strong>Exchange ID:</strong> {exchange.id}
                      </p>

                      <p>
                        <strong>Buyer ID:</strong>{" "}
                        {request?.buyerId || "Not available"}
                      </p>

                      <p>
                        <strong>Agreed quantity:</strong>{" "}
                        {exchange.agreedQty} {listing?.unit || ""}
                      </p>

                      <p>
                        <strong>Material:</strong>{" "}
                        {listing?.description || "Not available"}
                      </p>

                      <p>
                        <strong>Pickup location:</strong>{" "}
                        {listing?.location || "Not available"}
                      </p>

                      <p>
                        <strong>Pickup date:</strong>{" "}
                        {exchange.pickupSlot
                          ? new Date(exchange.pickupSlot).toLocaleString()
                          : "Not available"}
                      </p>

                      <p>
                        <strong>Exchange status:</strong>{" "}
                        <span className={`status-pill ${
                          isCompleted ? "verified" : "pending"
                        }`}>
                          {exchange.status}
                        </span>
                      </p>

                      <div
                        style={{
                          marginTop: "18px",
                          padding: "16px",
                          borderRadius: "12px",
                          background: "#f0f7f2",
                          border: "1px solid #dcebe0"
                        }}
                      >
                        <h4 style={{ margin: "0 0 12px", color: "#24543a" }}>
                          Handover Confirmation
                        </h4>

                        <p style={{ margin: "7px 0" }}>
                          <strong>Buyer:</strong>{" "}
                          {buyerProof ? (
                            <span style={{ color: "#237344" }}>
                              <CheckCircle2 size={15} style={{ verticalAlign: "middle" }} /> Confirmed
                              {" "}({buyerProof.confirmedQty} {listing?.unit || ""})
                            </span>
                          ) : (
                            <span style={{ color: "#9a7020" }}>Waiting for buyer</span>
                          )}
                        </p>

                        <p style={{ margin: "7px 0" }}>
                          <strong>Supplier:</strong>{" "}
                          {supplierProof ? (
                            <span style={{ color: "#237344" }}>
                              <CheckCircle2 size={15} style={{ verticalAlign: "middle" }} /> Confirmed
                              {" "}({supplierProof.confirmedQty} {listing?.unit || ""})
                            </span>
                          ) : (
                            <span style={{ color: "#9a7020" }}>Not confirmed yet</span>
                          )}
                        </p>

                        {isCompleted ? (
                          <p style={{ color: "#237344", fontWeight: "600", marginBottom: 0 }}>
                            <CheckCircle2 size={17} style={{ verticalAlign: "middle" }} /> Both parties confirmed. Exchange completed!
                          </p>
                        ) : alreadyConfirmed ? (
                          <p style={{ color: "#237344", fontWeight: "600", marginBottom: 0 }}>
                            You have confirmed this handover.
                          </p>
                        ) : (
                          <div style={{ marginTop: "14px" }}>
                            <label
                              style={{
                                display: "block",
                                fontWeight: "600",
                                marginBottom: "6px"
                              }}
                            >
                              Actual quantity handed over
                            </label>

                            <input
                              type="number"
                              min="0.01"
                              max={exchange.agreedQty}
                              step="0.01"
                              value={handoverForms[exchange.id]?.confirmedQty || ""}
                              onChange={e =>
                                updateHandoverForm(
                                  exchange.id,
                                  "confirmedQty",
                                  e.target.value
                                )
                              }
                              placeholder="Enter actual quantity"
                              style={{
                                width: "100%",
                                padding: "11px",
                                border: "1px solid #cbd9ce",
                                borderRadius: "8px",
                                marginBottom: "10px",
                                boxSizing: "border-box"
                              }}
                            />

                            <label
                              style={{
                                display: "block",
                                fontWeight: "600",
                                marginBottom: "6px"
                              }}
                            >
                              Proof URL (optional)
                            </label>

                            <input
                              type="url"
                              value={handoverForms[exchange.id]?.proofUrl || ""}
                              onChange={e =>
                                updateHandoverForm(
                                  exchange.id,
                                  "proofUrl",
                                  e.target.value
                                )
                              }
                              placeholder="Enter photo or proof URL"
                              style={{
                                width: "100%",
                                padding: "11px",
                                border: "1px solid #cbd9ce",
                                borderRadius: "8px",
                                marginBottom: "12px",
                                boxSizing: "border-box"
                              }}
                            />

                            <button
                              className="approve-button"
                              onClick={() => handleHandoverSubmit(exchange)}
                              disabled={!!handoverSubmitting[exchange.id]}
                              style={{ width: "100%" }}
                            >
                              {handoverSubmitting[exchange.id]
                                ? "Submitting..."
                                : "Confirm Handover"}
                            </button>
                          </div>
                        )}

                        {handoverMessages[exchange.id] && (
                          <p
                            style={{
                              marginTop: "12px",
                              marginBottom: 0,
                              color:
                                handoverMessages[exchange.id].type === "success"
                                  ? "#237344"
                                  : "#b42318",
                              fontWeight: "600"
                            }}
                          >
                            {handoverMessages[exchange.id].text}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activePage === "notifications" && (
          <section className="dashboard-section">
            <div className="section-heading notification-heading">
              <div>
                <h3>Your Notifications</h3>
                <p>
                  Stay updated about requests, exchanges, and account activity.
                </p>
              </div>

              <button
                className="notification-refresh"
                onClick={fetchNotifications}
                disabled={notificationsLoading}
              >
                <RefreshCw
                  size={16}
                  className={notificationsLoading ? "refresh-spinning" : ""}
                />
                Refresh
              </button>
            </div>

            <div className="notification-summary">
              <div>
                <span className="notification-summary-label">TOTAL</span>
                <strong>{notifications.length}</strong>
              </div>

              <div>
                <span className="notification-summary-label">UNREAD</span>
                <strong>{unreadCount}</strong>
              </div>

              <div>
                <span className="notification-summary-label">READ</span>
                <strong>{notifications.length - unreadCount}</strong>
              </div>
            </div>

            {notificationsLoading ? (
              <div className="notification-empty">
                <RefreshCw size={28} className="refresh-spinning" />
                <p>Loading notifications...</p>
              </div>
            ) : notificationError ? (
              <div className="notification-empty notification-error">
                <Bell size={30} />
                <p>{notificationError}</p>
                <button
                  className="approve-button"
                  onClick={fetchNotifications}
                >
                  Try Again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="notification-empty">
                <div className="notification-empty-icon">
                  <Bell size={32} />
                </div>
                <h3>No notifications yet</h3>
                <p>
                  Notifications about your exchange requests and activities
                  will appear here.
                </p>
              </div>
            ) : (
              <div className="notification-list">
                {notifications.map(notification => (
                  <div
                    className={`notification-card ${
                      notification.isRead ? "read" : "unread"
                    }`}
                    key={notification.id}
                  >
                    <div className="notification-card-icon">
                      {notification.isRead ? (
                        <Bell size={20} />
                      ) : (
                        <BellRing size={20} />
                      )}
                    </div>

                    <div className="notification-card-content">
                      <div className="notification-card-top">
                        <span className="notification-type">
                          {(notification.type || "GENERAL")
                            .replaceAll("_", " ")}
                        </span>

                        {!notification.isRead && (
                          <span className="unread-label">NEW</span>
                        )}
                      </div>

                      <p className="notification-message">
                        {notification.message}
                      </p>

                      <span className="notification-date">
                        {notification.createdAt
                          ? new Date(notification.createdAt).toLocaleString()
                          : "Date not available"}
                      </span>
                    </div>

                    {!notification.isRead && (
                      <button
                        className="mark-read-button"
                        onClick={() => handleMarkAsRead(notification.id)}
                        disabled={!!markingRead[notification.id]}
                        title="Mark as read"
                      >
                        <Check size={17} />
                        {markingRead[notification.id]
                          ? "Saving..."
                          : "Mark as read"}
                      </button>
                    )}

                    {notification.isRead && (
                      <span className="already-read">
                        <Check size={16} />
                        Read
                      </span>
                    )}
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
