"use client";

import { useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";

import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  uploadCustomersCSV,
} from "../api/Customer";
import { getRegions } from "../api/Region";
import { useGlobalModal } from "../components/global/useGlobalModal";

export default function CustomersDataGrid() {
  const { openModal } = useGlobalModal();

  const [rows, setRows] = useState([]);
  const [regions, setRegions] = useState([]); // still useful if you reuse later
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
    const username = localStorage.getItem("userName");
  const role = (localStorage.getItem("role") || "").trim();
  const regionName = localStorage.getItem("regionName");
  const regionCode = localStorage.getItem("regionCode");

  // Load initial data
  useEffect(() => {
    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const [customersRes, regionsRes] = await Promise.allSettled([
        getCustomers(),
        getRegions(),
      ]);

      if (customersRes.status === "fulfilled") {
        const rawCustomers =
          customersRes.value?.data?.data?.customers ||
          customersRes.value?.data?.customers ||
          [];

        const formatted = rawCustomers.map((c) => ({
          id: c._id,
          name: c.name,
          customerId: c.customerId,
          regionName: c.region?.name ?? "—",
          regionCode: c.region?.code ?? "—",
          regionId: c.region?._id ?? "-",
        }));

        setRows(formatted);
      } else {
        console.error("Failed to load customers:", customersRes.reason);
        setError("Failed to load customers");
      }

      if (regionsRes.status === "fulfilled") {
        const rawRegions =
          regionsRes.value?.data?.data?.regions ||
          regionsRes.value?.data?.regions ||
          [];
        setRegions(rawRegions);
      } else {
        console.error("Failed to load regions:", regionsRes.reason);
        setError((prev) => prev || "Failed to load regions");
      }
    } catch (err) {
      console.error("Error loading initial data:", err);
      setError("Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Delete customer
  const handleDelete = (id) => {
    openModal({
      type: "confirm",
      title: "Inactivate Customer",
      message: "Are you sure you want to inactivate this customer?",
      okText: "Delete",
      cancelText: "Cancel",
      onConfirm: async () => {
        openModal({
          type: "loading",
          title: "Deleting Customer...",
          message: "Please wait",
        });

        try {
          await deleteCustomer(id);
          await loadInitialData();

          openModal({
            type: "success",
            title: "Customer Deleted",
            message: "The customer has been removed.",
            okText: "Close",
          });
        } catch (err) {
          console.error("Error deleting:", err);
          openModal({
            type: "error",
            title: "Error",
            message: "Failed to delete customer.",
          });
        }
      },
    });
  };

  // Inline row update
  const processRowUpdate = async (newRow, oldRow) => {
    try {
      await updateCustomer(newRow.id, {
        name: newRow.name.trim(),
        regionCode: newRow.regionCode.trim(), // or regionId if you change backend
      });

      return newRow;
    } catch (err) {
      openModal({
        type: "error",
        title: "Update Failed",
        message: err.response?.data?.message || "Could not update customer",
      });

      return oldRow; // rollback
    }
  };

  // CSV upload
  const handleCSVUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      openModal({
        type: "error",
        title: "No File Selected",
        message: "Please choose a CSV file to upload.",
      });
      return;
    }

    if (!file.name.toLowerCase().endsWith(".csv")) {
      openModal({
        type: "error",
        title: "Wrong File Type",
        message: "Only .csv files are allowed.",
      });
      return;
    }

    setLoading(true);

    try {
      const res = await uploadCustomersCSV(file);


      const added = res.data.results || 0;
      const skipped = res.data.skipped || 0;
      const skippedRows = res.data.skippedRows || [];

      openModal({
        type: "success",
        title: "Upload Complete",
        message: `Added: ${added} | Skipped: ${skipped}`,
      });

      if (skippedRows.length > 0) {
        console.warn("Skipped rows detail:", skippedRows);
      }

      await loadInitialData();
    } catch (err) {
      console.error("CSV upload failed:", err);
      openModal({
        type: "error",
        title: "Upload Failed",
        message: err.response?.data?.message || "Error uploading CSV file",
      });
    } finally {
      setLoading(false);
      if (e.target.value) e.target.value = "";
    }
  };

  // DataGrid columns
  const columns = [
    { field: "name", headerName: "Customer Name", flex: 1, editable: true },
    { field: "customerId", headerName: "Customer ID", flex: 1 },
    { field: "regionName", headerName: "Region", flex: 1 },
    {
      field: "regionCode",
      headerName: "Region Code",
      flex: 1,
      editable: false,
    },
    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      width: 200,
      renderCell: (params) => (
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="contained"
            color="error"
            size="small"
            onClick={() => handleDelete(params.row.id)}
          >
            Inactive
          </Button>
        </Box>
      ),
    },
  ];

  // Open "Create Customer" form in modal
  const openCreateCustomerForm = () => {
    openModal({
      type: "form",
      title: "Create Customer",
      message: "Enter customer details",
      fields: [
        {
          name: "name",
          label: "Customer Name",
          type: "text",
          required: true,
        },
        {
          name: "regionId",
          label: "Region",
          type: "select",
          loader: getRegions,
          optionsKey: "regions", // adjust to your API
        },
      ],
      onSubmit: async (values) => {
        try {
          await createCustomer(values);
          await loadInitialData();
          return { ok: true };
        } catch (err) {
          console.error("Create customer error:", err);
          return {
            ok: false,
            message:
              err.response?.data?.message ||
              "Failed to create customer. Please check your inputs.",
          };
        }
      },
    });
  };

  return (
    <Box sx={{ p: 3 }}>
              {/* Welcome Header */}
        <h1 className="text-xl font-semibold text-gray-700 mb-2">
          Welcome, {username || "User"} — {regionName || regionCode || "N/A"} ({role})
        </h1>

        <p className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Dashboard Modules
        </p>

      {/* Top actions */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "20px",
          alignItems: "center",
          flexWrap: "wrap",
          background: "#f9f9f9",
          padding: "12px 16px",
          borderRadius: "8px",
          border: "4px solid #e5e7eb",
        }}
      >
        <Button
          variant="contained"
          color="primary"
          onClick={openCreateCustomerForm}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            padding: "8px 18px",
            borderRadius: "6px",
          }}
        >
          + Create Customer
        </Button>

        <Button
          variant="outlined"
          component="label"
          sx={{
            textTransform: "none",
            fontWeight: 600,
            padding: "8px 18px",
            borderRadius: "6px",
          }}
        >
          Upload CSV
          <input type="file" accept=".csv" hidden onChange={handleCSVUpload} />
        </Button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {success && <p style={{ color: "green" }}>{success}</p>}

      <Paper sx={{ height: 500, width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pagination
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          editMode="row"
          processRowUpdate={processRowUpdate}
          onProcessRowUpdateError={(err) => console.error(err)}
          sx={{
            backgroundColor: "#ffffff",
            borderRadius: 3,
            border: "1px solid #e5e7eb",
            boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
            padding: 2,

            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: "#f8fafc",
              color: "#1e293b",
              fontWeight: 700,
              fontSize: "0.9rem",
              borderBottom: "1px solid #e2e8f0",
            },

            "& .MuiDataGrid-cell": {
              color: "#334155",
              fontSize: "0.88rem",
              borderBottom: "1px solid #f1f5f9",
            },

            "& .MuiDataGrid-row:hover": {
              backgroundColor: "#f9fafb",
              cursor: "pointer",
            },

            "& .MuiDataGrid-footerContainer": {
              borderTop: "1px solid #e2e8f0",
              backgroundColor: "#f8fafc",
            },

            "& .MuiDataGrid-selectedRowCount": {
              color: "#64748b",
            },

            // Focus removal
            "& .MuiDataGrid-cell:focus": { outline: "none" },
            "& .MuiDataGrid-columnHeader:focus": { outline: "none" },

            // Smooth transitions
            "& .MuiDataGrid-cell, & .MuiDataGrid-row": {
              transition: "background-color 0.15s ease",
            },
          }}
        />
      </Paper>
    </Box>
  );
}
