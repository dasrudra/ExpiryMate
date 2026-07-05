import "./App.css";

type ExpiryCategory =
  | "Passport"
  | "Visa"
  | "Licence"
  | "Insurance"
  | "Warranty"
  | "Certificate"
  | "Subscription"
  | "Other";

type ExpiryStatus = "Expired" | "Urgent" | "Upcoming" | "Safe";

interface ExpiryItem {
  id: string;
  title: string;
  category: ExpiryCategory;
  expiryDate: string;
  notes: string;
}

const millisecondsPerDay = 24 * 60 * 60 * 1000;

const createIsoDate = (daysFromToday: number): string => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + daysFromToday);

  return date.toISOString().slice(0, 10);
};

const demoItems: ExpiryItem[] = [
  {
    id: "passport-renewal",
    title: "Passport Renewal",
    category: "Passport",
    expiryDate: createIsoDate(9),
    notes: "Prepare photos, application form, and previous passport.",
  },
  {
    id: "laptop-warranty",
    title: "Laptop Warranty",
    category: "Warranty",
    expiryDate: createIsoDate(28),
    notes: "Check serial number and purchase invoice before warranty ends.",
  },
  {
    id: "domain-renewal",
    title: "Portfolio Domain",
    category: "Subscription",
    expiryDate: createIsoDate(76),
    notes: "Renew before grace period starts.",
  },
  {
    id: "insurance-policy",
    title: "Health Insurance Policy",
    category: "Insurance",
    expiryDate: createIsoDate(-5),
    notes: "Expired recently. Review renewal options.",
  },
];

const getDaysUntilExpiry = (expiryDate: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(expiryDate);
  target.setHours(0, 0, 0, 0);

  return Math.ceil((target.getTime() - today.getTime()) / millisecondsPerDay);
};

const getExpiryStatus = (daysUntilExpiry: number): ExpiryStatus => {
  if (daysUntilExpiry < 0) {
    return "Expired";
  }

  if (daysUntilExpiry <= 14) {
    return "Urgent";
  }

  if (daysUntilExpiry <= 45) {
    return "Upcoming";
  }

  return "Safe";
};

const statusLabels: Record<ExpiryStatus, string> = {
  Expired: "Expired",
  Urgent: "Urgent",
  Upcoming: "Upcoming",
  Safe: "Safe",
};

const formatDaysLabel = (daysUntilExpiry: number): string => {
  if (daysUntilExpiry < 0) {
    return `${Math.abs(daysUntilExpiry)} day${Math.abs(daysUntilExpiry) === 1 ? "" : "s"} overdue`;
  }

  if (daysUntilExpiry === 0) {
    return "Expires today";
  }

  return `${daysUntilExpiry} day${daysUntilExpiry === 1 ? "" : "s"} left`;
};

function App() {
  const enrichedItems = demoItems.map((item) => {
    const daysUntilExpiry = getDaysUntilExpiry(item.expiryDate);
    const status = getExpiryStatus(daysUntilExpiry);

    return {
      ...item,
      daysUntilExpiry,
      status,
    };
  });

  const expiredCount = enrichedItems.filter(
    (item) => item.status === "Expired",
  ).length;
  const urgentCount = enrichedItems.filter(
    (item) => item.status === "Urgent",
  ).length;
  const upcomingCount = enrichedItems.filter(
    (item) => item.status === "Upcoming",
  ).length;
  const safeCount = enrichedItems.filter(
    (item) => item.status === "Safe",
  ).length;

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="ExpiryMate navigation">
        <div className="brand-block">
          <div className="brand-mark" aria-hidden="true">
            EM
          </div>
          <div>
            <p className="eyebrow">FreeAppStore utility</p>
            <h1>ExpiryMate</h1>
          </div>
        </div>

        <nav className="side-nav" aria-label="Main sections">
          <a className="side-nav-item active" href="#dashboard">
            Dashboard
          </a>
          <a className="side-nav-item" href="#items">
            Expiry Items
          </a>
          <a className="side-nav-item" href="#backup">
            Backup
          </a>
          <a className="side-nav-item" href="#privacy">
            Privacy
          </a>
        </nav>

        <div className="privacy-note" id="privacy">
          <strong>Local-first</strong>
          <span>
            No login, no backend, no tracking. Data will stay in this browser.
          </span>
        </div>
      </aside>

      <main className="main-content">
        <header className="mobile-header">
          <div className="brand-mark" aria-hidden="true">
            EM
          </div>
          <div>
            <p className="eyebrow">Local-first tracker</p>
            <strong>ExpiryMate</strong>
          </div>
        </header>

        <section className="hero-panel" id="dashboard">
          <div>
            <p className="eyebrow">Document and warranty expiry tracker</p>
            <h2>Never miss an important expiry date again.</h2>
            <p className="hero-copy">
              Track passports, visas, licences, insurance, warranties,
              certificates, and renewals in a private browser-based dashboard.
            </p>
          </div>

          <button className="primary-action" type="button" disabled>
            + Add item soon
          </button>
        </section>

        <section className="stats-grid" aria-label="Expiry summary">
          <article className="stat-card danger">
            <span>Expired</span>
            <strong>{expiredCount}</strong>
          </article>
          <article className="stat-card warning">
            <span>Urgent</span>
            <strong>{urgentCount}</strong>
          </article>
          <article className="stat-card notice">
            <span>Upcoming</span>
            <strong>{upcomingCount}</strong>
          </article>
          <article className="stat-card success">
            <span>Safe</span>
            <strong>{safeCount}</strong>
          </article>
        </section>

        <section className="workspace-grid">
          <article className="panel panel-large" id="items">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Preview data</p>
                <h3>Tracked expiry items</h3>
              </div>
              <span className="count-pill">{enrichedItems.length} items</span>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Expiry date</th>
                    <th>Status</th>
                    <th>Time left</th>
                  </tr>
                </thead>
                <tbody>
                  {enrichedItems.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.title}</strong>
                        <span>{item.notes}</span>
                      </td>
                      <td>{item.category}</td>
                      <td>{item.expiryDate}</td>
                      <td>
                        <span
                          className={`status-badge ${item.status.toLowerCase()}`}
                        >
                          {statusLabels[item.status]}
                        </span>
                      </td>
                      <td>{formatDaysLabel(item.daysUntilExpiry)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <aside className="panel">
            <p className="eyebrow">MVP scope</p>
            <h3>Phase 1 build plan</h3>
            <ul className="check-list">
              <li>Add expiry item form</li>
              <li>Save items in localStorage</li>
              <li>Search and category filter</li>
              <li>Status-based dashboard</li>
              <li>JSON/CSV backup export</li>
              <li>Offline PWA support</li>
            </ul>
          </aside>
        </section>
      </main>

      <nav className="bottom-dock" aria-label="Mobile navigation">
        <a href="#dashboard">Home</a>
        <a href="#items">Items</a>
        <a href="#backup">Backup</a>
      </nav>
    </div>
  );
}

export default App;
