import api from "./axiosConfig";

// ✅ SAVE / UPDATE DRAFT
export const saveDraftApi = async (payload) => {
  try {
    const response = await api.post("/flowable-service/draft/save", payload);
    return response.data;
  } catch (error) {
    console.error("Save Draft API error:", error.response || error);
    throw error;
  }
};

// ✅ GET DRAFT BY USER
export const getDraftApi = async (userId) => {
  try {
    const response = await api.get(`/flowable-service/draft/user/${userId}`);
    return response.data;
  } catch (error) {
    console.error("Get Draft API error:", error.response || error);
    throw error;
  }
};

// ✅ DELETE DRAFT
export const deleteDraftApi = async (draftId) => {
  try {
    const response = await api.delete(`/flowable-service/draft/${draftId}`);
    return response.data;
  } catch (error) {
    console.error("Delete Draft API error:", error.response || error);
    throw error;
  }
};

export const getAllDraftsApi = async (userId) => {
    try {
        const res = await api.get(`/flowable-service/draft/all/${userId}`);
        return res.data;
    } catch (error) {
        console.error("show all Draft API error:", error.response || error);
        throw error;
      }
  };