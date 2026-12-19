import { Pencil, Trash2, Calendar } from "lucide-react";

const STATUS_CLASS = {
  Applied: "badge-applied",
  "OA Passed": "badge-oa",
  Interview: "badge-interview",
  Offer: "badge-offer",
  Rejected: "badge-rejected",
};

export default function ApplicationCard({ app, onEdit, onDelete }) {
  const formattedDate = app.appliedDate
    ? new Date(app.appliedDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "No date";

  return (
    <div className="app-card">
      <div className="card-header">
        <div>
          <h3 className="card-company">{app.company}</h3>
          <p className="card-role">{app.role}</p>
        </div>
        <span className={`badge ${STATUS_CLASS[app.status] || "badge-applied"}`}>
          {app.status}
        </span>
      </div>

      <div className="card-date">
        <Calendar size={14} />
        <span>Applied: {formattedDate}</span>
      </div>

      {(app.questionsAsked || app.whatWentWrong || app.whatToImprove) && (
        <div className="card-notes">
          {app.questionsAsked && (
            <p>
              <strong>Questions Asked:</strong> {app.questionsAsked}
            </p>
          )}
          {app.whatWentWrong && (
            <p>
              <strong>What Went Wrong:</strong> {app.whatWentWrong}
            </p>
          )}
          {app.whatToImprove && (
            <p>
              <strong>What To Improve:</strong> {app.whatToImprove}
            </p>
          )}
        </div>
      )}

      <div className="card-actions">
        <button
          type="button"
          className="btn-secondary btn-sm"
          onClick={() => onEdit(app)}
        >
          <Pencil size={14} /> Edit
        </button>
        <button
          type="button"
          className="btn-danger btn-sm"
          onClick={() => onDelete(app._id)}
        >
          <Trash2 size={14} /> Delete
        </button>
      </div>
    </div>
  );
}