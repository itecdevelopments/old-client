"use client";

import { createContext, useContext } from "react";

export const ModalContext = createContext(null);

export const useGlobalModal = () => {
  const ctx = useContext(ModalContext);
  if (!ctx) {
    throw new Error("useGlobalModal must be used inside GlobalModalProvider");
  }
  return ctx;
};
