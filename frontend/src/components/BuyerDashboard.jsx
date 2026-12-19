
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
  const [listingImages, setListingImages] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [locationFilter, setLocationFilter] = useState("ALL");
  const [conditionFilter, setConditionFilter] = useState("ALL");

  const [requests, setRequests] = useState([]);
const [acceptingCounter, setAcceptingCounter] = useState({});
const [rejectingCounter, setRejectingCounter] = useState({});

const [rescheduleForms, setRescheduleForms] = useState({});
const [rescheduleSubmitting, setRescheduleSubmitting] = useState({});
const [cancellationForms, setCancellationForms] = useState({});
const [cancellationSubmitting, setCancellationSubmitting] = useState({});
  const [exchanges, setExchanges] = useState([]);
  const [exchangesLoading, setExchangesLoading] = useState(false);
  const [exchangesError, setExchangesError] = useState("");

  const [handoverProofs, setHandoverProofs] = useState({});
  const [handoverForms, setHandoverForms] = useState({});
const [handoverSubmitting, setHandoverSubmitting] = useState({});
const [handoverMessages, setHandoverMessages] = useState({});

const [handoverFiles, setHandoverFiles] = useState({});
const [handoverPreviews, setHandoverPreviews] = useState({});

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
 const unreadCount = notifications.filter(
  (notification) =>
    notification.isRead !== true &&
    String(notification.isRead).toLowerCase() !== "true"
).length;

const readCount = notifications.length - unreadCount;
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [markingRead, setMarkingRead] = useState({});
const [proposedPrice, setProposedPrice] = useState("");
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

  // PRICE HELPERS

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
// FETCH IMAGES FOR EACH LISTING

const fetchListingImages = async (listingData) => {
  try {
    const results = await Promise.all(
      listingData.map(async (listing) => {
        try {
          const response = await api.get(
            `/listing-images/listing/${listing.id}`
          );

          return {
            listingId: listing.id,
            images: Array.isArray(response.data)
              ? response.data
              : []
          };
        } catch (err) {
          console.error(
            `Unable to fetch images for listing ${listing.id}:`,
            err
          );

          return {
            listingId: listing.id,
            images: []
          };
        }
      })
    );

    const imageMap = {};

    results.forEach((result) => {
      imageMap[result.listingId] = result.images;
    });

    setListingImages(imageMap);
  } catch (err) {
    console.error("Unable to fetch listing images:", err);
  }
};
  // FETCH LISTINGS

  const fetchListings = async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }

    try {
      const response = await api.get("/listings");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.content || [];

     setListings(data);
await fetchListingImages(data);
    } catch (err) {
      console.error("Unable to fetch listings:", err);

      if (!silent) {
        setError(
          err.response?.data?.message ||
          err.response?.data?.detail ||
          "Unable to load materials. Please try again."
        );
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

 
const fetchRequests = async () => {
  if (!userId) return;

  try {
    const response = await api.get(
      `/exchange-requests/buyer/${userId}`
    );

    const data = Array.isArray(response.data)
      ? response.data
      : response.data.content || [];

    // Newest requests first
    data.sort((a, b) =>
      new Date(b.createdAt || 0) -
      new Date(a.createdAt || 0)
    );

    setRequests(data);

  } catch (err) {
    console.error("Unable to fetch requests:", err);
  }
};



// FETCH BUYER REPORTS

const fetchMyReports = async (silent = false) => {
  if (!silent) {
    setReportsLoading(true);
    setReportsError("");
  }

  try {
    const response = await api.get("/listing-flags/my-reports");

    const data = Array.isArray(response.data)
      ? response.data
      : response.data.content || [];

    // Show newest reports first
    data.sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    );

    setMyReports(data);
  } catch (err) {
    console.error("Unable to fetch reports:", err);

    if (!silent) {
      setReportsError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Unable to load your reports. Please try again."
      );
    }
  } finally {
    if (!silent) {
      setReportsLoading(false);
    }
  }
};


const fetchNotifications = async (silent = false) => {
  if (!silent) {
    setNotificationsLoading(true);
    setNotificationError("");
  }

  try {
    const response = await api.get("/notifications");

    const data = Array.isArray(response.data)
      ? response.data
      : response.data.content || [];

    // Newest notifications first
    data.sort((a, b) =>
      new Date(b.createdAt || 0) -
      new Date(a.createdAt || 0)
    );

    setNotifications(data);


  } catch (err) {
    console.error("Unable to fetch notifications:", err);

    if (!silent) {
      setNotificationError(
        err.response?.data?.message ||
        "Unable to load notifications. Please try again."
      );
    }
  } finally {
    if (!silent) {
      setNotificationsLoading(false);
    }
  }
};


  // MARK NOTIFICATION AS READ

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


