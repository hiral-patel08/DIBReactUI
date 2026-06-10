import api from "./axiosConfig";

export const addProcessVariablesApi = async (processInstanceId, data) => {
    console.log("variables is ",data)
    try {
        const response = await api.post(
            `/flowable-service/process-instances/${processInstanceId}/variables`,
            data,
        );
        console.log("response is ",response)

        return response;
    } catch (error) {
        console.error("Add Variables API error:", error.response || error);
        throw error;
    }
};