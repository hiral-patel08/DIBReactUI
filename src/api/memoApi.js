import api from "./axiosConfig";

// ✅ DOWNLOAD LEGAL MEMO
export const downloadLegalMemoApi = async (processInstanceId) => {
  try {
    const response = await api.get(
      `/flowable-service/memo/legal/${processInstanceId}`,
      {
        responseType: "blob", // 🔥 important for file download
        headers: {
          accept: "*/*",
        },
      }
    );

    return response; // return full response (for headers + data)
  } catch (error) {
    console.error("Download Legal Memo API error:", error.response || error);
    throw error;
  }
};

// ✅ DOWNLOAD RCA MEMO
export const downloadRcaMemoApi = async (processInstanceId) => {
    try {
      const response = await api.get(
        `/flowable-service/memo/rca/${processInstanceId}`,
        {
          responseType: "blob", // 🔥 required for file download
          headers: {
            accept: "*/*",
          },
        }
      );
  
      return response; // includes data + headers
    } catch (error) {
      console.error("Download RCA Memo API error:", error.response || error);
      throw error;
    }
  };