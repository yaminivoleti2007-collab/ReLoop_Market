
import {
  Activity,
  Bell,
  CheckCircle2,
  Clock
} from "lucide-react";

function SupplierRecentActivity({ notifications }) {
  const recentActivities = [...notifications]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  return (
    <section className="dashboard-section recent-activity-section">
      <div className="section-heading">
        <div>
          <h3>Recent Activity</h3>
          <p>Your latest supplier account updates.</p>
        </div>
      </div>

      {recentActivities.length === 0 ? (
        <div className="empty-listings">
          <div className="empty-icon">
            <Activity size={30} />
          </div>
          <h3>No recent activity</h3>
          <p>Your latest notifications will appear here.</p>
        </div>
      ) : (
        <div className="recent-activity-list">
          {recentActivities.map(item => (
            <div className="recent-activity-item" key={item.id}>
              <div className="recent-activity-icon">
                {item.isRead
                  ? <CheckCircle2 size={19} />
                  : <Bell size={19} />}
              </div>

              <div className="recent-activity-content">
                <strong>
                  {(item.type || "GENERAL").replaceAll("_", " ")}
                </strong>

                <p>{item.message}</p>

                <span>
                  <Clock size={13} />
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleString("en-IN")
                    : "Date unavailable"}
                </span>
              </div>

              {!item.isRead && (
                <span className="recent-activity-new">NEW</span>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default SupplierRecentActivity;
