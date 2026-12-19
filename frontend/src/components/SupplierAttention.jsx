
import {
  Clock,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  ArrowRight
} from "lucide-react";

function SupplierAttention({
  requests,
  exchanges,
  handoverProofs,
  onNavigate
}) {
  const pendingRequests = requests.filter(
    request => request.status === "PENDING"
  );

  const acceptedWithoutSchedule = requests.filter(request => {
    const accepted =
      request.status === "ACCEPTED" ||
      request.status === "COUNTER_ACCEPTED";

    const alreadyScheduled = exchanges.some(
      exchange =>
        Number(exchange.requestId) === Number(request.id)
    );

    return accepted && !alreadyScheduled;
  });

  const pendingHandover = exchanges.filter(exchange => {
    if (exchange.status === "COMPLETED") return false;

    const proofs = handoverProofs[exchange.id] || [];

    const supplierConfirmed = proofs.some(
      proof => proof.confirmedRole === "SUPPLIER"
    );

    return !supplierConfirmed;
  });

  const attentionItems = [
    ...pendingRequests.map(request => ({
      id: `request-${request.id}`,
      title: "New buyer request",
      description: `Request #${request.id} is waiting for your response.`,
      type: "request",
      button: "Review Request",
      icon: <Clock size={20} />,
      onClick: () => onNavigate("requests")
    })),

    ...acceptedWithoutSchedule.map(request => ({
      id: `schedule-${request.id}`,
      title: "Schedule an exchange",
      description: `Accepted request #${request.id} needs a pickup schedule.`,
      type: "schedule",
      button: "Schedule Now",
      icon: <CalendarDays size={20} />,
      onClick: () => onNavigate("requests")
    })),

    ...pendingHandover.map(exchange => ({
      id: `handover-${exchange.id}`,
      title: "Handover confirmation pending",
      description: `Exchange #${exchange.id} is waiting for your confirmation.`,
      type: "handover",
      button: "Confirm Handover",
      icon: <CheckCircle2 size={20} />,
      onClick: () => onNavigate("exchanges")
    }))
  ];

  return (
    <section style={{
      marginTop: "28px",
      padding: "24px",
      background: "#ffffff",
      border: "1px solid #e3ebe5",
      borderRadius: "14px",
      boxShadow: "0 3px 12px rgba(20, 55, 35, 0.04)"
    }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "10px",
        marginBottom: "20px"
      }}>
        <div>
          <h3 style={{
            margin: 0,
            fontSize: "19px",
            color: "#203d2c"
          }}>
            Needs Your Attention
          </h3>

          <p style={{
            margin: "6px 0 0",
            fontSize: "13px",
            color: "#718078"
          }}>
            Important activities that may need your action.
          </p>
        </div>

        <span style={{
          padding: "7px 12px",
          borderRadius: "20px",
          background: attentionItems.length
            ? "#fff1d6"
            : "#e4f5e9",
          color: attentionItems.length
            ? "#946319"
            : "#237344",
          fontSize: "12px",
          fontWeight: "700"
        }}>
          {attentionItems.length} ACTIONS
        </span>
      </div>

      {attentionItems.length === 0 ? (
        <div style={{
          padding: "25px 15px",
          textAlign: "center",
          background: "#f3f8f4",
          borderRadius: "11px"
        }}>
          <CheckCircle2
            size={34}
            color="#26834b"
          />

          <h4 style={{
            margin: "10px 0 5px",
            color: "#24543a"
          }}>
            You're all caught up!
          </h4>

          <p style={{
            margin: 0,
            fontSize: "13px",
            color: "#718078"
          }}>
            There are no pending actions at the moment.
          </p>
        </div>
      ) : (
        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px"
        }}>
          {attentionItems.slice(0, 5).map(item => (
            <div
              key={item.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "15px",
                padding: "15px",
                border: "1px solid #e6eee8",
                borderRadius: "11px",
                background: "#fbfdfb"
              }}
            >
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "13px",
                flex: 1,
                minWidth: "200px"
              }}>
                <div style={{
                  width: "42px",
                  height: "42px",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "10px",
                  background: "#e8f3eb",
                  color: "#267347"
                }}>
                  {item.icon}
                </div>

                <div>
                  <h4 style={{
                    margin: "0 0 5px",
                    fontSize: "14px",
                    color: "#294735"
                  }}>
                    {item.title}
                  </h4>

                  <p style={{
                    margin: 0,
                    fontSize: "12px",
                    color: "#718078"
                  }}>
                    {item.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={item.onClick}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                  padding: "10px 14px",
                  border: "none",
                  borderRadius: "8px",
                  background: "#1d6039",
                  color: "#ffffff",
                  fontSize: "12px",
                  fontWeight: "700",
                  cursor: "pointer"
                }}
              >
                {item.button}
                <ArrowRight size={15} />
              </button>
            </div>
          ))}

          {attentionItems.length > 5 && (
            <p style={{
              margin: "5px 0 0",
              fontSize: "12px",
              color: "#718078",
              textAlign: "center"
            }}>
              And {attentionItems.length - 5} more actions.
              Visit your Requests and Exchanges pages to view them.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export default SupplierAttention;
