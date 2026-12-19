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
  ShieldCheck,
  RefreshCw,
  IndianRupee,
  Handshake,
  Search
} from "lucide-react";
import SupplierUpcomingExchanges from "./SupplierUpcomingExchanges";
import api from "../api";
import SupplierRecentActivity from "./SupplierRecentActivity";
import CreateListing from "./CreatingListing";
import SupplierAttention from "./SupplierAttention";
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

  // My Listings search and filter
  const [listingSearch, setListingSearch] = useState("");
  const [listingFilter, setListingFilter] = useState("ALL");

  // Incoming Requests search and filter
  const [requestSearch, setRequestSearch] = useState("");
  const [requestFilter, setRequestFilter] = useState("ALL");

  // My Exchanges filter
  const [exchangeFilter, setExchangeFilter] = useState("ALL");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [markingRead, setMarkingRead] = useState({});

  // Exchange scheduling
  const [scheduleRequestId, setScheduleRequestId] = useState(null);
  const [agreedQty, setAgreedQty] = useState("");
  const [pickupSlot, setPickupSlot] = useState("");
  const [scheduling, setScheduling] = useState(false);

  // Rejection form
  const [rejectionRequestId, setRejectionRequestId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionSubmitting, setRejectionSubmitting] = useState(false);
  const [rejectionError, setRejectionError] = useState("");

  // Price and quantity counter-offer form
  const [counterRequestId, setCounterRequestId] = useState(null);
  const [counterOfferQty, setCounterOfferQty] = useState("");
  const [counterOfferPrice, setCounterOfferPrice] = useState("");
  const [counterOfferTerms, setCounterOfferTerms] = useState("");
  const [counterSubmitting, setCounterSubmitting] = useState(false);
  const [counterError, setCounterError] = useState("");