const fetchExchanges = async (silent = false) => {
  if (!silent) {
    setExchangesLoading(true);
    setExchangesError("");
  }

  try {
    const response = await api.get("/exchanges");

    const data = Array.isArray(response.data)
      ? response.data
      : response.data.content || [];

    // Sort exchanges by status and pickup time.
    const statusPriority = {
      SCHEDULED: 1,
      IN_PROGRESS: 2,
      COMPLETED: 3,
      CANCELLED: 4
    };

    data.sort((a, b) => {
      const priorityA =
        statusPriority[String(a.status || "").toUpperCase()] || 5;

      const priorityB =
        statusPriority[String(b.status || "").toUpperCase()] || 5;

      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }

      // Active exchanges: earliest pickup first.
      if (priorityA <= 2) {
        return new Date(a.pickupSlot || 0) -
          new Date(b.pickupSlot || 0);
      }

      // Completed/cancelled: newest activity first.
      return new Date(b.updatedAt || b.createdAt || 0) -
        new Date(a.updatedAt || a.createdAt || 0);
    });

    setExchanges(data);

    // Fetch handover proofs for every exchange.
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

    if (!silent) {
      setExchangesError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Unable to load your exchanges. Please try again."
      );
    }
  } finally {
    if (!silent) {
      setExchangesLoading(false);
    }
  }
};


  // SUBMIT MATERIAL REQUEST

  const handleRequestSubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      setRequestError(
        "Your login session is missing. Please log in again."
      );
      return;
    }

    const quantity = Number(requestedQty);

    if (!quantity || quantity <= 0) {
      setRequestError("Please enter a valid quantity.");
      return;
    }

    if (quantity > Number(selectedListing.quantity)) {
      setRequestError(
        "Requested quantity cannot exceed available quantity."
      );
      return;
    }

    if (!proposedTerms.trim()) {
      setRequestError("Please enter your proposed terms.");
      return;
    }
    if (
  selectedListing.isPriceNegotiable === true &&
  (!proposedPrice || Number(proposedPrice) <= 0)
) {
  setRequestError("Please enter a valid proposed price.");
  return;
}

    setSubmitting(true);
    setRequestError("");
    setRequestSuccess("");

    try {
     const response = await api.post("/exchange-requests", {
  listingId: Number(selectedListing.id),
  buyerId: Number(userId),
  requestedQty: quantity,
  proposedTerms: proposedTerms.trim(),
  buyerOfferPrice:
    selectedListing.isPriceNegotiable === true
      ? Number(proposedPrice)
      : null
});

      if (response.data) {
        setRequests((prev) => [
          response.data,
          ...prev.filter(
            (item) => item.id !== response.data.id
          )
        ]);
      }

      setRequestSuccess(
        "Your material request was submitted successfully!"
      );

      setSelectedListing(null);
      setRequestedQty("");
      setProposedTerms("");

      await Promise.allSettled([
        fetchRequests(),
        fetchNotifications(),
        fetchListings(true)
      ]);

      setActivePage("requests");
    } catch (err) {
      console.error("Unable to submit material request:", err);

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
// ACCEPT SUPPLIER COUNTER-OFFER

const handleAcceptCounterOffer = async (requestId) => {
  if (!window.confirm("Do you want to accept this supplier counter-offer?")) {
    return;
  }

  setAcceptingCounter((prev) => ({
    ...prev,
    [requestId]: true
  }));

  try {
    await api.post(
      `/exchange-requests/${requestId}/accept-counter-offer`
    );

    alert("Supplier counter-offer accepted successfully!");

    await Promise.allSettled([
      fetchRequests(),
      fetchNotifications(),
      fetchExchanges()
    ]);
  } catch (err) {
    console.error("Unable to accept counter-offer:", err);

    alert(
      err.response?.data?.message ||
      err.response?.data?.detail ||
      "Unable to accept the counter-offer. Please try again."
    );
  } finally {
    setAcceptingCounter((prev) => ({
      ...prev,
      [requestId]: false
    }));
  }
};
  // REJECT SUPPLIER COUNTER-OFFER

const handleRejectCounterOffer = async (requestId) => {
  if (!window.confirm("Are you sure you want to reject this counter-offer?")) {
    return;
  }

  setRejectingCounter((prev) => ({
    ...prev,
    [requestId]: true
  }));

  try {
    await api.post(
      `/exchange-requests/${requestId}/reject-counter-offer`
    );

    alert("Counter-offer rejected successfully.");

    await Promise.allSettled([
      fetchRequests(),
      fetchNotifications()
    ]);
  } catch (err) {
    console.error("Unable to reject counter-offer:", err);

    alert(
      err.response?.data?.message ||
      err.response?.data ||
      "Unable to reject the counter-offer."
    );
  } finally {
    setRejectingCounter((prev) => ({
      ...prev,
      [requestId]: false
    }));
  }
};


// REQUEST EXCHANGE RESCHEDULE

const handleRequestReschedule = async (exchangeId) => {
  const form = rescheduleForms[exchangeId] || {};

  if (!form.requestedPickupSlot || !form.reason?.trim()) {
    alert("Please select a new pickup time and enter a reason.");
    return;
  }

  if (new Date(form.requestedPickupSlot) <= new Date()) {
    alert("The requested pickup time must be in the future.");
    return;
  }

  if (form.reason.trim().length < 5) {
    alert("Please provide a reason of at least 5 characters.");
    return;
  }

  setRescheduleSubmitting((prev) => ({
    ...prev,
    [exchangeId]: true
  }));

  try {
    await api.post(`/exchanges/${exchangeId}/reschedule`, {
      requestedPickupSlot: form.requestedPickupSlot,
      reason: form.reason.trim()
    });

    alert("Reschedule request sent to the supplier.");

    setRescheduleForms((prev) => ({
      ...prev,
      [exchangeId]: {}
    }));

    await Promise.allSettled([
      fetchExchanges(),
      fetchNotifications()
    ]);
  } catch (err) {
    console.error("Reschedule request failed:", err);

    alert(
      err.response?.data?.message ||
      err.response?.data ||
      "Unable to request rescheduling."
    );
  } finally {
    setRescheduleSubmitting((prev) => ({
      ...prev,
      [exchangeId]: false
    }));
  }
};


// REQUEST EXCHANGE CANCELLATION

const handleRequestCancellation = async (exchangeId) => {
  const form = cancellationForms[exchangeId] || {};

  if (!form.reason?.trim() || form.reason.trim().length < 5) {
    alert("Please provide a cancellation reason of at least 5 characters.");
    return;
  }

  if (!window.confirm("Send this cancellation request to the supplier?")) {
    return;
  }

  setCancellationSubmitting((prev) => ({
    ...prev,
    [exchangeId]: true
  }));

  try {
    await api.post(`/exchanges/${exchangeId}/cancellation`, {
      reason: form.reason.trim()
    });

    alert("Cancellation request sent to the supplier.");

    setCancellationForms((prev) => ({
      ...prev,
      [exchangeId]: {}
    }));

    await Promise.allSettled([
      fetchExchanges(),
      fetchNotifications()
    ]);
  } catch (err) {
    console.error("Cancellation request failed:", err);

    alert(
      err.response?.data?.message ||
      err.response?.data ||
      "Unable to request cancellation."
    );
  } finally {
    setCancellationSubmitting((prev) => ({
      ...prev,
      [exchangeId]: false
    }));
  }
};

// HANDOVER CONFIRMATION

const handleHandoverConfirm = async (exchangeId) => {
  const form = handoverForms[exchangeId] || {};
  const selectedFile = handoverFiles[exchangeId];
  const quantity = Number(form.confirmedQty);

  if (!form.confirmedQty || !Number.isFinite(quantity) || quantity <= 0) {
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
    let proofUrl = null;

    // Upload the selected photograph first.
    if (selectedFile) {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const uploadResponse = await api.post(
        "/handover-proofs/upload",
        formData
      );

      proofUrl = uploadResponse.data.proofUrl;
    }

    // Save the buyer's handover confirmation.
    await api.post("/handover-proofs", {
      exchangeId: Number(exchangeId),
      confirmedQty: quantity,
      proofUrl
    });

    setHandoverMessages((prev) => ({
      ...prev,
      [exchangeId]: {
        type: "success",
        text: "Your handover confirmation and photo were submitted successfully!"
      }
    }));

    setHandoverForms((prev) => ({
      ...prev,
      [exchangeId]: {
        confirmedQty: "",
        proofUrl: ""
      }
    }));

    setHandoverFiles((prev) => ({
      ...prev,
      [exchangeId]: null
    }));

    setHandoverPreviews((prev) => ({
      ...prev,
      [exchangeId]: ""
    }));

    await Promise.allSettled([
      fetchExchanges(),
      fetchNotifications()
    ]);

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

  // REPORT FORM

  const openReportForm = (listing) => {
    setReportListing(listing);
    setReportReason("");
    setReportError("");
    setProposedPrice("");
    setReportMessage("");
  };

  const closeReportForm = () => {
    if (reportSubmitting) return;

    setReportListing(null);
    setReportReason("");
    setReportError("");
    setProposedPrice("");
    setReportMessage("");
  };

  // SUBMIT LISTING REPORT

  const handleReportSubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      setReportError(
        "Your login session is missing. Please log in again."
      );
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

      await Promise.allSettled([
        fetchMyReports(),
        fetchNotifications()
      ]);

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

  // FETCH DATA WHEN PAGE CHANGES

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

  // INITIAL NOTIFICATION LOAD

  useEffect(() => {
    fetchNotifications();
  }, []);

  // AUTOMATIC BACKGROUND REFRESH EVERY 15 SECONDS

  useEffect(() => {
    if (!userId) return;

    const refreshBuyerDashboard = async () => {
      if (document.visibilityState !== "visible") return;

      await Promise.allSettled([
        fetchListings(true),
        fetchRequests(),
        fetchExchanges(true),
        fetchMyReports(true),
        fetchNotifications(true)
      ]);
    };

    const intervalId = window.setInterval(
      refreshBuyerDashboard,
      15000
    );

    return () => window.clearInterval(intervalId);
  }, [userId]);

  // REQUEST FORM

  const openRequestForm = (listing) => {
    setSelectedListing(listing);
    setRequestedQty("");
    setProposedTerms("");
    setProposedPrice("");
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

  // LOGOUT

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userRole");
    window.location.reload();
  };

  // FILTERS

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

    const condition =
      listing.conditionGrade || listing.condition;

    const matchesCondition =
      conditionFilter === "ALL" ||
      condition?.toLowerCase() === conditionFilter.toLowerCase();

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
      listings
        .map((listing) => listing.conditionGrade || listing.condition)
        .filter(Boolean)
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

 // Hide requests that have already become exchanges.
// They are displayed under My Exchanges instead.
const visibleRequests = requests.filter((request) => {
  return !exchanges.some(
    (exchange) =>
      Number(exchange.requestId) === Number(request.id)
  );
});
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

          {/* BROWSE MATERIALS */}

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
                <button onClick={() => fetchListings()}>
                  Refresh
                </button>
              </div>

              {loading && (
                <p className="buyer-message">
                  Loading available materials...
                </p>
              )}

              {error && (
                <div className="buyer-error">
                  {error}
                  <button onClick={() => fetchListings()}>Retry</button>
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

    <p>You have {visibleRequests.length} exchange requests.</p>

    {visibleRequests.length > 0 ? (
      <div className="buyer-requests-list">
        {visibleRequests.map((request) => {
          const isCountered = request.status === "COUNTERED";

          const counterQty = request.counterOfferQty;
          const counterPrice = request.counterOfferPrice;

          const counterTotal =
            counterQty != null && counterPrice != null
              ? Number(counterQty) * Number(counterPrice)
              : null;

          return (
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
                      request.status === "ACCEPTED" ||
                      request.status === "COUNTER_ACCEPTED"
                        ? "#dcfce7"
                        : request.status === "REJECTED"
                        ? "#fee2e2"
                        : request.status === "PENDING"
                        ? "#fef3c7"
                        : isCountered
                        ? "#dbeafe"
                        : "#e5e7eb",
                    color:
                      request.status === "ACCEPTED" ||
                      request.status === "COUNTER_ACCEPTED"
                        ? "#166534"
                        : request.status === "REJECTED"
                        ? "#b42318"
                        : request.status === "PENDING"
                        ? "#92400e"
                        : isCountered
                        ? "#1d4ed8"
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

              {request.buyerOfferPrice != null && (
                <p>
                  <strong>Your Proposed Price:</strong>{" "}
                  ₹{Number(request.buyerOfferPrice).toFixed(2)} per unit
                </p>
              )}

              {request.proposedTerms && (
                <p>
                  <strong>Your Proposed Terms:</strong>{" "}
                  {request.proposedTerms}
                </p>
              )}

              <p>
                <strong>Submitted:</strong>{" "}
                {request.createdAt
                  ? new Date(request.createdAt).toLocaleString()
                  : "Not available"}
              </p>

{/* SUPPLIER COUNTER-OFFER */}

{String(request.status || "").toUpperCase() === "COUNTERED" && (
  <div
    style={{
      marginTop: "16px",
      padding: "16px",
      background: "#eff6ff",
      border: "1px solid #bfdbfe",
      borderRadius: "12px",
      textAlign: "left",
      width: "100%",
      boxSizing: "border-box"
    }}
  >
    <h3 style={{ color: "#1d4ed8", marginTop: 0, marginBottom: "12px" }}>
      Supplier's Counter-Offer
    </h3>

    {counterQty != null && (
      <p><strong>New Quantity:</strong> {counterQty}</p>
    )}

    {counterPrice != null && (
      <p>
        <strong>New Price:</strong>{" "}
        ₹{Number(counterPrice).toFixed(2)} per unit
      </p>
    )}

    {counterTotal != null && (
      <p>
        <strong>Total Counter-Offer:</strong>{" "}
        ₹{counterTotal.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })}
      </p>
    )}

    {request.counterOfferTerms && (
      <p><strong>Supplier's Terms:</strong> {request.counterOfferTerms}</p>
    )}

    <p style={{ color: "#1e40af", fontWeight: "600", marginTop: "12px" }}>
      Please review the supplier's revised offer.
    </p>

    <button
      type="button"
      onClick={() => handleAcceptCounterOffer(request.id)}
      disabled={!!acceptingCounter[request.id]}
      style={{
        width: "100%",
        padding: "12px",
        marginTop: "8px",
        border: "none",
        borderRadius: "8px",
        background: acceptingCounter[request.id] ? "#86b99a" : "#23834b",
        color: "#fff",
        fontWeight: "700",
        cursor: acceptingCounter[request.id] ? "not-allowed" : "pointer"
      }}
    >
      {acceptingCounter[request.id] ? "Accepting..." : "Accept Counter-Offer"}
    </button>

    <button
      type="button"
      onClick={() => handleRejectCounterOffer(request.id)}
      disabled={!!rejectingCounter[request.id]}
      style={{
        width: "100%",
        padding: "12px",
        marginTop: "9px",
        border: "1px solid #dc2626",
        borderRadius: "8px",
        background: "#fff",
        color: "#b42318",
        fontWeight: "700",
        cursor: rejectingCounter[request.id] ? "not-allowed" : "pointer"
      }}
    >
      {rejectingCounter[request.id] ? "Rejecting..." : "Reject Counter-Offer"}
    </button>
  </div>
)}


              {/* REJECTION MESSAGE */}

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
                  <strong style={{ color: "#b42318" }}>
                    Supplier's Rejection Reason
                  </strong>

                  <p style={{ color: "#654545", lineHeight: "1.6" }}>
                    {request.rejectionReason ||
                      "The supplier did not provide a rejection reason."}
                  </p>
                </div>
              )}

              {request.status === "ACCEPTED" && (
                <p style={{ marginTop: "12px", color: "#237344", fontWeight: "600" }}>
                  <CheckCircle2 size={16} /> Your request has been accepted by the supplier.
                </p>
              )}

              {request.status === "COUNTER_ACCEPTED" && (
                <p style={{ marginTop: "12px", color: "#237344", fontWeight: "600" }}>
                  <CheckCircle2 size={16} /> You accepted the supplier's counter-offer.
                  Your exchange can now proceed.
                </p>
              )}

              {request.status === "PENDING" && (
                <p style={{ marginTop: "12px", color: "#946200", fontWeight: "600" }}>
                  <Clock size={16} /> Waiting for supplier response.
                </p>
              )}
            </div>
          );
        })}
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
                  <button onClick={() => fetchExchanges()}>Retry</button>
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
                              <span>Agreed Price / Unit</span>
                              <strong>
                                {exchange.agreedPricePerUnit !== null &&
                                exchange.agreedPricePerUnit !== undefined
                                  ? `₹${formatCurrency(exchange.agreedPricePerUnit)}`
                                  : "Not available"}
                              </strong>
                            </div>

                            <div>
                              <span>Total Exchange Value</span>
                              <strong>
                                {exchange.agreedPricePerUnit !== null &&
                                exchange.agreedPricePerUnit !== undefined
                                  ? `₹${formatCurrency(
                                      Number(exchange.agreedQty) *
                                      Number(exchange.agreedPricePerUnit)
                                    )}`
                                  : "Not available"}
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
                            {/* BUYER EXCHANGE ACTIONS */}

{status === "SCHEDULED" && !myConfirmation && !supplierConfirmation && (
  <div style={{
    marginTop: "18px",
    padding: "16px",
    border: "1px solid #dce8df",
    borderRadius: "12px",
    background: "#f8fbf8"
  }}>
    <h4 style={{ marginTop: 0 }}>Pickup Schedule Changes</h4>

    {/* RESCHEDULE STATUS */}

    {exchange.rescheduleStatus && (
      <div style={{
        padding: "10px",
        marginBottom: "12px",
        borderRadius: "8px",
        background:
          exchange.rescheduleStatus === "APPROVED"
            ? "#dcfce7"
            : exchange.rescheduleStatus === "REJECTED"
            ? "#fee2e2"
            : "#fef3c7"
      }}>
        <strong>
          Reschedule: {exchange.rescheduleStatus}
        </strong>

        {exchange.rescheduleRequestedSlot && (
          <p>
            Requested time:{" "}
            {new Date(exchange.rescheduleRequestedSlot).toLocaleString()}
          </p>
        )}

        {exchange.rescheduleReason && (
          <p>Reason: {exchange.rescheduleReason}</p>
        )}
      </div>
    )}

    {!["PENDING", "APPROVED"].includes(
      String(exchange.rescheduleStatus || "").toUpperCase()
    ) && (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleRequestReschedule(exchange.id);
        }}
        style={{ display: "grid", gap: "10px" }}
      >
        <label>Request a New Pickup Date and Time</label>

        <input
          type="datetime-local"
          value={
            rescheduleForms[exchange.id]?.requestedPickupSlot || ""
          }
          onChange={(e) =>
            setRescheduleForms((prev) => ({
              ...prev,
              [exchange.id]: {
                ...prev[exchange.id],
                requestedPickupSlot: e.target.value
              }
            }))
          }
          required
        />

        <label>Reason for Rescheduling</label>

        <textarea
          rows="3"
          placeholder="Explain why you need a different pickup time..."
          value={rescheduleForms[exchange.id]?.reason || ""}
          onChange={(e) =>
            setRescheduleForms((prev) => ({
              ...prev,
              [exchange.id]: {
                ...prev[exchange.id],
                reason: e.target.value
              }
            }))
          }
          required
        />

        <button
          type="submit"
          disabled={!!rescheduleSubmitting[exchange.id]}
          style={{
            padding: "11px",
            border: "none",
            borderRadius: "8px",
            background: "#2563eb",
            color: "white",
            fontWeight: "700",
            cursor: "pointer"
          }}
        >
          {rescheduleSubmitting[exchange.id]
            ? "Sending..."
            : "Request Reschedule"}
        </button>
      </form>
    )}

    <hr style={{ margin: "18px 0", borderColor: "#dce8df" }} />

    {/* CANCELLATION STATUS */}

    {exchange.cancellationStatus && (
      <div style={{
        padding: "10px",
        marginBottom: "12px",
        borderRadius: "8px",
        background:
          exchange.cancellationStatus === "APPROVED"
            ? "#dcfce7"
            : exchange.cancellationStatus === "REJECTED"
            ? "#fee2e2"
            : "#fef3c7"
      }}>
        <strong>
          Cancellation: {exchange.cancellationStatus}
        </strong>

        {exchange.cancellationReason && (
          <p>Reason: {exchange.cancellationReason}</p>
        )}
      </div>
    )}

    {!exchange.cancellationStatus && (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleRequestCancellation(exchange.id);
        }}
        style={{ display: "grid", gap: "10px" }}
      >
        <label>Reason for Cancellation</label>

        <textarea
          rows="3"
          placeholder="Explain why you need to cancel this exchange..."
          value={cancellationForms[exchange.id]?.reason || ""}
          onChange={(e) =>
            setCancellationForms((prev) => ({
              ...prev,
              [exchange.id]: {
                reason: e.target.value
              }
            }))
          }
          required
        />

        <button
          type="submit"
          disabled={!!cancellationSubmitting[exchange.id]}
          style={{
            padding: "11px",
            border: "1px solid #dc2626",
            borderRadius: "8px",
            background: "#fff",
            color: "#b42318",
            fontWeight: "700",
            cursor: "pointer"
          }}
        >
          {cancellationSubmitting[exchange.id]
            ? "Sending..."
            : "Request Cancellation"}
        </button>
      </form>
    )}
  </div>
)}
                                {/* SUPPLIER COUNTER-OFFER */}

