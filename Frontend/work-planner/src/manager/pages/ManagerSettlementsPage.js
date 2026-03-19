import { useEffect, useState, useMemo } from "react";
import { getAllTasks, markTaskAsPaid } from "../../api/taskApi";
import { getAllProjects } from "../../api/projectApi";
import "../styles/managerSettlements.css";
import { FaCreditCard, FaUniversity } from "react-icons/fa";
import { SiGooglepay, SiPhonepe, SiPaytm } from "react-icons/si";

const ManagerSettlementsPage = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Payment modal state
  const [payingTask, setPayingTask] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [step, setStep] = useState("SELECT"); // SELECT → REVIEW → PROCESSING → SUCCESS
  const [allProjectTasks, setAllProjectTasks] = useState([]);

  /* ===== Fetch COMPLETED Tasks + Projects ===== */
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [taskRes, projectRes] = await Promise.all([
        getAllTasks(),
        getAllProjects()
      ]);

      const completedTasks = (taskRes || []).filter(
        (task) => task.status === "COMPLETED"
      );

      setTasks(completedTasks);
      setAllProjectTasks(taskRes || []);
      setProjects(projectRes?.data || []);
    } catch {
      setError("Failed to load settlement data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ===== Project → Tasks Map ===== */
  const projectTaskMap = useMemo(() => {
    const map = {};
    allProjectTasks.forEach((task) => {
      if (!map[task.projectId]) {
        map[task.projectId] = [];
      }
      map[task.projectId].push(task);
    });
    return map;
  }, [allProjectTasks]);


  /* ===== Helpers ===== */
  const getProjectCost = (projectId) => {
    const project = projects.find((p) => p.projectId === projectId);
    return project?.cost || 0;
  };

  const getTaskAmount = (task) => {
    const projectTasks = projectTaskMap[task.projectId] || [];
    const totalTasks = projectTasks.length;

    if (totalTasks === 0) return 0;

    const projectCost = getProjectCost(task.projectId);
    return Math.floor(projectCost / totalTasks);
  };

  /* ===== Payment Flow ===== */
  const startPayment = (task) => {
  setPayingTask({
    ...task,
    assignedToUserId:
      task.assignedToUserId || task.assignedTo || ""
  });
  setPaymentMethod("");
  setStep("SELECT");
};

  const confirmPayment = async () => {
    try {
      setStep("PROCESSING");

      const amount = getTaskAmount(payingTask);

      await markTaskAsPaid(payingTask.taskId, amount);

      // refresh backend truth
      await fetchData();

      setStep("SUCCESS");
    } catch (e) {
      setError("Payment failed. Try again.");
      setStep("SELECT");
    }
  };

  const closeModal = () => {
    setPayingTask(null);
    setPaymentMethod("");
    setStep("SELECT");
  };

  return (
    <div className="manager-settlements">
      {/* Header */}
      <div className="page-header">
        <h1>Task Settlements</h1>
        <p>Finalize payments for completed tasks</p>
      </div>

      {loading && <div className="state-box">Loading settlements...</div>}
      {error && <div className="state-box error">{error}</div>}

      {!loading && !error && tasks.length === 0 && (
        <div className="state-box">
          No completed tasks available for settlement.
        </div>
      )}

      {!loading &&
        !error &&
        tasks.map((task) => {
          const amount = getTaskAmount(task);

          return (
            <div key={task.taskId} className="settlement-card">
              <div className="settlement-main">
                <div className="settlement-title">{task.taskName}</div>

                <div className="settlement-subtext">
                  Project: {task.projectId} • Assigned to: {task.assignedToUserId || task.assignedTo}
                </div>

                <div className="settlement-meta">
                  Deadline: {task.deadline}
                </div>

                <div className="settlement-amount">
                  💰 Amount: <strong>₹{amount}</strong>
                </div>
              </div>

              <div className="settlement-action">
                {task.paymentStatus === "PAID" ? (
                  <span className="paid-badge">PAID</span>
                ) : (
                  <button className="btn-primary" onClick={() => startPayment(task)}>
                    Settle Payment
                  </button>
                )}
              </div>
            </div>
          );
        })}

      {/* ===== PAYMENT MODAL ===== */}
      {payingTask && (
        <div className="modal-backdrop">
          <div className="modal-card">
            {step === "SELECT" && (
              <>
                <h3>Select Payment Method</h3>

                <div className="payment-methods">
  <label className="payment-option">
    <input
      type="radio"
      value="UPI"
      checked={paymentMethod === "UPI"}
      onChange={(e) => setPaymentMethod(e.target.value)}
    />
    <span className="icon">
      <SiGooglepay /> <SiPhonepe /> <SiPaytm />
    </span>
    <span>UPI</span>
  </label>

  <label className="payment-option">
    <input
      type="radio"
      value="Card"
      checked={paymentMethod === "Card"}
      onChange={(e) => setPaymentMethod(e.target.value)}
    />
    <span className="icon">
      <FaCreditCard />
    </span>
    <span>Credit / Debit Card</span>
  </label>

  <label className="payment-option">
    <input
      type="radio"
      value="NetBanking"
      checked={paymentMethod === "NetBanking"}
      onChange={(e) => setPaymentMethod(e.target.value)}
    />
    <span className="icon">
      <FaUniversity />
    </span>
    <span>Net Banking</span>
  </label>
</div>


                <div className="modal-actions">
                  <button className="btn-outline" onClick={closeModal}>
                    Cancel
                  </button>
                  <button
                    className="btn-primary"
                    disabled={!paymentMethod}
                    onClick={() => setStep("REVIEW")}
                  >
                    Continue
                  </button>
                </div>
              </>
            )}

            {step === "REVIEW" && (
              <>
                <h3>Review Payment</h3>

                <p><strong>Task:</strong> {payingTask.taskName}</p>
                <p><strong>Employee:</strong> {payingTask.assignedToUserId}</p>
                <p><strong>Method:</strong> {paymentMethod}</p>
                <p>
                  <strong>Amount:</strong> ₹{getTaskAmount(payingTask)}
                </p>

                <div className="modal-actions">
                  <button
                    className="btn-outline"
                    onClick={() => setStep("SELECT")}
                  >
                    Back
                  </button>
                  <button className="btn-primary" onClick={confirmPayment}>
                    Pay Now
                  </button>
                </div>
              </>
            )}

            {step === "PROCESSING" && (
              <>
                <h3>Processing Payment...</h3>
                <p>Please wait while we complete the transaction.</p>
              </>
            )}

            {step === "SUCCESS" && (
              <>
                <h3>✅ Payment Successful</h3>
                <p>Amount has been credited to the employee.</p>

                <div className="modal-actions">
                  <button className="btn-primary" onClick={closeModal}>
                    Done
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerSettlementsPage;
