import api from "./axiosConfig";

export const submitApplicationApi = (payload) => {
  return api.post(
    "/flowable-service/process-instances/start/process_islamic_financial_org",
    payload
  );
};

export const getPipelineApi = (processDefinitionKey) => {
  return api.get(
    `/flowable-service/process-instances/pipelines/${processDefinitionKey}`
  );
};