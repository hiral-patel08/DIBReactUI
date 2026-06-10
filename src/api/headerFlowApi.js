import api from "./axiosConfig";

export const getHeaderFlowAPI = async (processInstanceId) => {
  const response = await api.get(
    `/flowable-service/process-diagram/${processInstanceId}`
  );

  console.log("header flow api response:", response);

  return response.data;
};