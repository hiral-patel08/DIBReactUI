import api from "./axiosConfig";

const BASE = "/flowable-service/api/product-checklist";

export const createChecklistApi = (payload) =>
  api.post(BASE, payload);

export const getChecklistByProductApi = (productName) =>
  api.get(`${BASE}/product/${encodeURIComponent(productName)}`);

export const getChecklistByProductPaginatedApi = (
  productName,
  { page = 0, size = 15, sortBy, sortDir, isActive } = {}
) => {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
  });
  if (sortBy) params.append("sortBy", sortBy);
  if (sortDir) params.append("sortDir", sortDir);
  if (isActive !== undefined) params.append("isActive", String(isActive));
  return api.get(
    `${BASE}/product/${encodeURIComponent(productName)}/paginated?${params.toString()}`
  );
};

export const updateChecklistApi = (id, payload) =>
  api.put(`${BASE}/${id}`, payload);

export const deleteChecklistApi = (id) =>
  api.delete(`${BASE}/${id}`);