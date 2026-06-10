import api from "./axiosConfig";

export const startWorkflowApi = async (payload) => {
    let processDefinitionKey = "";

    if (payload.product_type === "Islamic Financing Products") {
        processDefinitionKey = "process_islamic_financial_org";
    } else {
        processDefinitionKey = "process_sme_individual_conventional";
    }

    console.log("Product Type:", payload.product_type);
    console.log("Selected Process:", processDefinitionKey);

    return api.post(
        `/flowable-service/process-instances/start/${processDefinitionKey}`,
        payload
    );
};
