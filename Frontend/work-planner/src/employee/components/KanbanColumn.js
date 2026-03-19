import TaskCard from "./TaskCard";

/*
  KanbanColumn
  - Responsible for mapping title -> status and rendering tasks
  - Validates drag-drop transitions to match backend workflow
*/

const KanbanColumn = ({ title, tasks, onDropTask }) => {
  const getColumnType = () => {
    if (title === "To Do") return "todo";
    if (title === "In Progress") return "progress";
    if (title === "In Review") return "review";
    return "todo";
  };

  const getTargetStatus = () => {
    if (title === "To Do") return "NEW";
    if (title === "In Progress") return "IN_PROGRESS";
    if (title === "In Review") return "UNDER_REVIEW";
    return "NEW";
  };

  const getColumnIcon = () => {
    if (title === "To Do") return "fas fa-clipboard-list";
    if (title === "In Progress") return "fas fa-spinner fa-spin";
    if (title === "In Review") return "fas fa-eye";
    return "fas fa-clipboard-list";
  };

  const getEmptyText = () => {
    if (title === "To Do") return "No new tasks";
    if (title === "In Progress") return "No active tasks";
    if (title === "In Review") return "No tasks under review";
    return "No tasks";
  };

  const columnType = getColumnType();
  const columnIcon = getColumnIcon();
  const emptyText = getEmptyText();

  const handleDragOver = (e) => e.preventDefault();

  const handleDrop = (e) => {
    e.preventDefault();
    const data = e.dataTransfer.getData("application/json");
    if (!data) return;
    const { taskId, status: sourceStatus } = JSON.parse(data);
    const targetStatus = getTargetStatus();

    // Enforce backend workflow transitions:
    // NEW -> IN_PROGRESS, IN_PROGRESS -> UNDER_REVIEW
    const isValid =
      (sourceStatus === "NEW" && targetStatus === "IN_PROGRESS") ||
      (sourceStatus === "IN_PROGRESS" && targetStatus === "UNDER_REVIEW");
    if (!isValid) return;

    onDropTask?.({ taskId, from: sourceStatus, to: targetStatus });
  };

  return (
    <div
      className={`column ${columnType}`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="column-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="column-title">
            <div className="column-icon">
              <i className={columnIcon} aria-hidden />
            </div>
            <div className="column-name">{title}</div>
          </div>
          <div className="column-stats">
            <div className="column-task-count">{tasks.length}</div>
            <div className="tasks-label">Tasks</div>
          </div>
        </div>
      </div>

      <div className="tasks-container">
        {tasks.length === 0 ? (
          <div className="empty-column">
            <i className="fas fa-clipboard-check" aria-hidden />
            <p>{emptyText}</p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.taskId}
              taskId={task.taskId}
              title={task.taskName}
              description={task.description}
              priority={task.priority}
              dueDate={task.deadline}
              status={task.status}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;
