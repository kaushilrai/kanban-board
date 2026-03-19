import axios from "axios";

const AI_BASE_URL = process.env.REACT_APP_AI_BASE_URL;

export const getProjectAIInsights = async (payload) => {
  const res = await axios.post(
    `${AI_BASE_URL}/ai/insights/project`,
    payload
  );
  return res.data;
};

export const getEmployeeAIInsights = async (payload) => {
  const res = await axios.post(
    `${AI_BASE_URL}/ai/insights/employee`,
    payload
  );
  return res.data;
};
