import api from "./axiosConfig";

export const terminateProcessAPI = async (processInstanceId, reason) => {
  const response = await api.post(
    `/flowable-service/process-instances/terminate/${processInstanceId}`,
    {}, // empty body
    {
      params: {
        reason: reason,
      },
    }
  );

  console.log("Terminate response:", response);

  return response.data;
};