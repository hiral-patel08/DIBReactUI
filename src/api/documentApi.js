import api from "./axiosConfig";

// Upload document
export const uploadDocumentApi = async (file, documentTypeId, label, description) => {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("documentTypeId", documentTypeId);
  formData.append("label", label);
  formData.append("description", description || "");

  try {
    const response = await api.post(
      "/flowable-service/documents/upload",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    console.log("upload document response ", response)

    return response.data; // ✅ return only data

  } catch (error) {
    console.error("Upload API error:", error.response || error);
    throw error; // ✅ important so caller knows it failed
  }
};

export const addDocumentMetadataBulkApi = (documentId, metadata) => {
  console.log("metadata is", metadata)
  if (!metadata || !metadata.value) {
    throw new Error("Required metadata fields are missing");
  }

  // const fullname = getAuthenticatedUser();

  return api.post(
    `/flowable-service/documents/documents/${documentId}/metadata/bulk`,
    {
      processInstanceId: metadata.value,
      status: metadata.status,
      uploadedBy: metadata.uploadedBy,
    }
  );
};

export const getDocumentsByProcessId = async (processInstanceId) => {
  try {
    const response = await api.get(`/flowable-service/documents/by-process/${processInstanceId}/with-files`, {
      headers: {
        'accept': '*/*'
      }
    });
    return response.data; // This returns the list of documents with their versions
  } catch (error) {
    console.error("Error fetching document list:", error.response || error);
    throw error;
  }
};

export const addDocumentFileApi = async (documentId, file, comment = "") => {
  const formData = new FormData();
  formData.append("file", file);
  console.log("documentId is ", documentId)
  try {
    const response = await api.post(`/flowable-service/documents/${documentId}/files`,
      formData,
      {
        params: {
          actionName: "replace",
          comment: comment || "New file added",
        },
        headers: {
          accept: "*/*",
          "Content-Type": "multipart/form-data",
        },
      }
    );

    console.log("add document file response:", response);

    return response.data;
  } catch (error) {
    console.error("Add Document File API error:", error.response || error);
    throw error;
  }
};

export const downloadDocumentFileApi = async (documentId, fileId) => {
  try {
    const response = await api.get(
      `/flowable-service/documents/${documentId}/files/${fileId}/download`,
      {
        responseType: "blob",
        headers: {
          Accept: "*/*", // ✅ CRITICAL FIX
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Download API error:", error.response || error);
    throw error;
  }
};

// Submit OCR for a document
export const submitOcrApi = async (documentId) => {
  try {
    const response = await api.post(
      `/flowable-service/documents/${documentId}/ocr`,
      null, // body is empty
    );

    console.log("OCR API response:", response);

    return response.data;
  } catch (error) {
    console.error("OCR API error:", error.response || error);
    throw error;
  }
};

export const openOcrFileApi = async (documentId, fileId) => {
  try {
    const response = await api.get(
      `/flowable-service/documents/${documentId}/files/${fileId}/ocr-full`,
      {
        headers: {
          Accept: "*/*",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Open OCR API error:", error.response || error);
    throw error;
  }
};

// Get checklist by product name (e.g., Term Loan)
export const getChecklistByProductApi = async (productName) => {
  if (!productName) {
    throw new Error("Product name is required");
  }

  try {
    const response = await api.get(
      `/flowable-service/api/product-checklist/product/${encodeURIComponent(productName.trim())}`
    );

    return response.data;
  } catch (error) {
    console.error("Checklist API error:", error.response || error);
    throw error;
  }
};


export const addDocumentCommentApi = async (documentId, comment, commentBy) => {
  if (!documentId) throw new Error("Document ID is required");
  if (!comment?.trim()) throw new Error("Comment text is required");

  try {
    const text = JSON.stringify({
      comment: comment.trim(),
      comment_by: commentBy
    });

    const response = await api.post(
      `/flowable-service/documents/${documentId}/comments`,
      null,
      {
        params: { text }, // ✅ send as query param
      }
    );

    return response.data;

  } catch (error) {
    // Extract meaningful error message
    const message =
      error.response?.data?.message ||
      error.message ||
      "Failed to add comment";

    console.error("Add Comment API error:", error.response || error);

    // Re-throw clean error for UI
    throw new Error(message);
  }
};

export const getDocumentCommentsApi = async (
  documentId,
  page = 1,
  pageSize = 10
) => {
  if (!documentId) throw new Error("Document ID is required");

  try {
    const response = await api.get(
      `/flowable-service/documents/${documentId}/comments`,
      {
        params: {
          page,
          pageSize,
        },
        headers: {
          accept: "*/*",
        },
      }
    );

    return response.data;

  } catch (error) {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Failed to fetch comments";

    console.error("Get Comments API error:", error.response || error);

    throw new Error(message);
  }
};

// GET /flowable-service/documents?limit=&offset=
export const getDocumentsListApi = async (page = 1, size = 30) => {
  try {
    const response = await api.get(`/flowable-service/documents`, {
      params: { page, size }
    });
    console.log("response is ", response)
    return response.data;
  } catch (error) {
    console.error("Get Documents List API error:", error.response || error);
    throw error;
  }
};

// Send document via email (Dispatch)
export const dispatchDocumentApi = async (documentId, fileId) => {
  try {
    const response = await api.post(
      `/flowable-service/documents/${documentId}/files/${fileId}/send-email`,
      null,
      {
        headers: {
          accept: "*/*",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Dispatch API error:", error.response || error);
    throw error;
  }
};

export const updateDocumentsMetadataApi = async (documentId, payload) => {
  try {
    const response = await api.put(
      `/flowable-service/documents/${documentId}/metadata/bulk-update`,
      payload,
    );

    console.log("Status update response:", response);
    return response.data;

  } catch (error) {
    console.error("Update Status API error:", error.response || error);
    throw error;
  }
};

// Send reminder
export const sendReminderApi = async (documentId, fileId) => {
  try {
    const response = await api.post(
      `/flowable-service/documents/${documentId}/files/${fileId}/send-reminder`,
      null,
      {
        headers: {
          accept: "*/*",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Reminder API error:", error.response || error);
    throw error;
  }
};