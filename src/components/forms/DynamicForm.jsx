"use client";

import { useEffect, useState } from "react";

export default function DynamicForm({ fields, onSubmit, closeModal }) {
  const [values, setValues] = useState({});
  const [selectData, setSelectData] = useState({});
  const [error, setError] = useState("");

  // Load async select options (e.g. regions)
  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      for (const f of fields) {
        if (f.type === "select") {
          // 1) STATIC OPTIONS
          if (f.options) {
            setSelectData((prev) => ({
              ...prev,
              [f.name]: f.options.map((o, i) => ({
                _id: o.value ?? i,
                name: o.label,
                code: "",
                value: o.value,
              })),
            }));
          }

          // 2) LOADER OPTIONS
          if (f.loader) {
            try {
              const res = await f.loader();
              if (!isMounted) return;

              const data =
                res.data?.data?.[f.optionsKey || f.name] ||
                res.data?.[f.optionsKey || f.name] ||
                [];

              setSelectData((prev) => ({
                ...prev,
                [f.name]: data,
              }));
            } catch (err) {
              console.error(`Failed to load options for ${f.name}`, err);
            }
          }
        }
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, [fields]);

  const handleChange = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
  };

  const submit = async () => {
    setError("");

    try {
      const result = await onSubmit(values);

      if (result?.ok === false) {
        setError(result.message || "Failed to submit.");
        return;
      }

      closeModal();
    } catch (err) {
      setError("Unexpected error. Please try again.");
    }
  };

  return (
    <div className="mt-4 space-y-3">
      {fields.map((f) => (
        <div key={f.name} className="space-y-1">
          {f.label && (
            <label className="block text-sm font-medium text-gray-700">
              {f.label}
            </label>
          )}

          {/* TEXT INPUT */}
          {f.type === "text" && (
            <input
              type="text"
              required={f.required}
              placeholder={f.placeholder || f.label}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
              onChange={(e) => handleChange(f.name, e.target.value)}
            />
          )}

          {f.type === "password" && (
            <input
              type="password"
              placeholder={f.placeholder || f.label}
              required={f.required}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              onChange={(e) => handleChange(f.name, e.target.value)}
            />
          )}

          {/* SELECT INPUT */}
          {f.type === "select" && (
            <select
              required={f.required}
              defaultValue=""
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
              onChange={(e) => handleChange(f.name, e.target.value)}
            >
              <option value="" disabled>
                {f.placeholder || `Select ${f.label}`}
              </option>

              {(selectData[f.name] || []).map((o) => (
                <option key={o._id} value={o.value ?? o._id}>
                  {o.name} {o.code ? `(${o.code})` : ""}
                </option>
              ))}
            </select>
          )}
        </div>
      ))}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="button"
        onClick={submit}
        className="mt-3 w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
      >
        Submit
      </button>
    </div>
  );
}
