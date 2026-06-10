import api from "./axiosConfig";

// Get dashboard stats for user
export const getDashboardStatsApi = async (assignee) => {
  try {
    const token = localStorage.getItem("token");

    const response = await api.get(
      `/flowable-service/dashboard/users/${assignee}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Dashboard API error:", error.response || error);
    throw error;
  }
};

export const getRecentApplicationsApi = async () => {
  try {
    const response = await api.get(
      `/flowable-service/process-instances/recent`
    );

    return response.data;
  } catch (error) {
    console.error("Recent Applications API error:", error.response || error);
    throw error;
  }
};

export const getPipelineByUserApi = async (processKey) => {
  try {
    const token = localStorage.getItem("token");

    const response = await api.get(
      `/flowable-service/dashboard/pipeline/stages/processes/${processKey}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Pipeline API error:", error.response || error);
    throw error;
  }
};
