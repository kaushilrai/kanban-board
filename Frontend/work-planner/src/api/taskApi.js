import axiosInstance from "./axiosInstance";

// ================= MANAGER =================

// Create task (Manager)
export const createTask = async (payload) => {
  const response = await axiosInstance.post("/tasks", payload);
  return response.data;
};

// Get tasks under a project (Manager)
export const getTasksByProject = async (projectId) => {
  const response = await axiosInstance.get(`/tasks/project/${projectId}`);
  return response.data;
};

// Get tasks under review (Approvals page - Manager)
export const getUnderReviewTasks = async () => {
  const response = await axiosInstance.get("/tasks/under-review");
  return response.data;
};

// Approve task (UNDER_REVIEW → COMPLETED)
export const approveTask = async (taskId) => {
  const response = await axiosInstance.put(`/tasks/${taskId}/approve`);
  return response.data;
};

// Get all tasks (Manager – optional)
export const getAllTasks = async () => {
  const response = await axiosInstance.get("/tasks");
  return response.data;
};

// Pay and mark task as PAID =================
export const markTaskAsPaid = async (taskId, paymentAmount) => {
  await axiosInstance.put(`/tasks/${taskId}/pay`, {
    paymentAmount
  });
};

// ================= EMPLOYEE =================

// Get my tasks (Employee)
export const getMyTasks = async () => {
  const response = await axiosInstance.get("/tasks/my");
  return response.data;
};

// Update task status (Employee)
export const updateTaskStatus = async (taskId, status) => {
  const response = await axiosInstance.put(
    `/tasks/${taskId}/status`,
    { status }
  );
  return response.data;
};


