import { useState } from "react";
import "./index.css";

function App() {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [links, setLinks] = useState([]);
  const [activeTab, setActiveTab] = useState("Home");

  const shortenUrl = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await fetch("https://tinyurlserver-production-15cb5f1c.up.railway.app/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ longUrl: url }),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        alert("URL could not be shortened");
        return;
      }

      setShortUrl(data.shortURL);
      setLinks((prev) => [
        { original: url, short: data.shortURL },
        ...prev,
      ]);
      setUrl("");
    } catch (error) {
      console.error(error);
      alert("Server connection failed");
    } finally {
      setLoading(false);
    }
  };

  const copyLink = async (link) => {
    try {
      await navigator.clipboard.writeText(link);
      alert("Link copied successfully!");
    } catch {
      alert("Copy failed. Please copy manually.");
    }
  };

  const menu = ["Home", "My Links", "QR Codes", "Analytics"];

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">↗</span>
          <span>TinyURL</span>
        </div>

        <p className="menu-label">WORKSPACE</p>

        {menu.map((item, index) => (
          <button
            key={item}
            className={`menu-item ${activeTab === item ? "active" : ""}`}
            onClick={() => setActiveTab(item)}
          >
            <span>{["⌂", "↗", "▦", "▥"][index]}</span>
            {item}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="help-box">
            <span>💡</span>
            <h4>Need help?</h4>
            <p>Create and manage your links easily.</p>
          </div>
          <div className="profile">
            <div className="avatar">U</div>
            <div>
              <strong>My Workspace</strong>
              <small>Free Plan</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <strong>{activeTab}</strong>
          </div>
          <div className="top-right">
            <span className="plan">FREE PLAN</span>
            <div className="avatar">U</div>
          </div>
        </header>

        {activeTab === "Home" && (
          <>
            <section className="welcome">
              <div>
                <span className="eyebrow">YOUR LINK WORKSPACE</span>
                <h1>Short links. Big impact.</h1>
                <p>Make your long URLs short, simple and shareable.</p>
              </div>
                <div className="welcome-icon">🔗</div>
            </section>

            <section className="shortener">
              <div className="section-heading">
                <div>
                  <h2>Create a short link</h2>
                  <p>Paste your destination URL below.</p>
                </div>
                <span className="secure">✓ Secure</span>
              </div>

              <form onSubmit={shortenUrl}>
                <label>Destination URL</label>
                <div className="url-input">
                  <span>🔗</span>
                  <input
                    type="url"
                    placeholder="https://example.com/your-long-url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                  />
                </div>
                <button className="primary-btn" disabled={loading}>
                  {loading ? "Creating..." : "Create Short Link →"}
                </button>
              </form>

              {shortUrl && (
                <div className="result">
                  <div>
                    <small>YOUR SHORT LINK IS READY</small>
                    <a href={shortUrl} target="_blank" rel="noreferrer">
                      {shortUrl}
                    </a>
                  </div>
                  <button onClick={() => copyLink(shortUrl)}>Copy</button>
                </div>
              )}
            </section>

            <section className="stats">
              <div className="stat-card">
                <span>🔗</span>
                <p>Total Links</p>
                <h2>{links.length}</h2>
              </div>
              <div className="stat-card">
                <span>📈</span>
                <p>Total Clicks</p>
                <h2>—</h2>
              </div>
              <div className="stat-card">
                <span>⚡</span>
                <p>Link Status</p>
                <h2>Active</h2>
              </div>
            </section>

            <section className="recent">
              <div className="recent-heading">
                <div>
                  <h2>Recent Links</h2>
                  <p>Your recently created short URLs.</p>
                </div>
                <button onClick={() => setActiveTab("My Links")}>
                  View all →
                </button>
              </div>

              {links.length === 0 ? (
                <div className="empty">
                  <span>🔗</span>
                  <h3>No links yet</h3>
                  <p>Your created links will appear here.</p>
                </div>
              ) : (
                links.slice(0, 5).map((link, index) => (
                  <div className="link-row" key={index}>
                    <div className="link-icon">↗</div>
                    <div className="link-info">
                      <strong>{link.short}</strong>
                      <small>{link.original}</small>
                    </div>
                    <button onClick={() => copyLink(link.short)}>
                      Copy
                    </button>
                  </div>
                ))
              )}
            </section>
          </>
        )}

        {activeTab === "My Links" && (
          <section className="page-section">
            <h1>My Links</h1>
            <p>Manage your recently created URLs.</p>
            {links.length === 0 ? (
              <div className="empty">
                <span>🔗</span>
                <h3>No links created yet</h3>
              </div>
            ) : links.map((link, i) => (
              <div className="link-row" key={i}>
                <div className="link-icon">↗</div>
                <div className="link-info">
                  <strong>{link.short}</strong>
                  <small>{link.original}</small>
                </div>
                <button onClick={() => copyLink(link.short)}>Copy</button>
              </div>
            ))}
          </section>
        )}

        {activeTab === "QR Codes" && (
          <section className="page-section">
            <h1>QR Codes</h1>
            <p>QR code management workspace.</p>
            <div className="empty">
              <span>▦</span>
              <h3>QR Code Generator</h3>
              <p>QR generation requires a QR library or backend endpoint.</p>
            </div>
          </section>
        )}

        {activeTab === "Analytics" && (
          <section className="page-section">
            <h1>Analytics</h1>
            <p>Track the performance of your short links.</p>
            <div className="empty">
              <span>📊</span>
              <h3>Analytics Overview</h3>
              <p>Click statistics require backend analytics data.</p>
            </div>
          </section>
        )}

        <footer>© 2026 TinyURL Clone. Built with React.</footer>
      </main>
    </div>
  );
}

export default App;
