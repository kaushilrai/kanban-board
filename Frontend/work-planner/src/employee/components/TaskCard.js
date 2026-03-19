/*
  TaskCard - small, reusable presentational component
  - readOnly prop disables dragging
  - ensures safe access to priority/dueDate
*/

const TaskCard = ({
  title,
  description,
  priority,
  dueDate,
  status,
  paymentStatus,
  paymentAmount,
  readOnly = false,
  taskId,
}) => {
  // Default display for dates
  let dueDisplay = "No deadline set";
  let isOverdue = false;

  if (dueDate) {
    const due = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueOnly = new Date(due.getFullYear(), due.getMonth(), due.getDate());
    isOverdue = dueOnly < today;

    dueDisplay = due.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  const handleDragStart = (e) => {
    const payload = { taskId, status };
    e.dataTransfer.setData("application/json", JSON.stringify(payload));
    e.dataTransfer.effectAllowed = "move";
  };

  const priorityStr = (priority || "").toString().toLowerCase();

  return (
    <div
      className="task-card"
      draggable={!readOnly}
      onDragStart={handleDragStart}
      data-priority={priorityStr}
    >
      <div className="task-header">
        <div className="task-title">{title}</div>
        <div className={`task-priority priority-${priorityStr}`}>
          {priority || ""}
        </div>
      </div>

      <div className="task-description-preview">{description || ""}</div>

      <div className="task-footer">
        {readOnly && status === "COMPLETED" ? (
          <div className="task-payment">
            {paymentStatus === "PAID" ? (
              <>
                <i className="fas fa-circle-check" aria-hidden="true" />{" "}
                Paid ₹{paymentAmount}
              </>
            ) : (
              <>
                <i className="fas fa-clock" aria-hidden="true" />{" "}
                Payment Pending
              </>
            )}
          </div>
        ) : (
          <div className={`task-deadline ${isOverdue ? "overdue" : ""}`}>
            <i className="fas fa-calendar-alt" aria-hidden /> {dueDisplay}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
