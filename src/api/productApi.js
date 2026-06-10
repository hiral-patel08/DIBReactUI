import api from "./axiosConfig";

export const getProductsApi = () => {
  return api.get("/flowable-service/products");
};

export const getProductsPaginatedApi = (params = {}) => {
  return api.get("/flowable-service/products", { params });
};

export const createProductApi = (payload) => {
  return api.post("/flowable-service/products", payload);
};

export const updateProductApi = (id, payload) => {
  return api.put(`/flowable-service/products/${id}`, payload);
};

export const deleteProductApi = (id) => {
  return api.delete(`/flowable-service/products/${id}`);
};

// Get product names by product type
export const getProductNamesByTypeApi = async (productType) => {
  try {
    const response = await api.get(
      `/flowable-service/products/product-names`,
      {
        params: {
          productType,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Get Product Names API error:",
      error.response || error
    );
    throw error;
  }
};

// Update process variables
export const updateProcessVariablesApi = async (
  processInstanceId,
  payload
) => {
  try {
    const response = await api.post(
      `/flowable-service/process-instances/${processInstanceId}/variables`,
      payload
    );

    return response.data;
  } catch (error) {
    console.error(
      "Update Process Variables API error:",
      error.response || error
    );
    throw error;
  }
};