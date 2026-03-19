import { useState } from "react";
import "./CreateProjectModal.css";

const CreateProjectModal = ({ isOpen, onClose, onCreate }) => {
  const [projectName, setProjectName] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [deadline, setDeadline] = useState("");
  const [description, setDescription] = useState("");
  const [cost, setCost] = useState("");

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // ✅ Today (disable past dates)
  const today = new Date().toISOString().split("T")[0];

  if (!isOpen) return null;

  /* =========================
     VALIDATION
     ========================= */
  const validate = () => {
    const e = {};

    if (!projectName.trim()) {
      e.projectName = "Project name is required.";
    } else if (projectName.trim().length < 3) {
      e.projectName =
        "Project name must be at least 3 characters.";
    }

    if (!deadline) {
      e.deadline = "Deadline is required.";
    } else if (new Date(deadline) < new Date(today)) {
      e.deadline = "Deadline cannot be in the past.";
    }

    // ✅ Cost mandatory
    if (!cost) {
      e.cost = "Project cost is required.";
    } else if (Number(cost) <= 0) {
      e.cost = "Project cost must be a positive number.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* =========================
     SUBMIT
     ========================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      await onCreate({
        projectName: projectName.trim(),
        priority,
        deadline,
        description: description.trim() || undefined,
        cost: Number(cost)
      });
      handleClose();
    } finally {
      setSubmitting(false);
    }
  };

  /* =========================
     CLOSE & RESET
     ========================= */
  const handleClose = () => {
    setProjectName("");
    setPriority("MEDIUM");
    setDeadline("");
    setDescription("");
    setCost("");
    setErrors({});
    setSubmitting(false);
    onClose();
  };

  /* =========================
     CLEAR ERROR ON CHANGE
     ========================= */
  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card project-modal">
        {/* HEADER */}
        <div className="modal-header">
          <h2>Create Project</h2>
          <button className="close-btn" onClick={handleClose}>
            ×
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="modal-body"
          noValidate
        >
          {/* Project Name */}
          <div className="form-field">
            <label>Project Name *</label>
            <input
              type="text"
              placeholder="Enter project name"
              value={projectName}
              onChange={(e) => {
                setProjectName(e.target.value);
                clearError("projectName");
              }}
            />
            {errors.projectName && (
              <span className="error-text">
                {errors.projectName}
              </span>
            )}
          </div>

          {/* Priority + Deadline */}
          <div className="form-row">
            <div className="form-field">
              <label>Priority *</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div className="form-field">
              <label>Deadline *</label>
              <input
                type="date"
                value={deadline}
                min={today}
                onChange={(e) => {
                  setDeadline(e.target.value);
                  clearError("deadline");
                }}
              />
              {errors.deadline && (
                <span className="error-text">
                  {errors.deadline}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="form-field">
            <label>Description</label>
            <textarea
              rows={3}
              placeholder="Optional short description about the project"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Cost */}
          <div className="form-field">
            <label>Estimated Cost *</label>
            <input
              type="number"
              placeholder="Enter project cost"
              value={cost}
              onChange={(e) => {
                setCost(e.target.value);
                clearError("cost");
              }}
            />
            {errors.cost && (
              <span className="error-text">{errors.cost}</span>
            )}
          </div>

          {/* ACTIONS */}
          <div className="modal-footer">
            <button
              type="button"
              className="btn-outline"
              onClick={handleClose}
              disabled={submitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
            >
              {submitting ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;
