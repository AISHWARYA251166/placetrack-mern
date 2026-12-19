import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/applications",
});

export const getApplications = async (params = {}) => {
  const { data } = await API.get("/", { params });
  return data;
};

export const createApplication = async (applicationData) => {
  const { data } = await API.post("/", applicationData);
  return data;
};

export const updateApplication = async (id, applicationData) => {
  const { data } = await API.put(`/${id}`, applicationData);
  return data;
};

export const deleteApplication = async (id) => {
  const { data } = await API.delete(`/${id}`);
  return data;
};