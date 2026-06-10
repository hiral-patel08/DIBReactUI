import api from "./axiosConfig";

export const deleteCollateralApi = async (id) => {

  return api.delete(
    `/flowable-service/collaterals/${id}`
  );

};

export const updateCollateralApi = async (
    cifNumber,
    id,
    data
  ) => {
  
    return api.put(
      `/flowable-service/collaterals/${cifNumber}/${id}`,
      data
    );
  
  };