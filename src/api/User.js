import api from "./index";

export const getMe = () => api.get("/users/me");
export const getUsers = () => api.get("/users");
export const createUser = (data) => api.post("/users/signup", data);
export const getUser = (id) => api.get(`/users/${id}`);
export const deleteUser = (id) => api.delete(`/users/${id}`);
export const adminUpdateUser = (id, data) =>
  api.patch(`/users/adminUpdate/${id}`, data);