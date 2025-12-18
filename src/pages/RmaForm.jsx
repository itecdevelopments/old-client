import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getRma, updateRma } from "../api/rma";
import Loader from "../components/Loader";
import { useGlobalModal } from "../components/global/useGlobalModal";

const empty = (v) => (v === null || v === undefined || v === "-" ? "" : v);

export default function RmaForm() {
  const { id } = useParams();
  const { openModal } = useGlobalModal();

  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);

  /* ============================================================
      REQUIRED EDITABLE FIELDS
  ============================================================ */
  const requiredFields = [
    "RmaNo",
    "Date",
    "EngineerName",
    "AddressLocation",

    "MachineModelNo",
    "MachineSerialNo",
    "InkSolvent",
    "HeadSerialNo",
    "InstallationDate",
    "JetRunningHours",
    "Environment",

    "FaultyItemPartNo",
    "PartDescription",
    "FaultCode",
    "ItemSerialOld",
    "ItemSerialNew",
    "DetailedFaultDescription",

    "ItecInvoiceNo",
    "WorkOrderNo",
    "FaultyItemReceivedDate",

    "ApprovedBy",
    "ApprovedSignature",
    "ReceivedBy",
    "ReceivedSignature",
    "EngineerSignature",

    "status",
  ];

  const isMissing = (field) =>
    requiredFields.includes(field) &&
    (!form[field] || form[field].trim() === "");

  const validateForm = () => {
    return requiredFields.filter((f) => isMissing(f));
  };

  /* ============================================================
      FETCH RMA
  ============================================================ */
  useEffect(() => {
    setLoading(true);

    getRma(id)
      .then((res) => {
        const data = res?.data?.data || res?.data || res;

        const protectedRefs = ["Customer", "region", "engineer", "serviceReport"];

        const safe = {};
        for (let key in data) {
          safe[key] = protectedRefs.includes(key) ? data[key] : empty(data[key]);
        }

        setForm(safe);
        setLoading(false);
      })
      .catch(() => {
        openModal({
          type: "error",
          title: "Error",
          message: "Failed to load RMA",
        });
        setLoading(false);
      });
  }, [id]);

  /* ============================================================
      FORM INPUT CHANGE
  ============================================================ */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  /* ============================================================
      FORM SUBMIT — WITH MODALS
  ============================================================ */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const missing = validateForm();
    if (missing.length > 0) {
      openModal({
        type: "error",
        title: "Missing Required Fields",
        message: "Please fill all required fields before saving.",
      });
      return;
    }

    const payload = { ...form };
    delete payload.Customer;
    delete payload.region;
    delete payload.engineer;
    delete payload.serviceReport;

    openModal({
      type: "loading",
      title: "Saving RMA...",
      message: "Please wait while your changes are being saved.",
    });

    try {
      await updateRma(id, payload);

      openModal({
        type: "success",
        title: "RMA Updated",
        message: "The RMA has been successfully updated.",
      });
    } catch (err) {
      openModal({
        type: "error",
        title: "Update Failed",
        message: err?.response?.data?.message || "Could not update RMA.",
      });
    }
  };

  /* ============================================================
      RENDER
  ============================================================ */
  if (loading) return <Loader />;

  return (
    <div className="max-w-3xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">RMA Form</h2>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* ============================================================
            LINKED RECORDS
        ============================================================ */}
        <div className="p-4 border rounded-lg bg-gray-50">
          <h3 className="font-bold mb-3">Linked Records</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Customer</label>
              <input className="input bg-gray-100" disabled value={form.Customer?.name || "N/A"} />
            </div>

            <div>
              <label className="label">Region</label>
              <input className="input bg-gray-100" disabled value={form.region?.name || "N/A"} />
            </div>

            <div>
              <label className="label">Engineer ID</label>
              <input className="input bg-gray-100" disabled value={form.engineer?.username || "N/A"} />
            </div>
            <div>
              <label className="label">Engineer Name</label>
              <input className="input bg-gray-100" disabled value={form.engineer?.name || "N/A"} />
            </div>
            <div>
              <label className="label">Service Report</label>
              <input className="input bg-gray-100" disabled value={form.serviceReport?.SerialReportNumber || "N/A"} />
            </div>
            <div>
              <label className="label">RMA Number</label>
              <input className="input bg-gray-100" disabled value={form.RmaNo || "N/A"} />
            </div>
            
          </div>
        </div>

        {/* ============================================================
            BASIC INFO
        ============================================================ */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            ["Date", "RMA Date"],
            ["AddressLocation", "Customer Address"],
          ].map(([name, label]) => (
            <div key={name}>
              <label className="label">{label}</label>
              <input
                name={name}
                value={form[name]}
                onChange={handleChange}
                className={`input ${isMissing(name) ? "border-red-500" : ""}`}
              />
            </div>
          ))}
        </div>

        {/* ============================================================
            MACHINE INFO
        ============================================================ */}
        <div className="p-4 border rounded-lg bg-white shadow-sm">
          <h3 className="font-bold text-lg mb-3">Machine Information</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              ["MachineModelNo", "Machine Model"],
              ["MachineSerialNo", "Machine Serial Number"],
              ["InkSolvent", "Ink / Solvent"],
              ["HeadSerialNo", "Printhead Serial Number"],
              ["InstallationDate", "Installation Date"],
              ["JetRunningHours", "Jet Running Hours"],
              ["Environment", "Environment"],
            ].map(([name, label]) => (
              <div key={name}>
                <label className="label">{label}</label>
                <input
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  className={`input ${isMissing(name) ? "border-red-500" : ""}`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* ============================================================
            FAULT INFO
        ============================================================ */}
        <div className="p-4 border rounded-lg bg-white shadow-sm">
          <h3 className="font-bold text-lg mb-3">Fault Information</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              ["FaultyItemPartNo", "Faulty Item Part No"],
              ["PartDescription", "Faulty Item Description"],
              ["FaultCode", "Fault Code"],
              ["ItemSerialOld", "Old Item Serial Number"],
              ["ItemSerialNew", "New Item Serial Number"],
            ].map(([name, label]) => (
              <div key={name}>
                <label className="label">{label}</label>
                <input
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  className={`input ${isMissing(name) ? "border-red-500" : ""}`}
                />
              </div>
            ))}
          </div>

          <div className="mt-3">
            <label className="label">Detailed Fault Description</label>
            <textarea
              name="DetailedFaultDescription"
              value={form.DetailedFaultDescription}
              onChange={handleChange}
              className={`input ${isMissing("DetailedFaultDescription") ? "border-red-500" : ""}`}
              rows={3}
            />
          </div>
        </div>

        {/* ============================================================
            DOCUMENT REFERENCES
        ============================================================ */}
        <div className="p-4 border rounded-lg bg-white shadow-sm">
          <h3 className="font-bold text-lg mb-3">Document References</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              ["ItecInvoiceNo", "ITEC Invoice Number"],
              ["WorkOrderNo", "Work Order Number"],
              ["FaultyItemReceivedDate", "Faulty Item Received Date"],
            ].map(([name, label]) => (
              <div key={name}>
                <label className="label">{label}</label>
                <input
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  className={`input ${isMissing(name) ? "border-red-500" : ""}`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* ============================================================
            APPROVALS
        ============================================================ */}
        <div className="p-4 border rounded-lg bg-white shadow-sm">
          <h3 className="font-bold text-lg mb-3">Approvals</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              ["ApprovedBy", "Approved By"],
              ["ApprovedSignature", "Approved Signature"],
              ["ReceivedBy", "Received By"],
              ["ReceivedSignature", "Received Signature"],
              ["EngineerSignature", "Engineer Signature"],
            ].map(([name, label]) => (
              <div key={name}>
                <label className="label">{label}</label>
                <input
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  className={`input ${isMissing(name) ? "border-red-500" : ""}`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* ============================================================
            STATUS
        ============================================================ */}
        <div className="p-4 border rounded-lg bg-white shadow-sm">
          <h3 className="font-bold text-lg mb-3">Status</h3>

          <div>
            <label className="label">RMA Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className={`input ${isMissing("status") ? "border-red-500" : ""}`}
            >
              <option value="">-- Select Status --</option>
              <option value="INCOMPLETE">Incomplete</option>
              <option value="COMPLETED_WITH_DELIVERY">Completed — With Delivery</option>
              <option value="COMPLETED_WITHOUT_DELIVERY">Completed — Without Delivery</option>
            </select>
          </div>
        </div>

        <button type="submit" className="btn btn-primary w-full">
          Save
        </button>

      </form>
    </div>
  );
}
