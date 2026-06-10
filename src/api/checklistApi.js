import api from "./axiosConfig";

export const getChecklist = async (productName, productType, stage) => {
  try {
    const response = await api.get(
      `/flowable-service/api/checklists/${encodeURIComponent(productName)}/${encodeURIComponent(productType)}/${stage}`
    );
    return response.data;
  } catch (error) {
    console.error("Checklist API Error:", error.response || error);
    throw error;
  }
};