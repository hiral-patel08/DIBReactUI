import api from "./axiosConfig";

export const getProcessDiagramUrl = async (processInstanceId) => {
    try {
        const response = await api.get(
            `/flowable-service/process-instances/process-diagram/${processInstanceId}`,
            {
                responseType: "blob", // This ensures Axios doesn't try to parse it as JSON
                headers: {
                    "Accept": "image/png",
                },
            }
        );
        return response; // If you return the whole response, you need 'response.data' in your component
    } catch (error) {
        console.error("API error:", error);
        throw error;
    }
};