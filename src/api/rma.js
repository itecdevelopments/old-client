import api from "./index";

export const getRma = async (id) => {
  const res = await api.get(`/rma/${id}`);
  return res.data.data;
};

export const updateRma = async (id, data) => {
  const res = await api.patch(`/rma/${id}`, data);
  return res.data.data;
};

export const getAllRmas = async () => {
  const res = await api.get("/rma");
  return res.data.data;
};
