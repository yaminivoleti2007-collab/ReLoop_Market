
import {
  CalendarDays,
  Package,
  MapPin,
  IndianRupee,
  Clock,
  CheckCircle2
} from "lucide-react";

function SupplierUpcomingExchanges({
  exchanges,
  requests,
  listings
}) {
  const now = new Date();

  const upcomingExchanges = exchanges
    .filter(exchange => {
      if (
        exchange.status === "COMPLETED" ||
        !exchange.pickupSlot
      ) {
        return false;
      }

      return new Date(exchange.pickupSlot) >= now;
    })
    .sort(
      (a, b) =>
        new Date(a.pickupSlot) - new Date(b.pickupSlot)
    )
    .slice(0, 4);

  const formatPrice = price => {
    if (price === null || price === undefined || price === "") {
      return "Not available";
    }

    return `₹${Number(price).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  return (
    <section className="dashboard-section upcoming-exchanges-section">
      <div className="section-heading">
        <div>
          <h3>Upcoming Exchanges</h3>
          <p>Keep track of your next scheduled material pickups.</p>
        </div>

        <span className="coming-label">
          {upcomingExchanges.length} UPCOMING
        </span>
      </div>

      {upcomingExchanges.length === 0 ? (
        <div className="empty-listings">
          <div className="empty-icon">
            <CalendarDays size={30} />
          </div>

          <h3>No upcoming exchanges</h3>

          <p>
            Your scheduled future pickups will appear here.
          </p>
        </div>
      ) : (
        <div className="upcoming-exchanges-grid">
          {upcomingExchanges.map(exchange => {
            const request = requests.find(
              item =>
                Number(item.id) === Number(exchange.requestId)
            );

            const listing = listings.find(
              item =>
                Number(item.id) === Number(request?.listingId)
            );

            return (
              <div
                className="upcoming-exchange-card"
                key={exchange.id}
              >
                <div className="upcoming-exchange-top">
                  <div className="upcoming-exchange-icon">
                    <Package size={22} />
                  </div>

                  <span className="status-pill pending">
                    {exchange.status || "SCHEDULED"}
                  </span>
                </div>

                <p className="card-label">NEXT MATERIAL PICKUP</p>

                <h3>
                  {listing?.category ||
                    `Listing #${request?.listingId || "N/A"}`}
                </h3>

                <div className="upcoming-exchange-details">
                  <p>
                    <Package size={16} />
                    <span>
                      <strong>Quantity</strong>
                      {exchange.agreedQty} {listing?.unit || ""}
                    </span>
                  </p>

                  <p>
                    <IndianRupee size={16} />
                    <span>
                      <strong>Agreed price</strong>
                      {formatPrice(exchange.agreedPricePerUnit)}
                      {" / "}{listing?.unit || "unit"}
                    </span>
                  </p>

                  <p>
                    <MapPin size={16} />
                    <span>
                      <strong>Pickup location</strong>
                      {listing?.location || "Not available"}
                    </span>
                  </p>

                  <p>
                    <Clock size={16} />
                    <span>
                      <strong>Buyer ID</strong>
                      {request?.buyerId || "Not available"}
                    </span>
                  </p>
                </div>

                <div className="upcoming-pickup-date">
                  <CalendarDays size={18} />

                  <div>
                    <strong>Pickup date and time</strong>
                    <p>
                      {new Date(exchange.pickupSlot).toLocaleString(
                        "en-IN",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        }
                      )}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default SupplierUpcomingExchanges;