// Handover
const [handoverProofs, setHandoverProofs] = useState({});
const [handoverForms, setHandoverForms] = useState({});
const [handoverSubmitting, setHandoverSubmitting] = useState({});
const [handoverMessages, setHandoverMessages] = useState({});
const [handoverFiles, setHandoverFiles] = useState({});
const [handoverPreviews, setHandoverPreviews] = useState({});
// Buyer reschedule and cancellation responses
const [exchangeActionLoading, setExchangeActionLoading] = useState({});
const [exchangeActionMessages, setExchangeActionMessages] = useState({});
  const supplierId = localStorage.getItem("userId");
  const supplierName = localStorage.getItem("userName") || "Supplier";

  const formatPrice = (price) => {
    if (price === null || price === undefined || price === "") {
      return "Not available";
    }

    return `₹${Number(price).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  const isNegotiable = (listing) =>
    Boolean(listing?.isPriceNegotiable);

 
const fetchNotifications = async (silent = false) => {
  try {
    if (!silent) setNotificationsLoading(true);

    setNotificationError("");

    const response = await api.get("/notifications");

    const data = Array.isArray(response.data)
      ? response.data
      : [];

    // Newest notifications first
    data.sort((a, b) =>
      new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );

    setNotifications(data);
    setUnreadCount(data.filter(item => !item.isRead).length);

  } catch (err) {
    console.error("Unable to load notifications:", err);

    if (!silent) {
      setNotificationError(
        "Unable to load notifications. Please try again."
      );
    }
  } finally {
    if (!silent) setNotificationsLoading(false);
  }
};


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
      alert(
        err.response?.data?.message ||
        "Unable to mark notification as read."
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
        [exchangeId]: Array.isArray(response.data)
          ? response.data
          : []
      }));
    } catch (err) {
      console.error("Unable to load handover proofs:", err);
    }
  };

  
const fetchExchanges = async (silent = false) => {
  try {
    if (!silent) setExchangesLoading(true);

    const response = await api.get("/exchanges");

    const data = Array.isArray(response.data)
      ? response.data
      : [];

    // Active exchanges first, then completed, then cancelled.
    const statusPriority = {
      SCHEDULED: 1,
      IN_PROGRESS: 2,
      COMPLETED: 3,
      CANCELLED: 4
    };

    data.sort((a, b) => {
      const priorityA = statusPriority[
        String(a.status || "").toUpperCase()
      ] || 5;

      const priorityB = statusPriority[
        String(b.status || "").toUpperCase()
      ] || 5;

      // First sort by status priority.
      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }

      // Active exchanges: earliest pickup first.
      if (priorityA <= 2) {
        return new Date(a.pickupSlot || 0) -
               new Date(b.pickupSlot || 0);
      }

      // Completed/cancelled: newest first.
      return new Date(b.updatedAt || b.createdAt || 0) -
             new Date(a.updatedAt || a.createdAt || 0);
    });

    setExchanges(data);

    await Promise.all(
      data.map(exchange => fetchHandoverProofs(exchange.id))
    );

  } catch (err) {
    console.error("Unable to load exchanges:", err);
  } finally {
    if (!silent) setExchangesLoading(false);
  }
};


const fetchRequests = async (silent = false) => {
  try {
    if (!silent) setRequestsLoading(true);

    const response = await api.get("/exchange-requests/supplier");

    const data = Array.isArray(response.data)
      ? response.data
      : [];

    // Newest requests first
    data.sort((a, b) =>
      new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );

    setIncomingRequests(data);

  } catch (err) {
    console.error("Unable to load incoming requests:", err);
  } finally {
    if (!silent) setRequestsLoading(false);
  }
};


  const fetchListings = async (silent = false) => {
    try {
      if (!silent) setListingsLoading(true);

      const response = await api.get(
        `/listings/supplier/${supplierId}`
      );

      setListings(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("Unable to refresh listings:", err);
    } finally {
      if (!silent) setListingsLoading(false);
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

  // Initial loading
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);

        if (!supplierId) {
          throw new Error(
            "Supplier login session is missing. Please log in again."
          );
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
            console.error(
              `Dashboard loading task ${index + 1} failed:`,
              result.reason
            );
          }
        });
      } catch (err) {
        setError(err.message || "Unable to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  // Background refresh
  useEffect(() => {
    if (!supplierId) return;

    const refreshDashboard = async () => {
      if (document.visibilityState !== "visible") return;

      await Promise.allSettled([
        fetchListings(true),
        fetchRequests(true),
        fetchExchanges(true),
        fetchNotifications(true),
        api.get("/business-profiles/me")
          .then(response => setProfile(response.data))
      ]);
    };

    const intervalId = window.setInterval(
      refreshDashboard,
      15000
    );

    return () => window.clearInterval(intervalId);
  }, [supplierId]);

  const handleLogout = () => {
    ["token", "userId", "userName", "userRole"].forEach(
      key => localStorage.removeItem(key)
    );

    window.location.reload();
  };

  // Accept or reject request
  const handleRequestStatus = async (
    requestId,
    status,
    reason = ""
  ) => {
    try {
      const params = { status };

      if (status === "REJECTED") {
        if (!reason.trim() || reason.trim().length < 5) {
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

      setIncomingRequests(previous =>
        previous.map(request =>
          request.id === requestId ? response.data : request
        )
      );

      setRejectionRequestId(null);
      setRejectionReason("");
      setRejectionError("");

      alert(
        status === "ACCEPTED"
          ? "Request accepted! The buyer's offer has been accepted."
          : "Request rejected successfully."
      );

      await Promise.all([
        fetchRequests(true),
        fetchNotifications(true)
      ]);
    } catch (err) {
      const message =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Unable to update request.";

      if (status === "REJECTED") {
        setRejectionError(message);
      } else {
        alert(message);
      }
    } finally {
      setRejectionSubmitting(false);
    }
  };

  // Open counter-offer form
  const openCounterOfferForm = (request) => {
    setCounterRequestId(request.id);
    setCounterOfferQty("");
    setCounterOfferPrice("");
    setCounterOfferTerms("");
    setCounterError("");
  };

  // Submit supplier counter-offer
  const handleCounterOffer = async (request) => {
    const quantity = counterOfferQty.trim();
    const price = counterOfferPrice.trim();

    if (!quantity && !price) {
      setCounterError(
        "Enter a counter-offer quantity, price, or both."
      );
      return;
    }

    if (quantity && Number(quantity) <= 0) {
      setCounterError("Enter a valid positive quantity.");
      return;
    }

    if (
      quantity &&
      Number(quantity) > Number(request.requestedQty) &&
      Number(quantity) >
        Number(
          listings.find(
            item => Number(item.id) === Number(request.listingId)
          )?.quantity || 0
        )
    ) {
      setCounterError("Counter-offer quantity exceeds available quantity.");
      return;
    }

    if (price && Number(price) <= 0) {
      setCounterError("Enter a valid positive price.");
      return;
    }

    const listing = listings.find(
      item => Number(item.id) === Number(request.listingId)
    );

    if (price && !isNegotiable(listing)) {
      setCounterError(
        "Price counter-offers are not allowed for fixed-price listings."
      );
      return;
    }

    if (!counterOfferTerms.trim()) {
      setCounterError("Please explain your counter-offer terms.");
      return;
    }

    try {
      setCounterSubmitting(true);
      setCounterError("");

      const payload = {
        counterOfferQty: quantity ? Number(quantity) : null,
        counterOfferPrice: price ? Number(price) : null,
        counterOfferTerms: counterOfferTerms.trim()
      };

      const response = await api.post(
        `/exchange-requests/${request.id}/counter-offer`,
        payload
      );

      setIncomingRequests(previous =>
        previous.map(item =>
          item.id === request.id ? response.data : item
        )
      );

      setCounterRequestId(null);
      setCounterOfferQty("");
      setCounterOfferPrice("");
      setCounterOfferTerms("");

      alert("Counter-offer sent to the buyer successfully!");

      await Promise.all([
        fetchRequests(true),
        fetchNotifications(true)
      ]);
    } catch (err) {
      const message =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Unable to submit counter-offer.";

      setCounterError(message);
    } finally {
      setCounterSubmitting(false);
    }
  };

  const openScheduleForm = (request) => {
    setScheduleRequestId(request.id);

    const quantity =
      request.status === "COUNTER_ACCEPTED"
        ? request.counterOfferQty
        : request.requestedQty;

    setAgreedQty(quantity?.toString() || "");
    setPickupSlot("");
  };

  // Schedule exchange
  const handleScheduleExchange = async (request) => {
    const quantity = Number(agreedQty);

    if (!agreedQty || !Number.isFinite(quantity) || quantity <= 0) {
      alert("Please enter a valid agreed quantity.");
      return;
    }

    if (!pickupSlot) {
      alert("Please select a pickup date and time.");
      return;
    }

    const maximumQuantity =
      request.status === "COUNTER_ACCEPTED"
        ? Number(request.counterOfferQty)
        : Number(request.requestedQty);

    if (quantity > maximumQuantity) {
      alert("Agreed quantity cannot exceed the accepted quantity.");
      return;
    }

    try {
      setScheduling(true);

      await api.post("/exchanges", {
        requestId: request.id,
        agreedQty: quantity,
        pickupSlot
      });

      setScheduleRequestId(null);
      setAgreedQty("");
      setPickupSlot("");

      await Promise.all([
        fetchListings(true),
        fetchExchanges(true),
        fetchRequests(true),
        fetchNotifications(true)
      ]);

      alert("Exchange scheduled successfully!");
    } catch (err) {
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
  const selectedFile = handoverFiles[exchangeId];
  const quantity = Number(form.confirmedQty);

  if (
    !form.confirmedQty ||
    !Number.isFinite(quantity) ||
    quantity <= 0
  ) {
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

    let proofUrl = null;

    // Upload selected image first
    if (selectedFile) {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const uploadResponse = await api.post(
        "/handover-proofs/upload",
        formData
      );

      proofUrl = uploadResponse.data.proofUrl;
    }

    // Submit handover confirmation
    await api.post("/handover-proofs", {
      exchangeId: Number(exchangeId),
      confirmedQty: quantity,
      proofUrl
    });

    setHandoverForms(previous => ({
      ...previous,
      [exchangeId]: {
        confirmedQty: ""
      }
    }));

    setHandoverFiles(previous => ({
      ...previous,
      [exchangeId]: null
    }));

    setHandoverPreviews(previous => ({
      ...previous,
      [exchangeId]: ""
    }));

    setHandoverMessages(previous => ({
      ...previous,
      [exchangeId]: {
        type: "success",
        text: "Handover confirmation and photo submitted successfully."
      }
    }));

    await Promise.all([
      fetchHandoverProofs(exchangeId),
      fetchExchanges(true),
      fetchNotifications(true)
    ]);

  } catch (err) {
    const message =
      typeof err.response?.data === "string"
        ? err.response.data
        : err.response?.data?.message ||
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
// Approve or reject buyer reschedule and cancellation requests
const handleExchangeAction = async (exchangeId, actionType, decision) => {
  const actionKey = `${exchangeId}-${actionType}`;

  const actionName =
    actionType === "reschedule" ? "reschedule" : "cancellation";

  const endpoint =
    actionType === "reschedule"
      ? `/exchanges/${exchangeId}/reschedule-response`
      : `/exchanges/${exchangeId}/cancellation-response`;

  try {
    setExchangeActionLoading(previous => ({
      ...previous,
      [actionKey]: true
    }));

    setExchangeActionMessages(previous => ({
      ...previous,
      [actionKey]: null
    }));

    await api.put(endpoint, null, {
      params: { decision }
    });

    setExchangeActionMessages(previous => ({
      ...previous,
      [actionKey]: {
        type: "success",
        text:
          decision === "APPROVED"
            ? `Buyer ${actionName} request approved successfully.`
            : `Buyer ${actionName} request rejected successfully.`
      }
    }));

    await Promise.all([
      fetchExchanges(true),
      fetchNotifications(true),
      ...(actionType === "cancellation" && decision === "APPROVED"
        ? [fetchListings(true)]
        : [])
    ]);

  } catch (err) {
    const message =
      typeof err.response?.data === "string"
        ? err.response.data
        : err.response?.data?.message ||
          `Unable to process the ${actionName} request.`;

    setExchangeActionMessages(previous => ({
      ...previous,
      [actionKey]: {
        type: "error",
        text: message
      }
    }));

  } finally {
    setExchangeActionLoading(previous => ({
      ...previous,
      [actionKey]: false
    }));
  }
};


  const handleListingCreated = async () => {
    await fetchListings(true);
    setActivePage("listings");
  };

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="dashboard-loading">{error}</div>;
  }

  const verified = profile?.verificationStatus === "VERIFIED";
  const verificationStatus = profile?.verificationStatus || "UNKNOWN";

  const verificationClass =
    verificationStatus === "VERIFIED"
      ? "verified"
      : verificationStatus === "REJECTED"
        ? "rejected"
        : "pending";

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
          onClick={() => {
            setActivePage("listings");
            fetchListings(true);
          }}
        >
          <Package size={19} /> My Listings
          {listings.length > 0 && (
            <span className="request-count">{listings.length}</span>
          )}
        </button>

        <button
          className={`nav-link ${activePage === "requests" ? "active" : ""}`}
          onClick={() => {
            setActivePage("requests");
            fetchRequests(true);
          }}
        >
          <Clock size={19} /> Incoming Requests
          {incomingRequests.filter(
  request => request.status === "PENDING"
).length > 0 && (
  <span className="request-count">
    {incomingRequests.filter(
      request => request.status === "PENDING"
    ).length}
  </span>
)}
        </button>

        <button
          className={`nav-link ${activePage === "exchanges" ? "active" : ""}`}
          onClick={() => {
            setActivePage("exchanges");
            fetchExchanges(true);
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
              {unreadCount > 0
                ? <BellRing size={21} />
                : <Bell size={21} />}

              {unreadCount > 0 && (
                <span className="notification-badge">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            <div className="user-chip">
              <div className="user-avatar">
                {supplierName.charAt(0).toUpperCase()}
              </div>
              <span>{supplierName}</span>
            </div>
          </div>
        </header>

        {activePage === "dashboard" && (
          <>
            {/* IMPROVED WELCOME BANNER */}
            <section className="welcome-banner">
              <div className="welcome-content">
                <p className="welcome-eyebrow">
                  SUPPLIER WORKSPACE · WELCOME BACK 👋
                </p>

                <h1>
                  Welcome back, {supplierName}!
                </h1>

                <div style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                  margin: "10px 0"
                }}>
                  <span style={{
                    fontSize: "15px",
                    fontWeight: "700",
                    color: "#e0f2e5"
                  }}>
                    {profile?.organizationName || "Your Business"}
                  </span>

                  <span style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "6px 11px",
                    borderRadius: "20px",
                    fontSize: "11px",
                    fontWeight: "700",
                    letterSpacing: "0.3px",
                    background:
                      verificationClass === "verified"
                        ? "#d9f6e2"
                        : verificationClass === "rejected"
                          ? "#fee2e2"
                          : "#fff0cf",
                    color:
                      verificationClass === "verified"
                        ? "#176b3b"
                        : verificationClass === "rejected"
                          ? "#b42318"
                          : "#895d13"
                  }}>
                    {verified ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <Clock size={14} />
                    )}
                    {verificationStatus.replaceAll("_", " ")}
                  </span>
                </div>

                <p className="welcome-description">
                  Manage your recyclable materials, respond to buyer
                  requests and track your exchanges — all in one place.
                </p>

                <button
                  type="button"
                  onClick={() => setActivePage("create")}
                  disabled={!verified}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "9px",
                    marginTop: "15px",
                    padding: "12px 20px",
                    border: "none",
                    borderRadius: "9px",
                    background: verified ? "#e1f4e6" : "#d5ded7",
                    color: verified ? "#185a35" : "#66736a",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: verified ? "pointer" : "not-allowed",
                    opacity: verified ? 1 : 0.8
                  }}
                >
                  <PlusCircle size={18} />
                  Add New Listing
                </button>

                {!verified && (
                  <p style={{
                    marginTop: "10px",
                    marginBottom: 0,
                    fontSize: "12px",
                    color: "#f7e8c5"
                  }}>
                    Complete business verification to publish new listings.
                  </p>
                )}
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

              <div className="dashboard-stats-grid">

                {/* TOTAL LISTINGS */}
                <div className="dashboard-stat-card">
                  <div className="dashboard-stat-icon">
                    <Package size={22} />
                  </div>
                  <p className="dashboard-stat-label">TOTAL LISTINGS</p>
                  <h3>{listings.length.toString().padStart(2, "0")}</h3>
                  <p className="dashboard-stat-description">Published materials</p>
                </div>

                {/* PENDING REQUESTS */}
                <div className="dashboard-stat-card">
                  <div className="dashboard-stat-icon">
                    <Clock size={22} />
                  </div>
                  <p className="dashboard-stat-label">PENDING REQUESTS</p>
                  <h3>
                    {incomingRequests.filter(
                      request => request.status === "PENDING"
                    ).length.toString().padStart(2, "0")}
                  </h3>
                  <p className="dashboard-stat-description">Waiting for response</p>
                </div>

                {/* ACTIVE EXCHANGES */}
                <div className="dashboard-stat-card">
                  <div className="dashboard-stat-icon">
                    <Handshake size={22} />
                  </div>
                  <p className="dashboard-stat-label">ACTIVE EXCHANGES</p>
                  <h3>
                    {exchanges.filter(
                      exchange => exchange.status !== "COMPLETED"
                    ).length.toString().padStart(2, "0")}
                  </h3>
                  <p className="dashboard-stat-description">Currently in progress</p>
                </div>

                {/* VERIFIED EXCHANGES */}
                <div className="dashboard-stat-card">
                  <div className="dashboard-stat-icon">
                    <CheckCircle2 size={22} />
                  </div>
                  <p className="dashboard-stat-label">VERIFIED EXCHANGES</p>
                  <h3>
                    {exchanges.filter(
                      exchange => exchange.status === "COMPLETED"
                    ).length.toString().padStart(2, "0")}
                  </h3>
                  <p className="dashboard-stat-description">Successfully completed</p>
                </div>

              </div>
            </section>
      <SupplierAttention
  requests={incomingRequests}
  exchanges={exchanges}
  handoverProofs={handoverProofs}
  onNavigate={setActivePage}
/>

<SupplierUpcomingExchanges
  exchanges={exchanges}
  requests={incomingRequests}
  listings={listings}
/>
<SupplierRecentActivity
  notifications={notifications}
/>
          </>
        )}

        
{activePage === "listings" && (
  <section className="dashboard-section supplier-page">
    <div className="supplier-page-heading">
      <div>
        <span className="supplier-page-eyebrow">INVENTORY MANAGEMENT</span>
        <h2>My Material Listings</h2>
        <p>Manage your recyclable materials and keep your inventory up to date.</p>
      </div>
      <button
        className="supplier-primary-button"
        onClick={() => setActivePage("create")}
        disabled={!verified}
      >
        <PlusCircle size={17} /> Create Listing
      </button>
    </div>

    {(() => {
      const getListingStatus = (listing) => {
        const status = String(listing.status || "").toUpperCase();
        if (["AVAILABLE", "ACTIVE", "PUBLISHED"].includes(status)) return "AVAILABLE";
        if (status === "PENDING") return "PENDING";
        return "INACTIVE";
      };

      const availableCount = listings.filter(item => getListingStatus(item) === "AVAILABLE").length;
      const pendingCount = listings.filter(item => getListingStatus(item) === "PENDING").length;
      const inactiveCount = listings.filter(item => getListingStatus(item) === "INACTIVE").length;

      const filteredListings = listings.filter(listing => {
        const search = listingSearch.toLowerCase();
        const matchesSearch =
          String(listing.category || "").toLowerCase().includes(search) ||
          String(listing.description || "").toLowerCase().includes(search) ||
          String(listing.location || "").toLowerCase().includes(search) ||
          String(listing.composition || "").toLowerCase().includes(search);

        const matchesStatus =
          listingFilter === "ALL" ||
          getListingStatus(listing) === listingFilter;

        return matchesSearch && matchesStatus;
      });

      return (
        <>
          <div className="supplier-summary-grid">
            <div className="supplier-summary-card">
              <div className="supplier-summary-icon"><Package size={21} /></div>
              <span>Total Listings</span>
              <strong>{listings.length}</strong>
              <small>All your materials</small>
            </div>
            <div className="supplier-summary-card">
              <div className="supplier-summary-icon available"><CheckCircle2 size={21} /></div>
              <span>Available</span>
              <strong>{availableCount}</strong>
              <small>Visible to buyers</small>
            </div>
            <div className="supplier-summary-card">
              <div className="supplier-summary-icon pending"><Clock size={21} /></div>
              <span>Pending</span>
              <strong>{pendingCount}</strong>
              <small>Awaiting approval</small>
            </div>
            <div className="supplier-summary-card">
              <div className="supplier-summary-icon inactive"><Package size={21} /></div>
              <span>Other Status</span>
              <strong>{inactiveCount}</strong>
              <small>Unavailable listings</small>
            </div>
          </div>

          <div className="supplier-filter-panel">
            <div className="supplier-search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search by material, description or location..."
                value={listingSearch}
                onChange={e => setListingSearch(e.target.value)}
              />
            </div>
            <select
              value={listingFilter}
              onChange={e => setListingFilter(e.target.value)}
              aria-label="Filter listings by status"
            >
              <option value="ALL">All Listings</option>
              <option value="AVAILABLE">Available</option>
              <option value="PENDING">Pending</option>
              <option value="INACTIVE">Other Status</option>
            </select>
          </div>

          {listingsLoading ? (
            <div className="supplier-empty-state">
              <RefreshCw className="refresh-spinning" size={25} />
              <p>Loading your listings...</p>
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="supplier-empty-state">
              <div className="supplier-empty-icon"><Package size={30} /></div>
              <h3>{listings.length === 0 ? "No materials listed yet" : "No matching listings"}</h3>
              <p>
                {listings.length === 0
                  ? "Create your first material listing to connect with buyers."
                  : "Try changing your search or status filter."}
              </p>
              {listings.length === 0 && (
                <button
                  className="supplier-primary-button"
                  onClick={() => setActivePage("create")}
                  disabled={!verified}
                >
                  <PlusCircle size={17} /> Create Your First Listing
                </button>
              )}
            </div>
          ) : (
            <div className="supplier-material-grid">
             {filteredListings.map(listing => {
  const status = getListingStatus(listing);
  const price = Number(listing.pricePerUnit || 0);

  return (
    <article className="supplier-material-card" key={listing.id}>
      <div className="supplier-material-card-top">
        <div className="supplier-material-icon">
          <Package size={23} />
        </div>

        <span className={`supplier-status-tag ${status.toLowerCase()}`}>
          {String(listing.status || "UNKNOWN").replaceAll("_", " ")}
        </span>
      </div>

      <SupplierListingImages listingId={listing.id} />

      <span className="supplier-card-eyebrow">MATERIAL CATEGORY</span>
      <h3>{listing.category || "Uncategorized material"}</h3>

      <p className="supplier-material-description">
        {listing.description || "No description provided."}
      </p>

      <div className="supplier-material-details">
        <div>
          <span>Quantity available</span>
          <strong>{listing.quantity ?? "—"} {listing.unit || ""}</strong>
        </div>

        <div>
          <span>Price per unit</span>
          <strong>
            {listing.pricePerUnit === null ||
            listing.pricePerUnit === undefined ||
            listing.pricePerUnit === ""
              ? "Not available"
              : Number(listing.pricePerUnit) === 0
                ? "Free"
                : formatPrice(listing.pricePerUnit)}
          </strong>
        </div>

        <div>
          <span>Price type</span>
          <strong>{isNegotiable(listing) ? "Negotiable" : "Fixed"}</strong>
        </div>

        <div>
          <span>Condition</span>
          <strong>
            {listing.conditionGrade || listing.condition || "Not specified"}
          </strong>
        </div>
      </div>

      {listing.composition && (
        <p className="supplier-material-extra">
          <strong>Composition:</strong> {listing.composition}
        </p>
      )}

      {listing.dimensions && (
        <p className="supplier-material-extra">
          <strong>Dimensions:</strong> {listing.dimensions}
        </p>
      )}

      <div className="supplier-material-location">
        <MapPin size={16} />
        <span>{listing.location || "Location not provided"}</span>
      </div>

      <div className="supplier-material-footer">
        <span>Listing ID: #{listing.id}</span>
        <span>
          {isNegotiable(listing) ? "Open to offers" : "Fixed pricing"}
        </span>
      </div>
    </article>
  );
})}

                   </div>
          )}
        </>
      );
    })()}
  </section>
)} 
{activePage === "requests" && (
  <section className="dashboard-section supplier-page">
    <div className="supplier-page-heading">
      <div>
        <span className="supplier-page-eyebrow">BUYER COMMUNICATION</span>
        <h2>Incoming Requests</h2>
        <p>Review buyer requests, negotiate terms and arrange exchanges.</p>
      </div>
      <button
        className="supplier-secondary-button"
        onClick={() => fetchRequests()}
        disabled={requestsLoading}
      >
        <RefreshCw size={16} className={requestsLoading ? "refresh-spinning" : ""} />
        Refresh
      </button>
    </div>

    <div className="supplier-summary-grid">
      {[
        { label: "Total Requests", status: "ALL", count: incomingRequests.length },
        { label: "Pending", status: "PENDING", count: incomingRequests.filter(r => r.status === "PENDING").length },
        { label: "Accepted", status: "ACCEPTED", count: incomingRequests.filter(r => ["ACCEPTED", "COUNTER_ACCEPTED"].includes(r.status)).length },
        { label: "Rejected", status: "REJECTED", count: incomingRequests.filter(r => r.status === "REJECTED").length }
      ].map(item => (
        <button
          type="button"
          key={item.status}
          className={`supplier-summary-card supplier-summary-filter ${requestFilter === item.status ? "selected" : ""}`}
          onClick={() => setRequestFilter(item.status)}
        >
          <div className="supplier-summary-icon"><Handshake size={21} /></div>
          <span>{item.label}</span>
          <strong>{item.count}</strong>
          <small>Click to filter</small>
        </button>
      ))}
    </div>

    <div className="supplier-filter-panel">
      <div className="supplier-search-box">
        <span>⌕</span>
        <input
          type="text"
          placeholder="Search by material or buyer ID..."
          value={requestSearch}
          onChange={e => setRequestSearch(e.target.value)}
        />
      </div>
      <select
        value={requestFilter}
        onChange={e => setRequestFilter(e.target.value)}
        aria-label="Filter requests"
      >
        <option value="ALL">All Requests</option>
        <option value="PENDING">Pending</option>
        <option value="ACCEPTED">Accepted</option>
        <option value="COUNTERED">Countered</option>
        <option value="REJECTED">Rejected</option>
      </select>
    </div>

    {requestsLoading ? (
      <div className="supplier-empty-state">
        <RefreshCw className="refresh-spinning" size={25} />
        <p>Loading incoming requests...</p>
      </div>
    ) : incomingRequests.length === 0 ? (
      <div className="supplier-empty-state">
        <div className="supplier-empty-icon"><Handshake size={30} /></div>
        <h3>No incoming requests yet</h3>
        <p>Buyer requests for your materials will appear here.</p>
      </div>
    ) : (
      <div className="supplier-request-list">
        {incomingRequests
          .filter(request => {
            const listing = listings.find(item => Number(item.id) === Number(request.listingId));
            const search = requestSearch.toLowerCase();
            const matchesSearch =
              String(listing?.category || "").toLowerCase().includes(search) ||
              String(listing?.description || "").toLowerCase().includes(search) ||
              String(request.buyerId || "").toLowerCase().includes(search);
            const matchesStatus =
              requestFilter === "ALL" ||
              (requestFilter === "ACCEPTED"
                ? ["ACCEPTED", "COUNTER_ACCEPTED"].includes(request.status)
                : request.status === requestFilter);
            return matchesSearch && matchesStatus;
          })
          .map(request => {
            const listing = listings.find(item => Number(item.id) === Number(request.listingId));
            const existingExchange = exchanges.find(exchange => Number(exchange.requestId) === Number(request.id));
            const negotiable = isNegotiable(listing);
            const accepted = ["ACCEPTED", "COUNTER_ACCEPTED"].includes(request.status);
            const statusClass =
              accepted ? "available" :
              request.status === "REJECTED" ? "rejected" :
              request.status === "COUNTERED" ? "countered" : "pending";

            return (
              <article className="supplier-request-card" key={request.id}>
                <div className="supplier-request-header">
                  <div className="supplier-request-material">
                    <div className="supplier-material-icon"><Package size={22} /></div>
                    <div>
                      <span className="supplier-card-eyebrow">REQUEST #{request.id}</span>
                      <h3>{listing?.category || `Listing #${request.listingId}`}</h3>
                      <p>Buyer ID: {request.buyerId}</p>
                    </div>
                  </div>
                  <span className={`supplier-status-tag ${statusClass}`}>
                    {String(request.status || "UNKNOWN").replaceAll("_", " ")}
                  </span>
                </div>

                <div className="supplier-request-info-grid">
                  <div>
                    <span>Requested quantity</span>
                    <strong>{request.requestedQty} {listing?.unit || ""}</strong>
                  </div>
                  <div>
                    <span>Listing price</span>
                    <strong>{formatPrice(listing?.pricePerUnit)} / {listing?.unit || "unit"}</strong>
                  </div>
                  <div>
                    <span>Pricing method</span>
                    <strong>{negotiable ? "Negotiable" : "Fixed price"}</strong>
                  </div>
                  <div>
                    <span>Request date</span>
                    <strong>{request.createdAt ? new Date(request.createdAt).toLocaleDateString() : "Not available"}</strong>
                  </div>
                </div>

                <div className="supplier-offer-panel">
                  <h4><IndianRupee size={17} /> Price Negotiation</h4>
                  {negotiable ? (
                    <>
                      <p><span>Buyer's offer</span><strong>{formatPrice(request.buyerOfferPrice)} / unit</strong></p>
                      {request.counterOfferPrice != null && (
                        <p><span>Your counter-offer</span><strong>{formatPrice(request.counterOfferPrice)} / unit</strong></p>
                      )}
                      {request.agreedPricePerUnit != null && (
                        <p><span>Agreed price</span><strong>{formatPrice(request.agreedPricePerUnit)} / unit</strong></p>
                      )}
                    </>
                  ) : (
                    <p><span>Fixed listing price</span><strong>{formatPrice(listing?.pricePerUnit)} / unit</strong></p>
                  )}
                </div>

                <div className="supplier-request-terms">
                  <p><strong>Buyer's terms:</strong> {request.proposedTerms || "Not provided"}</p>
                  {request.counterOfferTerms && (
                    <p><strong>Your counter-offer terms:</strong> {request.counterOfferTerms}</p>
                  )}
                </div>

                {request.status === "PENDING" && (
                  <div className="supplier-request-actions">
                    <button
                      className="supplier-action-accept"
                      onClick={() => handleRequestStatus(request.id, "ACCEPTED")}
                      disabled={rejectionSubmitting || counterSubmitting}
                    >
                      <CheckCircle2 size={16} /> Accept Offer
                    </button>
                    <button
                      className="supplier-action-counter"
                      onClick={() => openCounterOfferForm(request)}
                      disabled={rejectionSubmitting || counterSubmitting}
                    >
                      <Handshake size={16} /> Counter-offer
                    </button>
                    <button
                      className="supplier-action-reject"
                      onClick={() => {
                        setRejectionRequestId(request.id);
                        setRejectionReason("");
                        setRejectionError("");
                      }}
                      disabled={rejectionSubmitting || counterSubmitting}
                    >
                      Reject
                    </button>
                  </div>
                )}

                {counterRequestId === request.id && (
                  <div className="supplier-form-panel">
                    <h4>Make a Counter-offer</h4>
                    <p>Adjust the requested quantity, price, or both.</p>
                    <label>Counter-offer Quantity (optional)</label>
                    <input
                      type="number"
                      min="0.01"
                      max={listing?.quantity}
                      step="0.01"
                      value={counterOfferQty}
                      onChange={e => {
                        setCounterOfferQty(e.target.value);
                        setCounterError("");
                      }}
                      placeholder={`Requested: ${request.requestedQty}`}
                    />
                    {negotiable && (
                      <>
                        <label>Counter-offer Price per Unit (optional)</label>
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={counterOfferPrice}
                          onChange={e => {
                            setCounterOfferPrice(e.target.value);
                            setCounterError("");
                          }}
                          placeholder="Enter your proposed price"
                        />
                      </>
                    )}
                    <label>Counter-offer Terms</label>
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={counterOfferTerms}
                      onChange={e => {
                        setCounterOfferTerms(e.target.value);
                        setCounterError("");
                      }}
                      placeholder="Explain your counter-offer..."
                    />
                    {counterError && <p className="supplier-form-error">{counterError}</p>}
                    <div className="supplier-request-actions">
                      <button
                        className="supplier-action-accept"
                        onClick={() => handleCounterOffer(request)}
                        disabled={counterSubmitting}
                      >
                        {counterSubmitting ? "Sending..." : "Send Counter-offer"}
                      </button>
                      <button
                        className="supplier-action-cancel"
                        onClick={() => setCounterRequestId(null)}
                        disabled={counterSubmitting}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {rejectionRequestId === request.id && (
                  <div className="supplier-form-panel rejection">
                    <h4>Reject Exchange Request</h4>
                    <p>Please explain why you cannot accept this request.</p>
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
                    {rejectionError && <p className="supplier-form-error">{rejectionError}</p>}
                    <div className="supplier-request-actions">
                      <button
                        className="supplier-action-reject"
                        onClick={() => handleRequestStatus(request.id, "REJECTED", rejectionReason)}
                        disabled={rejectionSubmitting}
                      >
                        {rejectionSubmitting ? "Rejecting..." : "Confirm Rejection"}
                      </button>
                      <button
                        className="supplier-action-cancel"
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

                {request.status === "REJECTED" && (
                  <div className="supplier-rejection-note">
                    <strong>Reason for rejection</strong>
                    <p>{request.rejectionReason || "No rejection reason available."}</p>
                  </div>
                )}

                {request.status === "COUNTERED" && (
                  <div className="supplier-waiting-note">
                    <Clock size={18} />
                    <div>
                      <strong>Waiting for buyer response</strong>
                      <p>Your counter-offer has been sent. The buyer must accept it before scheduling.</p>
                    </div>
                  </div>
                )}

                {accepted && !existingExchange && (
                  <div className="supplier-schedule-area">
                    {scheduleRequestId === request.id ? (
                      <div className="supplier-form-panel">
                        <h4><CalendarDays size={18} /> Schedule Exchange</h4>
                        <p><strong>Final agreed price:</strong> {formatPrice(request.agreedPricePerUnit)} per unit</p>
                        <label>Agreed Quantity</label>
                        <input
                          type="number"
                          min="0.01"
                          max={request.status === "COUNTER_ACCEPTED" ? request.counterOfferQty : request.requestedQty}
                          step="0.01"
                          value={agreedQty}
                          onChange={e => setAgreedQty(e.target.value)}
                          placeholder="Enter agreed quantity"
                        />
                        <label>Pickup Date and Time</label>
                        <input
                          type="datetime-local"
                          min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                          value={pickupSlot}
                          onChange={e => setPickupSlot(e.target.value)}
                        />
                        <div className="supplier-request-actions">
                          <button
                            className="supplier-action-accept"
                            onClick={() => handleScheduleExchange(request)}
                            disabled={scheduling}
                          >
                            {scheduling ? "Scheduling..." : "Confirm Schedule"}
                          </button>
                          <button
                            className="supplier-action-cancel"
                            onClick={() => setScheduleRequestId(null)}
                            disabled={scheduling}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        className="supplier-schedule-button"
                        onClick={() => openScheduleForm(request)}
                      >
                        <CalendarDays size={17} /> Schedule Exchange
                      </button>
                    )}
                  </div>
                )}

                {existingExchange && (
                  <div className="supplier-scheduled-note">
                    <CheckCircle2 size={20} />
                    <div>
                      <strong>Exchange Scheduled</strong>
                      <p>Quantity: {existingExchange.agreedQty} {listing?.unit || ""}</p>
                      <p>Agreed price: {formatPrice(existingExchange.agreedPricePerUnit)} / {listing?.unit || "unit"}</p>
                      <p>Pickup: {existingExchange.pickupSlot ? new Date(existingExchange.pickupSlot).toLocaleString() : "Not available"}</p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
      </div>
    )}
  </section>
)}

{activePage === "exchanges" && (
  <section className="dashboard-section supplier-page">
    <div className="supplier-page-heading">
      <div>
        <span className="supplier-page-eyebrow">EXCHANGE MANAGEMENT</span>
        <h2>My Exchanges</h2>
        <p>Track scheduled pickups and confirm material handovers.</p>
      </div>
      <button
        className="supplier-secondary-button"
        onClick={() => fetchExchanges()}
        disabled={exchangesLoading}
      >
        <RefreshCw size={16} className={exchangesLoading ? "refresh-spinning" : ""} />
        Refresh
      </button>
    </div>

    {(() => {
      const completedCount = exchanges.filter(e => e.status === "COMPLETED").length;
      const activeCount = exchanges.filter(e => e.status !== "COMPLETED").length;
      const awaitingCount = exchanges.filter(e => {
        const proofs = handoverProofs[e.id] || [];
        return e.status !== "COMPLETED" &&
          !proofs.some(p => Number(p.confirmedBy) === Number(supplierId));
      }).length;

      const filteredExchanges = exchanges.filter(exchange => {
        if (exchangeFilter === "ALL") return true;
        if (exchangeFilter === "ACTIVE") return exchange.status !== "COMPLETED";
        if (exchangeFilter === "COMPLETED") return exchange.status === "COMPLETED";
        if (exchangeFilter === "AWAITING") {
          const proofs = handoverProofs[exchange.id] || [];
          return exchange.status !== "COMPLETED" &&
            !proofs.some(p => Number(p.confirmedBy) === Number(supplierId));
        }
        return true;
      });

      return (
        <>
          <div className="supplier-summary-grid">
            <button
              className={`supplier-summary-card supplier-summary-filter ${exchangeFilter === "ACTIVE" ? "selected" : ""}`}
              onClick={() => setExchangeFilter("ACTIVE")}
            >
              <div className="supplier-summary-icon"><Handshake size={21} /></div>
              <span>Active Exchanges</span>
              <strong>{activeCount}</strong>
              <small>Currently in progress</small>
            </button>
            <button
              className={`supplier-summary-card supplier-summary-filter ${exchangeFilter === "AWAITING" ? "selected" : ""}`}
              onClick={() => setExchangeFilter("AWAITING")}
            >
              <div className="supplier-summary-icon pending"><Clock size={21} /></div>
              <span>Awaiting Confirmation</span>
              <strong>{awaitingCount}</strong>
              <small>Supplier action needed</small>
            </button>
            <button
              className={`supplier-summary-card supplier-summary-filter ${exchangeFilter === "COMPLETED" ? "selected" : ""}`}
              onClick={() => setExchangeFilter("COMPLETED")}
            >
              <div className="supplier-summary-icon available"><CheckCircle2 size={21} /></div>
              <span>Completed</span>
              <strong>{completedCount}</strong>
              <small>Both parties confirmed</small>
            </button>
            <button
              className={`supplier-summary-card supplier-summary-filter ${exchangeFilter === "ALL" ? "selected" : ""}`}
              onClick={() => setExchangeFilter("ALL")}
            >
              <div className="supplier-summary-icon"><CalendarDays size={21} /></div>
              <span>All Exchanges</span>
              <strong>{exchanges.length}</strong>
              <small>View complete history</small>
            </button>
          </div>

          <div className="supplier-filter-panel">
            <div>
              <strong className="supplier-result-count">
                {filteredExchanges.length} exchanges found
              </strong>
              <p>Choose a summary card above to filter exchanges.</p>
            </div>
            <select
              value={exchangeFilter}
              onChange={e => setExchangeFilter(e.target.value)}
              aria-label="Filter exchanges"
            >
              <option value="ALL">All Exchanges</option>
              <option value="ACTIVE">Active</option>
              <option value="AWAITING">Awaiting My Confirmation</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          {exchangesLoading ? (
            <div className="supplier-empty-state">
              <RefreshCw className="refresh-spinning" size={25} />
              <p>Loading your exchanges...</p>
            </div>
          ) : exchanges.length === 0 ? (
            <div className="supplier-empty-state">
              <div className="supplier-empty-icon"><CalendarDays size={30} /></div>
              <h3>No exchanges scheduled yet</h3>
              <p>Once you accept a buyer request and schedule a pickup, it will appear here.</p>
              <button
                className="supplier-primary-button"
                onClick={() => setActivePage("requests")}
              >
                View Incoming Requests
              </button>
            </div>
          ) : filteredExchanges.length === 0 ? (
            <div className="supplier-empty-state">
              <div className="supplier-empty-icon"><Search size={28} /></div>
              <h3>No exchanges in this category</h3>
              <p>Choose another filter to see your exchanges.</p>
              <button
                className="supplier-secondary-button"
                onClick={() => setExchangeFilter("ALL")}
              >
                Show All Exchanges
              </button>
            </div>
          ) : (
            <div className="supplier-exchange-list">
              {filteredExchanges.map(exchange => {
                const request = incomingRequests.find(
                  item => Number(item.id) === Number(exchange.requestId)
                );
                const listing = listings.find(
                  item => Number(item.id) === Number(request?.listingId)
                );
                const proofs = handoverProofs[exchange.id] || [];
                const supplierProof = proofs.find(p => p.confirmedRole === "SUPPLIER");
                const buyerProof = proofs.find(p => p.confirmedRole === "BUYER");
                const alreadyConfirmed = proofs.some(
                  p => Number(p.confirmedBy) === Number(supplierId)
                );
                const isCompleted = exchange.status === "COMPLETED";

                return (
                  <article className="supplier-exchange-card" key={exchange.id}>
                    <div className="supplier-exchange-header">
                      <div className="supplier-request-material">
                        <div className="supplier-material-icon"><Handshake size={23} /></div>
                        <div>
                          <span className="supplier-card-eyebrow">EXCHANGE #{exchange.id}</span>
                          <h3>{listing?.category || `Listing #${request?.listingId || "N/A"}`}</h3>
                          <p>Buyer ID: {request?.buyerId || "Not available"}</p>
                        </div>
                      </div>
                      <span className={`supplier-status-tag ${isCompleted ? "available" : "pending"}`}>
                        {String(exchange.status || "SCHEDULED").replaceAll("_", " ")}
                      </span>
                    </div>

                    <div className="supplier-exchange-details">
                      <div>
                        <span>Agreed quantity</span>
                        <strong>{exchange.agreedQty} {listing?.unit || ""}</strong>
                      </div>
                      <div>
                        <span>Agreed price per unit</span>
                        <strong>{formatPrice(exchange.agreedPricePerUnit)}</strong>
                      </div>
                      <div>
                        <span>Pickup date and time</span>
                        <strong>{exchange.pickupSlot ? new Date(exchange.pickupSlot).toLocaleString() : "Not available"}</strong>
                      </div>
                      <div>
                        <span>Pickup location</span>
                        <strong>{listing?.location || "Not available"}</strong>
                      </div>
                    </div>

                    <div className="supplier-exchange-description">
                      <strong>Material details</strong>
                      <p>{listing?.description || "No material description available."}</p>
                    </div>
                    {/* BUYER RESCHEDULE REQUEST */}
{exchange.rescheduleStatus && (
  <div style={{
    margin: "16px 0",
    padding: "16px",
    border: "1px solid #dce8df",
    borderRadius: "12px",
    background: "#f8fbf8"
  }}>
    <h4 style={{ marginTop: 0 }}>
      <CalendarDays size={17} style={{ verticalAlign: "middle" }} />
      {" "}Pickup Reschedule Request
    </h4>

    <p>
      <strong>Requested pickup:</strong>{" "}
      {exchange.rescheduleRequestedSlot
        ? new Date(exchange.rescheduleRequestedSlot).toLocaleString()
        : "Not provided"}
    </p>

    <p>
      <strong>Buyer's reason:</strong>{" "}
      {exchange.rescheduleReason || "No reason provided"}
    </p>

    <p>
      <strong>Status:</strong>{" "}
      {String(exchange.rescheduleStatus).replaceAll("_", " ")}
    </p>

    {exchange.rescheduleStatus === "PENDING" && (
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "10px",
        marginTop: "12px"
      }}>
        <button
          type="button"
          className="supplier-action-accept"
          onClick={() =>
            handleExchangeAction(
              exchange.id,
              "reschedule",
              "APPROVED"
            )
          }
          disabled={!!exchangeActionLoading[`${exchange.id}-reschedule`]}
        >
          <CheckCircle2 size={16} />
          {exchangeActionLoading[`${exchange.id}-reschedule`]
            ? "Processing..."
            : "Approve New Time"}
        </button>

        <button
          type="button"
          className="supplier-action-reject"
          onClick={() =>
            handleExchangeAction(
              exchange.id,
              "reschedule",
              "REJECTED"
            )
          }
          disabled={!!exchangeActionLoading[`${exchange.id}-reschedule`]}
        >
          Reject New Time
        </button>
      </div>
    )}

    {exchangeActionMessages[`${exchange.id}-reschedule`] && (
      <p style={{
        color:
          exchangeActionMessages[`${exchange.id}-reschedule`].type === "error"
            ? "#b42318"
            : "#176b3b",
        marginBottom: 0
      }}>
        {exchangeActionMessages[`${exchange.id}-reschedule`].text}
      </p>
    )}
  </div>
)}

{/* BUYER CANCELLATION REQUEST */}
{exchange.cancellationStatus && (
  <div style={{
    margin: "16px 0",
    padding: "16px",
    border: "1px solid #f0d8d8",
    borderRadius: "12px",
    background: "#fffafa"
  }}>
    <h4 style={{ marginTop: 0 }}>
      Buyer Cancellation Request
    </h4>

    <p>
      <strong>Buyer's reason:</strong>{" "}
      {exchange.cancellationReason || "No reason provided"}
    </p>

    <p>
      <strong>Status:</strong>{" "}
      {String(exchange.cancellationStatus).replaceAll("_", " ")}
    </p>

    {exchange.cancellationStatus === "PENDING" && (
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "10px",
        marginTop: "12px"
      }}>
        <button
          type="button"
          className="supplier-action-accept"
          onClick={() => {
            if (
              window.confirm(
                "Approve cancellation? The reserved material quantity will be returned to your listing."
              )
            ) {
              handleExchangeAction(
                exchange.id,
                "cancellation",
                "APPROVED"
              );
            }
          }}
          disabled={!!exchangeActionLoading[`${exchange.id}-cancellation`]}
        >
          <CheckCircle2 size={16} />
          {exchangeActionLoading[`${exchange.id}-cancellation`]
            ? "Processing..."
            : "Approve Cancellation"}
        </button>

        <button
          type="button"
          className="supplier-action-reject"
          onClick={() =>
            handleExchangeAction(
              exchange.id,
              "cancellation",
              "REJECTED"
            )
          }
          disabled={!!exchangeActionLoading[`${exchange.id}-cancellation`]}
        >
          Reject Cancellation
        </button>
      </div>
    )}

    {exchangeActionMessages[`${exchange.id}-cancellation`] && (
      <p style={{
        color:
          exchangeActionMessages[`${exchange.id}-cancellation`].type === "error"
            ? "#b42318"
            : "#176b3b",
        marginBottom: 0
      }}>
        {exchangeActionMessages[`${exchange.id}-cancellation`].text}
      </p>
    )}
  </div>
)}

                    <div className="supplier-handover-panel">
                      <div className="supplier-handover-heading">
                        <div>
                          <span className="supplier-page-eyebrow">EXCHANGE COMPLETION</span>
                          <h4>Handover Confirmation</h4>
                        </div>
                        {isCompleted && <span className="supplier-status-tag available">Completed</span>}
                      </div>

                      <div className="supplier-handover-progress">
                        <div className={`supplier-progress-step ${supplierProof ? "done" : ""}`}>
                          <div>{supplierProof ? <Check size={15} /> : "1"}</div>
                          <span>Supplier</span>
                          <small>{supplierProof ? "Confirmed" : "Pending"}</small>
                        </div>
                        <div className={`supplier-progress-line ${supplierProof && buyerProof ? "done" : ""}`} />
                        <div className={`supplier-progress-step ${buyerProof ? "done" : ""}`}>
                          <div>{buyerProof ? <Check size={15} /> : "2"}</div>
                          <span>Buyer</span>
                          <small>{buyerProof ? "Confirmed" : "Pending"}</small>
                        </div>
                        <div className={`supplier-progress-line ${isCompleted ? "done" : ""}`} />
                        <div className={`supplier-progress-step ${isCompleted ? "done" : ""}`}>
                          <div>{isCompleted ? <Check size={15} /> : "3"}</div>
                          <span>Complete</span>
                          <small>{isCompleted ? "Finished" : "In progress"}</small>
                        </div>
                      </div>

                      <div className="supplier-confirmation-status">
                        <div>
                          <span className="supplier-confirmation-dot" />
                          <p>
                            <strong>Supplier:</strong>{" "}
                            {supplierProof
                              ? `Confirmed (${supplierProof.confirmedQty} ${listing?.unit || ""})`
                              : "Not confirmed yet"}
                          </p>
                        </div>
                        <div>
                          <span className="supplier-confirmation-dot" />
                          <p>
                            <strong>Buyer:</strong>{" "}
                            {buyerProof
                              ? `Confirmed (${buyerProof.confirmedQty} ${listing?.unit || ""})`
                              : "Waiting for buyer"}
                          </p>
                        </div>
                      </div>

<div className="supplier-handover-photos">
  {supplierProof?.proofUrl && (
    <div className="supplier-saved-proof">
      <h5>Supplier's Handover Photo</h5>
      <a
        href={supplierProof.proofUrl}
        target="_blank"
        rel="noreferrer"
      >
        <img
          src={supplierProof.proofUrl}
          alt="Supplier handover proof"
        />
      </a>
    </div>
  )}

  {buyerProof?.proofUrl && (
    <div className="supplier-saved-proof">
      <h5>Buyer's Handover Photo</h5>
      <a
        href={buyerProof.proofUrl}
        target="_blank"
        rel="noreferrer"
      >
        <img
          src={buyerProof.proofUrl}
          alt="Buyer handover proof"
        />
      </a>
    </div>
  )}
</div>


{/* HANDOVER CONFIRMATION PHOTOS */}
{(supplierProof?.proofUrl || buyerProof?.proofUrl) && (
  <div className="supplier-handover-photos">
    <h4>Handover Evidence Photos</h4>

    <div className="supplier-handover-photo-grid">
      {supplierProof?.proofUrl && (
        <div className="supplier-handover-photo-card">
          <strong>Supplier's Photo</strong>
          <a
            href={supplierProof.proofUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src={supplierProof.proofUrl}
              alt="Supplier handover evidence"
            />
          </a>
          <span>
            Confirmed quantity: {supplierProof.confirmedQty}{" "}
            {listing?.unit || ""}
          </span>
        </div>
      )}

      {buyerProof?.proofUrl && (
        <div className="supplier-handover-photo-card">
          <strong>Buyer's Photo</strong>
          <a
            href={buyerProof.proofUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src={buyerProof.proofUrl}
              alt="Buyer handover evidence"
            />
          </a>
          <span>
            Confirmed quantity: {buyerProof.confirmedQty}{" "}
            {listing?.unit || ""}
          </span>
        </div>
      )}
    </div>
  </div>
)}

                      {isCompleted ? (
                        <div className="supplier-completion-message">
                          <CheckCircle2 size={19} />
                          Both parties have confirmed. This exchange is completed!
                        </div>
                      ) : alreadyConfirmed ? (
                        <div className="supplier-waiting-note">
                          <Clock size={19} />
                          <div>
                            <strong>Your confirmation has been submitted.</strong>
                            <p>Waiting for the other party to confirm the handover.</p>
                          </div>
                        </div>
                      ) : (
                        <div className="supplier-handover-form">
                          <h4>Confirm Material Handover</h4>
                          <p>Enter the actual quantity you handed over to the buyer.</p>

                          <label>Actual quantity handed over</label>
                          <input
                            type="number"
                            min="0.01"
                            max={exchange.agreedQty}
                            step="0.01"
                            value={handoverForms[exchange.id]?.confirmedQty || ""}
                            onChange={e => updateHandoverForm(exchange.id, "confirmedQty", e.target.value)}
                            placeholder={`Maximum: ${exchange.agreedQty} ${listing?.unit || ""}`}
                          />

<label>Handover Photo (optional)</label>

<input
  type="file"
  accept="image/jpeg,image/png,image/webp"
  onChange={e => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setHandoverMessages(previous => ({
        ...previous,
        [exchange.id]: {
          type: "error",
          text: "Image size must not exceed 5 MB."
        }
      }));
      e.target.value = "";
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setHandoverMessages(previous => ({
        ...previous,
        [exchange.id]: {
          type: "error",
          text: "Only JPG, PNG and WEBP images are allowed."
        }
      }));
      e.target.value = "";
      return;
    }

    setHandoverFiles(previous => ({
      ...previous,
      [exchange.id]: file
    }));

    setHandoverPreviews(previous => ({
      ...previous,
      [exchange.id]: URL.createObjectURL(file)
    }));

    setHandoverMessages(previous => ({
      ...previous,
      [exchange.id]: null
    }));
  }}
/>

{handoverFiles[exchange.id] && (
  <div style={{
    marginTop: "12px",
    padding: "12px",
    border: "1px solid #dce8df",
    borderRadius: "10px",
    background: "#f8fbf8"
  }}>
    <img
      src={handoverPreviews[exchange.id]}
      alt="Handover proof preview"
      style={{
        width: "100%",
        maxWidth: "220px",
        height: "150px",
        objectFit: "cover",
        borderRadius: "8px",
        display: "block",
        marginBottom: "8px"
      }}
    />

    <p style={{ fontSize: "13px", margin: "5px 0" }}>
      {handoverFiles[exchange.id].name}
    </p>

    <button
      type="button"
      className="supplier-action-cancel"
      onClick={() => {
        URL.revokeObjectURL(handoverPreviews[exchange.id]);

        setHandoverFiles(previous => ({
          ...previous,
          [exchange.id]: null
        }));

        setHandoverPreviews(previous => ({
          ...previous,
          [exchange.id]: ""
        }));
      }}
    >
      Remove Photo
    </button>
  </div>
)}

<p style={{ fontSize: "12px", color: "#718078" }}>
  JPG, PNG or WEBP · Maximum 5 MB
</p>


                          <button
                            className="confirm-handover-button"
                            onClick={() => handleHandoverSubmit(exchange)}
                            disabled={!!handoverSubmitting[exchange.id]}
                          >
                            <CheckCircle2 size={18} />
                            {handoverSubmitting[exchange.id] ? "Submitting..." : "Confirm Handover"}
                          </button>
                        </div>
                      )}

                      {handoverMessages[exchange.id] && (
                        <p className={`supplier-handover-message ${handoverMessages[exchange.id].type}`}>
                          {handoverMessages[exchange.id].text}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      );
    })()}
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
                onClick={() => fetchNotifications()}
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
                  onClick={() => fetchNotifications()}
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
                      {notification.isRead
                        ? <Bell size={20} />
                        : <BellRing size={20} />}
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

                    {!notification.isRead ? (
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
                    ) : (
                      <span className="already-read">
                        <Check size={16} /> Read
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        
{activePage === "business" && (
  <section className="dashboard-section business-profile-page">

    <div className="section-heading">
      <div>
        <h3>Business Profile</h3>
        <p>Manage your organization information and track verification progress.</p>
      </div>
    </div>

    {/* BUSINESS HEADER */}
    <div className="business-profile-header">
      <div className="business-profile-avatar">
        <Building2 size={32} />
      </div>

      <div className="business-profile-heading">
        <h2>{profile?.organizationName || "Business Name Not Provided"}</h2>
        <p>{profile?.businessType || "Business type not provided"}</p>
        <span className={`status-pill ${verificationClass}`}>
          {verificationStatus}
        </span>
      </div>
    </div>

    {/* BUSINESS DETAILS */}
    <div className="business-profile-details">

      <div className="business-detail-card">
        <div className="business-detail-icon">
          <Building2 size={22} />
        </div>
        <div>
          <p>ORGANIZATION NAME</p>
          <h3>{profile?.organizationName || "Not provided"}</h3>
        </div>
      </div>

      <div className="business-detail-card">
        <div className="business-detail-icon">
          <Package size={22} />
        </div>
        <div>
          <p>BUSINESS TYPE</p>
          <h3>{profile?.businessType || "Not provided"}</h3>
        </div>
      </div>

      <div className="business-detail-card">
        <div className="business-detail-icon">
          <MapPin size={22} />
        </div>
        <div>
          <p>SERVICE AREA</p>
          <h3>{profile?.serviceArea || "Not provided"}</h3>
        </div>
      </div>

    </div>

    {/* VERIFICATION */}
    <div className="business-verification-card">
      <div className="business-verification-heading">
        <div className="business-detail-icon">
          {verified
            ? <CheckCircle2 size={24} />
            : <Clock size={24} />}
        </div>

        <div>
          <h3>Business Verification</h3>
          <p>Verification status of your organization on ReLoop Market.</p>
        </div>
      </div>

      <div className="business-verification-status">
        <span className={`status-pill ${verificationClass}`}>
          {verificationStatus}
        </span>

        <p>
          {verified
            ? "Your business has been successfully verified."
            : verificationStatus === "REJECTED"
              ? "Your business verification was rejected. Please review the notes below."
              : "Your business is awaiting verification by the network verifier."}
        </p>
      </div>

      {profile?.verificationNotes && (
        <div className="business-verification-notes">
          <h4>Verification Notes</h4>
          <p>{profile.verificationNotes}</p>
        </div>
      )}
    </div>

    {/* PROFILE INFORMATION */}
    <div className="business-profile-footer">
      <ShieldCheck size={20} />
      <p>
        Keep your business information accurate to build trust
        with buyers and other members of ReLoop Market.
      </p>
    </div>

  </section>
)}


        {activePage === "create" && (
          <CreateListing
            onBack={() => setActivePage("listings")}
            onCreated={handleListingCreated}
          />
        )}

        <footer className="dashboard-footer">
          ReLoop Market · Turning waste into opportunity.
        </footer>
      </main>
    </div>
  );
}
function SupplierListingImages({ listingId }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    let mounted = true;

    const fetchImages = async () => {
      try {
        const response = await api.get(
          `/listing-images/listing/${listingId}`
        );

        if (mounted) {
          setImages(
            Array.isArray(response.data) ? response.data : []
          );
          setCurrentImage(0);
        }
      } catch (error) {
        console.error("Unable to load listing images:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchImages();

    return () => {
      mounted = false;
    };
  }, [listingId]);

  return (
    <div style={{
      width: "100%",
      height: "190px",
      margin: "12px 0 16px",
      borderRadius: "12px",
      overflow: "hidden",
      background: "#f0f4f0",
      position: "relative",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }}>
      {loading ? (
        <span>Loading images...</span>
      ) : images.length > 0 ? (
        <>
          <img
            src={images[currentImage]?.fileUrl}
            alt="Uploaded material"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover"
            }}
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setCurrentImage(previous =>
                    previous === 0 ? images.length - 1 : previous - 1
                  )
                }
                style={{
                  position: "absolute",
                  left: "8px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: "none",
                  borderRadius: "50%",
                  padding: "8px 12px",
                  background: "#ffffffdd",
                  cursor: "pointer"
                }}
              >
                ‹
              </button>

              <button
                type="button"
                onClick={() =>
                  setCurrentImage(previous =>
                    (previous + 1) % images.length
                  )
                }
                style={{
                  position: "absolute",
                  right: "8px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: "none",
                  borderRadius: "50%",
                  padding: "8px 12px",
                  background: "#ffffffdd",
                  cursor: "pointer"
                }}
              >
                ›
              </button>
            </>
          )}
        </>
      ) : (
        <div style={{ textAlign: "center", color: "#819087" }}>
          <Package size={35} />
          <p>No image uploaded</p>
        </div>
      )}
    </div>
  );
}

export default SupplierDashboard;
