import { useState, useEffect } from "react";
import { X } from "lucide-react";

const STATUS_OPTIONS = [
  "Applied",
  "OA Passed",
  "Interview",
  "Offer",
  "Rejected",
];

const INITIAL_STATE = {
  company: "",
  role: "",
  appliedDate: new Date().toISOString().split("T")[0],
  status: "Applied",
  questionsAsked: "",
  whatWentWrong: "",
  whatToImprove: "",
};

export default function ApplicationForm({
  onSubmit,
  editingApp,
  onCancel,
}) {
  const [formData, setFormData] = useState(INITIAL_STATE);

  useEffect(() => {
    if (editingApp) {
      setFormData({
        company: editingApp.company || "",
        role: editingApp.role || "",
        appliedDate: editingApp.appliedDate
          ? new Date(editingApp.appliedDate).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
        status: editingApp.status || "Applied",
        questionsAsked: editingApp.questionsAsked || "",
        whatWentWrong: editingApp.whatWentWrong || "",
        whatToImprove: editingApp.whatToImprove || "",
      });
    } else {
      setFormData(INITIAL_STATE);
    }
  }, [editingApp]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.company.trim() || !formData.role.trim()) return;
    onSubmit(formData);
    if (!editingApp) {
      setFormData(INITIAL_STATE);
    }
  };

  return (
    <form className="app-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h2>{editingApp ? "Edit Application" : "Add New Application"}</h2>
        {editingApp && (
          <button
            type="button"
            className="btn-icon"
            onClick={onCancel}
            title="Cancel edit"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="company">Company *</label>
          <input
            id="company"
            name="company"
            type="text"
            placeholder="e.g., Frigga Cloud Labs"
            value={formData.company}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="role">Role *</label>
          <input
            id="role"
            name="role"
            type="text"
            placeholder="e.g., Full Stack Developer"
            value={formData.role}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="appliedDate">Applied Date</label>
          <input
            id="appliedDate"
            name="appliedDate"
            type="date"
            value={formData.appliedDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="questionsAsked">Questions Asked</label>
        <textarea
          id="questionsAsked"
          name="questionsAsked"
          rows="2"
          placeholder="DSA, system design, or HR questions asked..."
          value={formData.questionsAsked}
          onChange={handleChange}
        />
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="whatWentWrong">What Went Wrong</label>
          <textarea
            id="whatWentWrong"
            name="whatWentWrong"
            rows="2"
            placeholder="Any gaps or mistakes noticed..."
            value={formData.whatWentWrong}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="whatToImprove">What To Improve</label>
          <textarea
            id="whatToImprove"
            name="whatToImprove"
            rows="2"
            placeholder="Topics to revise for next time..."
            value={formData.whatToImprove}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-actions">
        {editingApp && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn-primary">
          {editingApp ? "Update Application" : "Add Application"}
        </button>
      </div>
    </form>
  );
}