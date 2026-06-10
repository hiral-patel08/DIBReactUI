import api from "./axiosConfig";

export const getActiveProcesses = (
  from = 0,
  to = 100,
  username = "",
  status = "active"
) => {
  let url = "";

  if (status === "active") {
    url = `/flowable-service/process-instances/${status}/initiator/${username}`;
  } else if (status === "completed" || status === "all") {
    url = `/flowable-service/historical-process-instances/${status}/initiator/${username}`;
  }

  return api.get(url, {
    params: { from, to },
  });
};

export const processInstanceDetails = (processInstanceId) => {
  return api.get(
    `/flowable-service/loan-applications/process-instance/${processInstanceId}`
  );
};