{String(request.status || "").toUpperCase() === "COUNTERED" && (
  <div
    style={{
      marginTop: "16px",
      padding: "16px",
      background: "#eff6ff",
      border: "1px solid #bfdbfe",
      borderRadius: "12px",
      textAlign: "left",
      width: "100%",
      boxSizing: "border-box"
    }}
  >
    {/* Keep your existing counter-offer heading and details here */}

    {/* Keep your existing Accept Counter-Offer button here */}

    <button
      type="button"
      onClick={() => handleRejectCounterOffer(request.id)}
      disabled={!!rejectingCounter[request.id]}
      style={{
        width: "100%",
        padding: "12px",
        marginTop: "9px",
        border: "1px solid #dc2626",
        borderRadius: "8px",
        background: "#fff",
        color: "#b42318",
        fontWeight: "700",
        cursor: rejectingCounter[request.id] ? "not-allowed" : "pointer"
      }}
    >
      {rejectingCounter[request.id]
        ? "Rejecting..."
        : "Reject Counter-Offer"}
     </button>
  </div>
)}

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

    {myConfirmation.proofUrl && (
      <div className="buyer-saved-handover-photo">
        <span>Your Handover Photo</span>
        <a
          href={myConfirmation.proofUrl}
          target="_blank"
          rel="noreferrer"
        >
          <img
            src={myConfirmation.proofUrl}
            alt="Your handover proof"
          />
        </a>
      </div>
    )}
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
      handoverForms[exchange.id]?.confirmedQty || ""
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

  <div className="buyer-handover-photo">
    <label htmlFor={`handover-photo-${exchange.id}`}>
      Upload Handover Photo (Optional)
    </label>

    <input
      id={`handover-photo-${exchange.id}`}
      type="file"
      accept="image/*"
      onChange={(e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
          setHandoverMessages((prev) => ({
            ...prev,
            [exchange.id]: {
              type: "error",
              text: "Please select a valid image."
            }
          }));
          e.target.value = "";
          return;
        }

        setHandoverFiles((prev) => ({
          ...prev,
          [exchange.id]: file
        }));

        setHandoverPreviews((prev) => ({
          ...prev,
          [exchange.id]: URL.createObjectURL(file)
        }));
      }}
    />

    {handoverPreviews[exchange.id] && (
      <div className="buyer-handover-preview">
        <img
          src={handoverPreviews[exchange.id]}
          alt="Handover photo preview"
        />

        <button
          type="button"
          onClick={() => {
            setHandoverFiles((prev) => ({
              ...prev,
              [exchange.id]: null
            }));

            setHandoverPreviews((prev) => ({
              ...prev,
              [exchange.id]: ""
            }));

            const input = document.getElementById(
              `handover-photo-${exchange.id}`
            );

            if (input) input.value = "";
          }}
        >
          Remove Photo
        </button>
      </div>
    )}
  </div>

  <button
    type="submit"
    disabled={!!handoverSubmitting[exchange.id]}
  >
    {handoverSubmitting[exchange.id]
      ? "Submitting..."
      : "Confirm Handover"}
  </button>
