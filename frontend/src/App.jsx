import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  Briefcase,
  LayoutDashboard,
  PlusCircle,
  History,
  LogOut,
  Search,
  ArrowLeft,
  Sparkles,
  Trash2,
  Save,
  ExternalLink,
} from "lucide-react";
import "./App.css";

const API = axios.create({ baseURL: "http://localhost:5000/api" });
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("pt_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const STATUSES = ["Applied", "OA Passed", "Interview", "Offer", "Rejected"];
const CATEGORIES = ["DSA", "System Design", "HR", "Core CS", "Other"];

const emptyNewApp = {
  company: "",
  role: "",
  ctc: "",
  location: "",
  jobLink: "",
  appliedDate: new Date().toISOString().split("T")[0],
  status: "Applied",
};

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pt_user"));
    } catch {
      return null;
    }
  });
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState("dashboard"); // dashboard | new | history | detail
  const [apps, setApps] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [newApp, setNewApp] = useState(emptyNewApp);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  // Question & Feedback state in Detail View
  const [newQ, setNewQ] = useState({ question: "", category: "DSA" });
  const [aiLoadingId, setAiLoadingId] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const fetchApps = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== "All") params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const { data } = await API.get("/applications", { params });
      setApps(data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    } finally {
      setLoading(false);
    }
  }, [user, statusFilter, search]);

  useEffect(() => {
    fetchApps();
  }, [fetchApps]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await API.post(endpoint, authForm);
      localStorage.setItem("pt_token", data.token);
      localStorage.setItem("pt_user", JSON.stringify(data.user));
      setUser(data.user);
      setAuthForm({ name: "", email: "", password: "" });
      setTab("dashboard");
    } catch (err) {
      setAuthError(err.response?.data?.message || "Authentication failed.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("pt_token");
    localStorage.removeItem("pt_user");
    setUser(null);
    setApps([]);
    setSelectedApp(null);
  };

  const handleCreateApp = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post("/applications", newApp);
      setNewApp(emptyNewApp);
      await fetchApps();
      setSelectedApp(data);
      setTab("detail");
      showToast("Application added!");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to add application");
    }
  };

  const saveSelectedApp = async (updatedFields) => {
    const merged = { ...selectedApp, ...updatedFields };
    setSelectedApp(merged);
    try {
      const { data } = await API.put(`/applications/${selectedApp._id}`, merged);
      setSelectedApp(data);
      setApps((prev) => prev.map((a) => (a._id === data._id ? data : a)));
      showToast("Saved!");
    } catch {
      showToast("Save failed");
    }
  };

  const handleDeleteApp = async (id) => {
    if (!window.confirm("Delete this application permanently?")) return;
    await API.delete(`/applications/${id}`);
    setApps((prev) => prev.filter((a) => a._id !== id));
    if (selectedApp?._id === id) {
      setSelectedApp(null);
      setTab("history");
    }
    showToast("Application deleted");
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!newQ.question.trim()) return;
    const updatedQuestions = [
      ...(selectedApp.questionsAsked || []),
      { question: newQ.question.trim(), category: newQ.category, aiAnswer: "", myAnswer: "" },
    ];
    setNewQ({ question: "", category: "DSA" });
    await saveSelectedApp({ questionsAsked: updatedQuestions });
  };

  const handleDeleteQuestion = async (idx) => {
    const updatedQuestions = selectedApp.questionsAsked.filter((_, i) => i !== idx);
    await saveSelectedApp({ questionsAsked: updatedQuestions });
  };

  const handleAskAI = async (idx, qObj) => {
    setAiLoadingId(idx);
    try {
      const { data } = await API.post("/ai/answer", {
        question: qObj.question,
        category: qObj.category,
        company: selectedApp.company,
        role: selectedApp.role,
      });
      const updatedQuestions = selectedApp.questionsAsked.map((q, i) =>
        i === idx ? { ...q, aiAnswer: data.answer } : q
      );
      await saveSelectedApp({ questionsAsked: updatedQuestions });
      showToast("AI answer saved!");
    } catch {
      showToast("Could not fetch AI answer");
    } finally {
      setAiLoadingId(null);
    }
  };

  // --- LOGIN / REGISTER SCREEN ---
  if (!user) {
    return (
      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="brand" style={{ justifyContent: "center", marginBottom: "1rem" }}>
            <Briefcase size={30} color="#2563eb" />
            <h1>PlaceTrack</h1>
          </div>
          <p className="subtitle" style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            {authMode === "login"
              ? "Sign in to track your placements"
              : "Create your free PlaceTrack account"}
          </p>

          {authError && <div className="error-box">{authError}</div>}

          <form onSubmit={handleAuth} className="stack">
            {authMode === "register" && (
              <input
                type="text"
                placeholder="Full Name"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                required
              />
            )}
            <input
              type="email"
              placeholder="Email Address"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              required
            />
            <button type="submit" className="btn-primary full-w">
              {authMode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <p className="auth-switch">
            {authMode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setAuthError("");
              }}
            >
              {authMode === "login" ? "Register" : "Login"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // --- STATS ---
  const countStatus = (s) => apps.filter((a) => a.status === s).length;

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand" style={{ marginBottom: "1.75rem" }}>
          <Briefcase size={24} color="#2563eb" />
          <h2>PlaceTrack</h2>
        </div>

        <nav className="nav">
          <button
            className={tab === "dashboard" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("dashboard")}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button
            className={tab === "new" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("new")}
          >
            <PlusCircle size={18} /> New Application
          </button>
          <button
            className={tab === "history" || tab === "detail" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("history")}
          >
            <History size={18} /> History ({apps.length})
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>
          <button className="btn-secondary full-w" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main">
        {toast && <div className="toast">{toast}</div>}

        {/* DASHBOARD */}
        {tab === "dashboard" && (
          <div>
            <h1>Dashboard</h1>
            <p className="subtitle" style={{ marginBottom: "1.5rem" }}>
              Overview of your placement progress
            </p>

            <div className="stats-grid">
              <div className="stat-card"><span>Total Applied</span><h2>{apps.length}</h2></div>
              <div className="stat-card"><span>OA Passed</span><h2>{countStatus("OA Passed")}</h2></div>
              <div className="stat-card"><span>Interviews</span><h2>{countStatus("Interview")}</h2></div>
              <div className="stat-card offer"><span>Offers</span><h2>{countStatus("Offer")}</h2></div>
              <div className="stat-card rejected"><span>Rejected</span><h2>{countStatus("Rejected")}</h2></div>
            </div>

            <div className="panel" style={{ marginTop: "1.5rem" }}>
              <div className="panel-head">
                <h3>Recent Applications</h3>
                <button className="btn-primary btn-sm" onClick={() => setTab("new")}>
                  + New Application
                </button>
              </div>
              {apps.length === 0 ? (
                <p className="muted">No applications yet. Click "New Application" to add one.</p>
              ) : (
                <div className="history-list">
                  {apps.slice(0, 5).map((a) => (
                    <div
                      key={a._id}
                      className="history-row"
                      onClick={() => {
                        setSelectedApp(a);
                        setTab("detail");
                      }}
                    >
                      <div>
                        <strong>{a.company}</strong> — {a.role}
                        <div className="muted small">
                          {a.location || "Location N/A"} • {a.ctc || "CTC N/A"}
                        </div>
                      </div>
                      <span className={`badge b-${a.status.toLowerCase().replace(" ", "-")}`}>
                        {a.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* NEW APPLICATION */}
        {tab === "new" && (
          <div>
            <h1>New Application</h1>
            <p className="subtitle" style={{ marginBottom: "1.5rem" }}>
              Log a company you applied to
            </p>

            <form className="panel" onSubmit={handleCreateApp}>
              <div className="form-grid">
                <label>
                  Company *
                  <input
                    required
                    value={newApp.company}
                    onChange={(e) => setNewApp({ ...newApp, company: e.target.value })}
                    placeholder="e.g., Frigga Cloud Labs"
                  />
                </label>
                <label>
                  Role *
                  <input
                    required
                    value={newApp.role}
                    onChange={(e) => setNewApp({ ...newApp, role: e.target.value })}
                    placeholder="e.g., Software Engineer"
                  />
                </label>
                <label>
                  CTC / Package
                  <input
                    value={newApp.ctc}
                    onChange={(e) => setNewApp({ ...newApp, ctc: e.target.value })}
                    placeholder="e.g., 12 LPA"
                  />
                </label>
                <label>
                  Location
                  <input
                    value={newApp.location}
                    onChange={(e) => setNewApp({ ...newApp, location: e.target.value })}
                    placeholder="e.g., Bengaluru / Remote"
                  />
                </label>
                <label>
                  Applied Date
                  <input
                    type="date"
                    value={newApp.appliedDate}
                    onChange={(e) => setNewApp({ ...newApp, appliedDate: e.target.value })}
                  />
                </label>
                <label>
                  Status
                  <select
                    value={newApp.status}
                    onChange={(e) => setNewApp({ ...newApp, status: e.target.value })}
                  >
                    {STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label style={{ marginTop: "0.75rem", display: "block" }}>
                Job Link
                <input
                  style={{ width: "100%", marginTop: "0.3rem" }}
                  value={newApp.jobLink}
                  onChange={(e) => setNewApp({ ...newApp, jobLink: e.target.value })}
                  placeholder="https://..."
                />
              </label>
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
                <button type="submit" className="btn-primary">
                  Save & Open Details
                </button>
              </div>
            </form>
          </div>
        )}

        {/* HISTORY */}
        {tab === "history" && (
          <div>
            <h1>Application History</h1>
            <p className="subtitle" style={{ marginBottom: "1rem" }}>
              Click any company to update status, write feedback, or track questions with AI
            </p>

            <div className="filter-bar">
              <div className="search-wrap">
                <Search size={16} />
                <input
                  placeholder="Search company or role..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            {loading ? (
              <p className="muted">Loading...</p>
            ) : apps.length === 0 ? (
              <p className="panel muted">No matching applications found.</p>
            ) : (
              <div className="history-list">
                {apps.map((a) => (
                  <div
                    key={a._id}
                    className="history-row"
                    onClick={() => {
                      setSelectedApp(a);
                      setTab("detail");
                    }}
                  >
                    <div>
                      <strong>{a.company}</strong> — {a.role}
                      <div className="muted small">
                        Applied: {new Date(a.appliedDate).toLocaleDateString()} •{" "}
                        {a.questionsAsked?.length || 0} question(s) logged
                      </div>
                    </div>
                    <span className={`badge b-${a.status.toLowerCase().replace(" ", "-")}`}>
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* COMPANY DETAIL VIEW */}
        {tab === "detail" && selectedApp && (
          <div>
            <button className="btn-secondary btn-sm" onClick={() => setTab("history")}>
              <ArrowLeft size={15} /> Back to History
            </button>

            <div className="detail-head" style={{ marginTop: "1rem" }}>
              <div>
                <h1>{selectedApp.company}</h1>
                <p className="subtitle">
                  {selectedApp.role} {selectedApp.ctc && `• ${selectedApp.ctc}`}{" "}
                  {selectedApp.location && `• ${selectedApp.location}`}
                </p>
                {selectedApp.jobLink && (
                  <a
                    href={selectedApp.jobLink}
                    target="_blank"
                    rel="noreferrer"
                    className="job-link"
                  >
                    Job Posting <ExternalLink size={13} />
                  </a>
                )}
              </div>

              <div className="detail-actions">
                <select
                  value={selectedApp.status}
                  onChange={(e) => saveSelectedApp({ status: e.target.value })}
                >
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <button
                  className="btn-danger btn-sm"
                  onClick={() => handleDeleteApp(selectedApp._id)}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </div>

            {/* Feedback Form */}
            <div className="panel" style={{ marginTop: "1.25rem" }}>
              <h3>Feedback & Self-Review</h3>
              <div className="form-grid" style={{ marginTop: "0.75rem" }}>
                <label>
                  What Went Wrong
                  <textarea
                    rows="3"
                    value={selectedApp.whatWentWrong || ""}
                    onChange={(e) =>
                      setSelectedApp({ ...selectedApp, whatWentWrong: e.target.value })
                    }
                    placeholder="Mistakes or weak spots..."
                  />
                </label>
                <label>
                  What To Improve
                  <textarea
                    rows="3"
                    value={selectedApp.whatToImprove || ""}
                    onChange={(e) =>
                      setSelectedApp({ ...selectedApp, whatToImprove: e.target.value })
                    }
                    placeholder="Topics to revise..."
                  />
                </label>
              </div>
              <label style={{ display: "block", marginTop: "0.75rem" }}>
                General Notes / Interview Experience
                <textarea
                  rows="2"
                  style={{ width: "100%", marginTop: "0.3rem" }}
                  value={selectedApp.generalFeedback || ""}
                  onChange={(e) =>
                    setSelectedApp({ ...selectedApp, generalFeedback: e.target.value })
                  }
                  placeholder="Rounds, interviewer vibe, overall feedback..."
                />
              </label>
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.75rem" }}>
                <button
                  className="btn-primary btn-sm"
                  onClick={() =>
                    saveSelectedApp({
                      whatWentWrong: selectedApp.whatWentWrong,
                      whatToImprove: selectedApp.whatToImprove,
                      generalFeedback: selectedApp.generalFeedback,
                    })
                  }
                >
                  <Save size={14} /> Save Feedback
                </button>
              </div>
            </div>

            {/* Questions Asked & Ask AI */}
            <div className="panel" style={{ marginTop: "1.25rem" }}>
              <h3>Questions Asked & AI Answers</h3>

              <form onSubmit={handleAddQuestion} className="q-form">
                <input
                  placeholder="Add a question asked in the OA/interview..."
                  value={newQ.question}
                  onChange={(e) => setNewQ({ ...newQ, question: e.target.value })}
                />
                <select
                  value={newQ.category}
                  onChange={(e) => setNewQ({ ...newQ, category: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <button type="submit" className="btn-primary btn-sm">
                  + Add Question
                </button>
              </form>

              {(selectedApp.questionsAsked || []).length === 0 ? (
                <p className="muted" style={{ marginTop: "0.75rem" }}>
                  No questions logged yet. Add one above and click "Ask AI" to save an answer!
                </p>
              ) : (
                <div className="q-list">
                  {selectedApp.questionsAsked.map((q, idx) => (
                    <div key={idx} className="q-card">
                      <div className="q-head">
                        <div>
                          <span className="q-cat">{q.category}</span>
                          <strong>{q.question}</strong>
                        </div>
                        <div style={{ display: "flex", gap: "0.4rem" }}>
                          <button
                            type="button"
                            className="btn-ai btn-sm"
                            disabled={aiLoadingId === idx}
                            onClick={() => handleAskAI(idx, q)}
                          >
                            <Sparkles size={14} />{" "}
                            {aiLoadingId === idx ? "Thinking..." : "Ask AI"}
                          </button>
                          <button
                            type="button"
                            className="btn-danger btn-sm"
                            onClick={() => handleDeleteQuestion(idx)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows="3"
                        className="q-answer"
                        placeholder="Saved AI answer or your own notes will appear here..."
                        value={q.aiAnswer || ""}
                        onChange={(e) => {
                          const copy = [...selectedApp.questionsAsked];
                          copy[idx] = { ...copy[idx], aiAnswer: e.target.value };
                          setSelectedApp({ ...selectedApp, questionsAsked: copy });
                        }}
                      />
                      <div style={{ display: "flex", justifyContent: "flex-end" }}>
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() =>
                            saveSelectedApp({ questionsAsked: selectedApp.questionsAsked })
                          }
                        >
                          <Save size={13} /> Save Answer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}