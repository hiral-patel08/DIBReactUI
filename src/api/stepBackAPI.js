import api from "./axiosConfig";

export const stepBackTaskAPI = async (processInstanceId, currentTask, newTask, payload) => {
    const response = await api.post(
      `/flowable-service/process-instances/modify/${processInstanceId}`,
      payload, // ✅ BODY goes here
      {
        params: {
          currentActivityId: currentTask,
          newActivityId: newTask,
        },
      }
    );
  
    console.log("response step back API is ", response);
  
    return response.data; // ✅ Axios uses .data
  };