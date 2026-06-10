import api from "./axiosConfig";

// ✅ POST
export const addCollateralApi = async (cifId, data) => {
    try {
        const response = await api.post(
            `/flowable-service/collaterals/${cifId}`,
            data
        );

        console.log("Collateral response:", response);

        return response;
    } catch (error) {
        console.error("Collateral API error:", error.response || error);

        throw error;
    }
};

// ✅ GET Collaterals by CIF
export const getCollateralsByCif = async (cifId) => {
    try {
        const response = await api.get(
            `/flowable-service/collaterals/customer/${cifId}`
        );

        console.log("Collaterals fetched:", response.data);

        return response.data;
    } catch (error) {
        console.error("Get Collateral API error:", error.response || error);

        throw error;
    }
};

// ✅ SAVE COLLATERALS USING PROCESS INSTANCE ID
export const saveCollateralDetailsApi = async (
    processInstanceId,
    collateralDetails
) => {
    try {
        const response = await api.get(
            `/flowable-service/collaterals/process-instance/${processInstanceId}`,
            collateralDetails
        );

        console.log("Collateral details saved:", response.data);

        return response.data;
    } catch (error) {
        console.error(
            "Save Collateral Details API error:",
            error.response || error
        );

        throw error;
    }
};