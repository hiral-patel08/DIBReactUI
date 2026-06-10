import api from "./axiosConfig";

export const getAuditAPI = async (processInstanceId) => {
    try {
      const response = await api.get(
        `/flowable-service/audit/${processInstanceId}`,
      );
     
      return response.data; 
    } catch (error) {
      console.error("Error to fetch audit api:", error);
      throw error;
    }
  };