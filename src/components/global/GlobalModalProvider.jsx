"use client";

import { useState } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { ModalContext } from "./useGlobalModal";
import DynamicForm from "../forms/DynamicForm";

export default function GlobalModalProvider({ children }) {
  const [modal, setModal] = useState({
    open: false,
    type: "info", // 'info' | 'error' | 'success' | 'loading' | 'confirm' | 'form'
    title: "",
    message: "",
    fields: [],
    onSubmit: null,
    onConfirm: null,
    okText: "OK",
    cancelText: "Cancel",
  });

  const openModal = (options) => {
    setModal({
      open: true,
      type: options.type || "info",
      title: options.title || "",
      message: options.message || "",
      fields: options.fields || [],
      onSubmit: options.onSubmit || null,
      onConfirm: options.onConfirm || null,
      okText: options.okText || "OK",
      cancelText: options.cancelText || "Cancel",
    });
  };

  const closeModal = () =>
    setModal((m) => ({
      ...m,
      open: false,
    }));

  return (
    <ModalContext.Provider value={{ openModal, closeModal }}>
      {children}

      <Dialog
        open={modal.open}
        onClose={closeModal}
        className="relative z-50"
      >
        <DialogBackdrop className="fixed inset-0 bg-black/30 backdrop-blur-sm" />

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            {/* Icon */}
            {modal.type === "error" && (
              <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-red-100">
                <ExclamationTriangleIcon className="size-6 text-red-600" />
              </div>
            )}

            {modal.type === "success" && (
              <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-green-100">
                <span className="text-2xl text-green-600">✓</span>
              </div>
            )}

            {modal.type === "loading" && (
              <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-blue-100">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
              </div>
            )}

            {/* Title */}
            <DialogTitle className="text-center text-lg font-semibold text-gray-900">
              {modal.title}
            </DialogTitle>

            {/* Message */}
            {modal.message && (
              <p className="mt-2 text-center text-sm text-gray-600">
                {modal.message}
              </p>
            )}

            {/* Dynamic form */}
            {modal.type === "form" && modal.onSubmit && (
              <DynamicForm
                fields={modal.fields}
                onSubmit={modal.onSubmit}
                closeModal={closeModal}
              />
            )}

            {/* Actions */}
            <div className="mt-5 flex justify-center gap-3">
              {/* Confirm modal buttons */}
              {modal.type === "confirm" && (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      await modal.onConfirm?.();
                      closeModal();
                    }}
                    className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
                  >
                    {modal.okText}
                  </button>

                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-md border bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
                  >
                    {modal.cancelText}
                  </button>
                </>
              )}

              {/* Simple OK button (info/error/success) */}
              {modal.type !== "confirm" &&
                modal.type !== "loading" &&
                modal.type !== "form" && (
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-md bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
                  >
                    {modal.okText}
                  </button>
                )}
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </ModalContext.Provider>
  );
}