</form>

                                ) : null}

                                
{supplierConfirmation && (
  <div className="buyer-other-confirmation">
    <p>
      <CheckCircle2 size={16} />
      Supplier confirmed:{" "}
      {supplierConfirmation.confirmedQty}{" "}
      {listing?.unit || ""}
    </p>

    {supplierConfirmation.proofUrl && (
      <div className="buyer-saved-handover-photo">
        <span>Supplier's Handover Photo</span>
        <a
          href={supplierConfirmation.proofUrl}
          target="_blank"
          rel="noreferrer"
        >
          <img
            src={supplierConfirmation.proofUrl}
            alt="Supplier handover proof"
          />
        </a>
      </div>
    )}
  </div>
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
                  onClick={() => fetchMyReports()}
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
                  <button onClick={() => fetchMyReports()}>Retry</button>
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
                  onClick={() => fetchNotifications()}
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
  <div className="buyer-notification-stat-card">
    <span className="buyer-notification-summary-label">TOTAL</span>
    <strong>{notifications.length}</strong>
  </div>

  <div className="buyer-notification-stat-card">
    <span className="buyer-notification-summary-label">UNREAD</span>
    <strong>{unreadCount}</strong>
  </div>

  <div className="buyer-notification-stat-card">
    <span className="buyer-notification-summary-label">READ</span>
    <strong>{notifications.length - unreadCount}</strong>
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
                  <button onClick={() => fetchNotifications()}>
                    Retry
                  </button>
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
    className={`notification-card ${
      notification.isRead ? "read" : "unread"
    }`}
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
        <strong className="notification-type">
          {(notification.type || "UPDATE").replaceAll("_", " ")}
        </strong>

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
          : "Date unavailable"}
      </span>
    </div>

    <div className="notification-card-action">
      {notification.isRead ? (
        <span className="already-read">
          <CheckCircle2 size={16} />
          Read
        </span>
      ) : (
        <button
          className="mark-read-button"
          onClick={() => handleMarkAsRead(notification.id)}
          disabled={!!markingRead[notification.id]}
          title="Mark as read"
        >
          <CheckCircle2 size={17} />
          {markingRead[notification.id]
            ? "Saving..."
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

          {/* PROFILE */}

{activePage === "profile" && (
  <div className="buyer-profile-page">
    <div className="buyer-profile-heading">
      <div>
        <h2>Account Information</h2>
        <p>View your ReLoop Market account details.</p>
      </div>
      <UserRound size={32} />
    </div>

    <div className="buyer-profile-card">
      <div className="buyer-profile-cover">
        <div className="buyer-profile-avatar">
          {userName.charAt(0).toUpperCase()}
        </div>
      </div>

      <div className="buyer-profile-intro">
        <h2>{userName}</h2>
        <span className="buyer-profile-role">
          <UserRound size={14} />
          Buyer Account
        </span>
        <p>Member of the ReLoop Market community</p>
      </div>

      <div className="buyer-profile-divider"></div>

      <div className="buyer-profile-details">
        <div className="buyer-profile-detail">
          <span>Full Name</span>
          <strong>{userName}</strong>
        </div>

        <div className="buyer-profile-detail">
          <span>User ID</span>
          <strong>{userId || "Not available"}</strong>
        </div>

        <div className="buyer-profile-detail">
          <span>Account Role</span>
          <strong>Buyer</strong>
        </div>

        <div className="buyer-profile-detail">
          <span>Account Status</span>
          <strong className="buyer-profile-status">
            <CheckCircle2 size={15} />
            Active Session
          </strong>
        </div>
      </div>
    </div>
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
{selectedListing.isPriceNegotiable === true && (
  <>
    <label htmlFor="proposedPrice">
      Your Proposed Price per Unit (₹)
    </label>
    <input
      id="proposedPrice"
      type="number"
      min="0.01"
      step="0.01"
      placeholder="Enter your proposed price"
      value={proposedPrice}
      onChange={(e) => setProposedPrice(e.target.value)}
      required
    />
  </>
)}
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
  const [images, setImages] = useState([]);
  const [imageLoading, setImageLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchListingImages = async () => {
      try {
        const response = await api.get(
          `/listing-images/listing/${listing.id}`
        );

        if (isMounted) {
          setImages(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (error) {
        console.error(
          `Unable to load images for listing ${listing.id}:`,
          error
        );
      } finally {
        if (isMounted) {
          setImageLoading(false);
        }
      }
    };

    fetchListingImages();

    return () => {
      isMounted = false;
    };
  }, [listing.id]);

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

      {/* SUPPLIER UPLOADED IMAGES */}

      <div
        style={{
          width: "100%",
          height: "190px",
          background: "#f0f4f0",
          borderRadius: "12px",
          overflow: "hidden",
          position: "relative",
          marginBottom: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        {imageLoading ? (
          <span style={{ color: "#718078" }}>
            Loading images...
          </span>
        ) : images.length > 0 ? (
          <>
            <img
              src={images[currentImage]?.fileUrl}
              alt={listing.description || listing.category}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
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
                    setCurrentImage((prev) =>
                      prev === 0 ? images.length - 1 : prev - 1
                    )
                  }
                  style={{
                    position: "absolute",
                    left: "8px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    border: "none",
                    borderRadius: "50%",
                    background: "#ffffffdd",
                    padding: "8px",
                    cursor: "pointer"
                  }}
                >
                  ‹
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentImage((prev) =>
                      (prev + 1) % images.length
                    )
                  }
                  style={{
                    position: "absolute",
                    right: "8px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    border: "none",
                    borderRadius: "50%",
                    background: "#ffffffdd",
                    padding: "8px",
                    cursor: "pointer"
                  }}
                >
                  ›
                </button>

                <span
                  style={{
                    position: "absolute",
                    bottom: "8px",
                    right: "10px",
                    background: "#000000aa",
                    color: "white",
                    padding: "4px 9px",
                    borderRadius: "12px",
                    fontSize: "12px"
                  }}
                >
                  {currentImage + 1}/{images.length}
                </span>
              </>
            )}
          </>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              color: "#819087"
            }}
          >
            <Package size={35} />
            <span>No image available</span>
          </div>
        )}
      </div>

      <span className="buyer-category-tag">
        {listing.category}
      </span>

      <h3>{listing.description || listing.category}</h3>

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
        <strong>
          {listing.conditionGrade || listing.condition || "Not specified"}
        </strong>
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
