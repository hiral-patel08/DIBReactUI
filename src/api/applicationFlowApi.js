import api from "./axiosConfig";

export const getApplicationFlowData = async (processInstanceId) => {
    try {
        const response = await api.get(
            `/flowable-service/process-diagram/${processInstanceId}`
        );

        const { allStages, activeStages, completedStages } = response.data;

        // extract keys for comparison
        const activeKeys = activeStages.map(a => a.name);
        const completedKeys = completedStages.map(c => c.name);

        const mapped = allStages.map((item, index) => {
            let status = "pending";

            if (completedKeys.includes(item.name)) {
                status = "completed";
            } else if (activeKeys.includes(item.name)) {
                status = "active";
            }

            return {
                id: item.taskDefinitionKey || `${index + 1}`,
                label: item.name,
                status,
            };
        });

        return mapped;

    } catch (error) {
        console.error("Error fetching flow data:", error);
        throw error;
    }
};