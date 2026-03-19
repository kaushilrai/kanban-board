/*
  Small confirmation modal used when employee drags a task to "In Review".
  Re-uses existing modal classes from employeeDashboard.css (modal-backdrop, modal-card).
*/

const ConfirmReviewModal = ({ isOpen, taskName, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="confirm-modal-backdrop" onClick={onCancel}>
       <div className="confirm-modal-container" onClick={(e) => e.stopPropagation()}>
           {/* Header */}
           <div className="confirm-modal-header">
           <i className="fas fa-paper-plane"></i>
           <h2 className="confirm-modal-title">Send task for approval?</h2>
           </div>
           {/* Body */}
           <div className="confirm-modal-body">            
           <div className="confirm-modal-task">
               <span className="task-name">{taskName}</span> task will be sent to your manager for review.
           </div>
           
           <p className="confirm-modal-note">
               Approved tasks appear in the Archived Dashboard.
           </p>
           </div>

           {/* Footer */}
           <div className="confirm-modal-footer ">
           <button className="confirm-modal-btn cancel-btn" onClick={onCancel}>
               Not yet
           </button>
           <button className="confirm-modal-btn confirm-btn" onClick={onConfirm}>
               Send
           </button>
           </div>
       </div>
    </div>
  );
};

export default ConfirmReviewModal;