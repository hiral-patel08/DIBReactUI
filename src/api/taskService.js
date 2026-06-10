import api from "./axiosConfig";

export const fetchUserTasks = (
  assignee,
  groups = [],
  status = "active",
  from = 0,
  to = 10
) => {
  console.log(
    `Fetching tasks → username: ${assignee}, groups: ${groups}, status: ${status}`
  );

  let url = "";
  let method = "get";
  let data = null;

  switch (status) {
    case "unassigned-group-tasks":
      url = `/flowable-service/tasks/active/candidate-group`;
      method = "post";
      data = groups; // body
      break;

    case "assigned-active-tasks":
    case "active":
      url = `/flowable-service/tasks/active/assignee/${assignee}`;
      break;

    case "completed":
    case "completed-tasks":
      url = `/flowable-service/historic-tasks/completed/assignee/${assignee}`;
      break;

    case "all":
    case "all-tasks":
      method = "post";
      data = groups;
      url = `/flowable-service/historic-tasks/all`;
      break;

    default:
      // fallback → active
      url = `/flowable-service/tasks/active/assignee/${assignee}`;
  }

  // ✅ GET vs POST handling
  if (method === "post") {
    return api.post(url, data, {
      params: { assignee, from, to },
    });
  }

  return api.get(url, {
    params: { from, to },
  });
};

export const claimTaskAPI = async (assignee, taskId) => {
  try {
    // Encodeg the assignee to handle special characters if any
    console.log("TaskID and Assignee", taskId, assignee)
    const response = await api.post(`/flowable-service/tasks/${taskId}/assignee/${assignee}/claim`);
    return response.data;
  } catch (error) {
    console.error(`Error claiming task ${taskId} for ${assignee}:`, error);
    throw error;
  }
};

export const unclaimTaskAPI = async (taskId) => {
  try {
    console.log("TaskID is", taskId)
    const response = await api.post(`/flowable-service/tasks/${taskId}/unclaim`);
    console.log("response unclaim task API is ", response)
    return response.data;
  } catch (error) {
    console.error(`Error unclaiming task ${taskId}:`, error);
    throw error;
  }
};

export const completeTaskAPI = async (taskId, payload) => {
  try {
    const response = await api.post(
      `/flowable-service/tasks/${taskId}/complete`,
      payload // ✅ directly pass object
    );
    

    return response.data; // ✅ axios uses response.data
  } catch (error) {
    console.error("Error completing task:", error);
    throw error;
  }
};
export const getHistoricTaskById = async (id) => {
  console.log("Start getHistoricTaskById ",id)
  try {
    const response = await api.get(
      `/flowable-service/historic-tasks/${id}`
    );
    
    return response; // ✅ axios uses response.data
  } catch (error) {
    console.error("Error get Historic task:", error);
    throw error;
  }
};

