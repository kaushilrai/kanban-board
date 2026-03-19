import axiosInstance from "./axiosInstance";

// =========================
// PROJECT APIs (Manager)
// =========================

// Get all projects (Manager)
export const getAllProjects = () => {
  return axiosInstance.get("/projects");
};

// Create new project
export const createProject = (payload) => {
  return axiosInstance.post("/projects", payload);
};

// Get employees assigned to a project
export const getProjectAssignments = async (projectId) => {
  const response = await axiosInstance.get(
    `/projects/${projectId}/assignments`
  );
  return response.data;
};

// ✅ NEW: Mark project as completed
export const completeProject = (projectId) => {
  return axiosInstance.put(
    `/projects/${projectId}/complete`
  );
};
