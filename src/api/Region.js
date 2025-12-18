import api from "./index";
export const getRegions = () => api.get("/customers/region");
export const createRegion = (payload) =>
  api.post("/customers/createRegion", payload);

