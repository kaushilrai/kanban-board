import { useState } from "react";
import KanbanColumn from "./KanbanColumn";
import { updateTaskStatus } from "../../api/taskApi";
import ConfirmReviewModal from "./ConfirmReviewModal";

/*
  EmployeeKanbanBoard
  - Renders three columns and handles drop updates via API
  - onTasksUpdated (parent) is called after a successful status update
  - Adds confirmation when an employee moves a task to UNDER_REVIEW
*/

const EmployeeKanbanBoard = ({ tasks, onTasksUpdated }) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [pending, setPending] = useState(null);

    const handleDropTask = async ({ taskId, from, to }) => {
    try {
      // If moving to review from in-progress, show confirmation
      if (from === "IN_PROGRESS" && to === "UNDER_REVIEW") {
        // find task name from current tasks (fall back to generic text)
        const task = (tasks || []).find((t) => t.taskId === taskId);
        const taskName = task?.taskName || "this task";

        setPending({ taskId, from, to, taskName });
        setShowConfirm(true);
        return;
      }

      // Normal immediate update for other allowed transitions
      let backendStatus = to;
      if (!["NEW", "IN_PROGRESS", "UNDER_REVIEW"].includes(backendStatus)) {
        console.error("Invalid status transition target:", backendStatus);
        return;
      }

      await updateTaskStatus(taskId, backendStatus);
      onTasksUpdated?.();
    } catch (error) {
      console.error("Failed to update task via drag", error);
    }
  };

  const confirmSendToReview = async () => {
    if (!pending) return;
    try {
      await updateTaskStatus(pending.taskId, pending.to);
      setShowConfirm(false);
      setPending(null);
      onTasksUpdated?.();
    } catch (err) {
      console.error("Failed to send to review", err);
      // keep modal open so user can retry or cancel (optionally you could close)
    }
  };

  const cancelSendToReview = () => {
    setShowConfirm(false);
    setPending(null);
  };

  const todoTasks = tasks.filter((task) => task.status === "NEW");
  const inProgressTasks = tasks.filter((task) => task.status === "IN_PROGRESS");
  const inReviewTasks = tasks.filter((task) => task.status === "UNDER_REVIEW");

  return (
    <>
      <div className="kanban-container">
        <KanbanColumn title="To Do" tasks={todoTasks} onDropTask={handleDropTask} />
        <KanbanColumn title="In Progress" tasks={inProgressTasks} onDropTask={handleDropTask} />
        <KanbanColumn title="In Review" tasks={inReviewTasks} onDropTask={handleDropTask} />
      </div>

      <ConfirmReviewModal
        isOpen={showConfirm}
        taskName={pending?.taskName}
        onConfirm={confirmSendToReview}
        onCancel={cancelSendToReview}
      />
    </>
  );
};

export default EmployeeKanbanBoard;
