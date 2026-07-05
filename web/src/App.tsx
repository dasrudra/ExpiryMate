import { useEffect, useMemo, useState } from "react";

import "./App.css";
import {
  clearExpiryItems,
  createExpiryItem,
  loadExpiryItems,
  saveExpiryItems,
} from "./services/expiryStorage";
import type { ExpiryItem, ExpiryItemInput, ExpiryStatus } from "./types";
import {
  buildExpirySummary,
  enrichExpiryItem,
  formatDaysLabel,
  sortExpiryItems,
} from "./utils/expiryStatus";

const createIsoDate = (daysFromToday: number): string => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + daysFromToday);

  return date.toISOString().slice(0, 10);
};

const sampleExpiryInputs: ExpiryItemInput[] = [
  {
    title: "Passport Renewal",
    category: "Passport",
    expiryDate: createIsoDate(9),
    notes: "Prepare photos, application form, and previous passport.",
  },
  {
    title: "Laptop Warranty",
    category: "Warranty",
    expiryDate: createIsoDate(28),
    notes: "Check serial number and purchase invoice before warranty ends.",
  },
  {
    title: "Portfolio Domain",
    category: "Subscription",
    expiryDate: createIsoDate(76),
    notes: "Renew before grace period starts.",
  },
  {
    title: "Health Insurance Policy",
    category: "Insurance",
    expiryDate: createIsoDate(-5),
    notes: "Expired recently. Review renewal options.",
  },
];

const statusLabels: Record<ExpiryStatus, string> = {
  Expired: "Expired",
  Urgent: "Urgent",
  Upcoming: "Upcoming",
  Safe: "Safe",
};

function App() {
  const [items, setItems] = useState<ExpiryItem[]>([]);
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);

  useEffect(() => {
    setItems(loadExpiryItems());
    setHasLoadedStorage(true);
  }, []);

  const enrichedItems = useMemo(() => {
    return sortExpiryItems(items.map((item) => enrichExpiryItem(item)));
  }, [items]);

  const summary = useMemo(() => {
    return buildExpirySummary(enrichedItems);
  }, [enrichedItems]);

  const handleLoadSampleData = (): void => {
    const sampleItems = sampleExpiryInputs.map((item) =>
      createExpiryItem(item),
    );

    saveExpiryItems(sampleItems);
    setItems(sampleItems);
  };

  const handleClearLocalData = (): void => {
    clearExpiryItems();
    setItems([]);
  };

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
            No login, no backend, no tracking. Data stays in this browser.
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

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
            <button
              className="primary-action"
              style={{ cursor: "pointer", opacity: 1 }}
              type="button"
              onClick={handleLoadSampleData}
            >
              {items.length === 0 ? "Load sample data" : "Reset sample data"}
            </button>

            <button
              className="primary-action"
              style={{
                background: "var(--glass)",
                color: "var(--ink)",
                cursor: items.length === 0 ? "not-allowed" : "pointer",
                opacity: items.length === 0 ? 0.55 : 1,
              }}
              type="button"
              disabled={items.length === 0}
              onClick={handleClearLocalData}
            >
              Clear local data
            </button>
          </div>
        </section>

        <section className="stats-grid" aria-label="Expiry summary">
          <article className="stat-card danger">
            <span>Expired</span>
            <strong>{summary.expired}</strong>
          </article>
          <article className="stat-card warning">
            <span>Urgent</span>
            <strong>{summary.urgent}</strong>
          </article>
          <article className="stat-card notice">
            <span>Upcoming</span>
            <strong>{summary.upcoming}</strong>
          </article>
          <article className="stat-card success">
            <span>Safe</span>
            <strong>{summary.safe}</strong>
          </article>
        </section>

        <section className="workspace-grid">
          <article className="panel panel-large" id="items">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Browser storage</p>
                <h3>Tracked expiry items</h3>
              </div>
              <span className="count-pill">{summary.total} items</span>
            </div>

            {!hasLoadedStorage ? (
              <p className="hero-copy">Loading local browser data...</p>
            ) : enrichedItems.length === 0 ? (
              <div>
                <p className="hero-copy">
                  No expiry items saved yet. Use the sample data button to test
                  localStorage persistence before we build the real add-item
                  form.
                </p>
                <ul className="check-list">
                  <li>Data will be stored only in this browser</li>
                  <li>Refreshing the page will keep saved items</li>
                  <li>Clearing local data removes the saved test records</li>
                </ul>
              </div>
            ) : (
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
                          <span>{item.notes || "No notes added."}</span>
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
            )}
          </article>

          <aside className="panel">
            <p className="eyebrow">MVP scope</p>
            <h3>Phase 1 build plan</h3>
            <ul className="check-list">
              <li>Connect dashboard to localStorage</li>
              <li>Add expiry item form</li>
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
