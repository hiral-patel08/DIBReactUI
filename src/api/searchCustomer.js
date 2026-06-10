import api from "./axiosConfig";

export const searchCustomerApi = async (cifNumber, nationalId, phone) => {
  try {
    const res = await api.get("/flowable-service/customers/search", {
      params: { cifNumber, nationalId, phone },
    });
    return res.data;
  } catch (err) {
    // ✅ Always throw proper Error
    throw new Error(err.message);
  }
};

export const getCustomerObligations = async (cif) => {
  try {
    const res = await api.get(
      `/flowable-service/customer-obligations/cif/${cif}`
    );
    return res.data;
  } catch (err) {
    throw new Error(err.message);
  }
};

// 🔹 List customers (paginated, Spring Page response)
export const getCustomersPaginatedApi = async ({ page = 0, size = 15 } = {}) => {
  try {
    const res = await api.get("/flowable-service/customers", {
      params: { page, size },
    });
    return res.data;
  } catch (err) {
    throw new Error(err.message);
  }
};

export const searchCustomerByNameOrCif = async (fullname, cifNumber) => {
  try {
    const params = {};

    if (fullname) params.fullName = fullname;  
    if (cifNumber) params.cifNumber = cifNumber; 

    const res = await api.get(
      `/flowable-service/customers/search`,
      { params }
    );

    return res.data;
  } catch (err) {
    throw new Error(err.message);
  }
};

// 🔹 Get a single customer by id
export const getCustomerByIdApi = async (id) => {
  try {
    const res = await api.get(`/flowable-service/customers/${id}`);
    return res.data;
  } catch (err) {
    throw new Error(err.message);
  }
};

// 🔹 Create
export const createCustomerApi = async (payload) => {
  try {
    const res = await api.post("/flowable-service/customers", payload);
    return res.data;
  } catch (err) {
    throw new Error(err.message);
  }
};

// 🔹 Update
export const updateCustomerApi = async (id, payload) => {
  try {
    const res = await api.put(`/flowable-service/customers/${id}`, payload);
    return res.data;
  } catch (err) {
    throw new Error(err.message);
  }
};

// 🔹 Delete
export const deleteCustomerApi = async (id) => {
  try {
    const res = await api.delete(`/flowable-service/customers/${id}`);
    return res.data;
  } catch (err) {
    throw new Error(err.message);
  }
};


// 🔹 Get all obligations for a customer by CIF number
export const getCustomerObligationsByCifApi = async (cifNumber) => {
  try {
    const res = await api.get(
      `/flowable-service/customer-obligations/cif/${cifNumber}`
    );
    return res.data;
  } catch (err) {
    throw new Error(err.message);
  }
};

// 🔹 Get a single obligation by id
export const getObligationByIdApi = async (id) => {
  try {
    const res = await api.get(`/flowable-service/customer-obligations/${id}`);
    return res.data;
  } catch (err) {
    throw new Error(err.message);
  }
};

// 🔹 Update an obligation
export const updateObligationApi = async (id, payload) => {
  try {
    const res = await api.put(
      `/flowable-service/customer-obligations/${id}`,
      payload
    );
    return res.data;
  } catch (err) {
    throw new Error(err.message);
  }
};

// 🔹 Delete an obligation
export const deleteObligationApi = async (id) => {
  try {
    const res = await api.delete(
      `/flowable-service/customer-obligations/${id}`
    );
    return res.data;
  } catch (err) {
    throw new Error(err.message);
  }
};
