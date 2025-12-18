// "use client";

import { useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import { useGlobalModal } from "../components/global/useGlobalModal";

import {
  getSpares,
  createSpare,
  updateSpare,
  deleteSpare,
  uploadSparesCSV,
} from "../api/Spare";

export default function SparesDataGrid() {
  const { openModal } = useGlobalModal();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  /* ---------------------------------------------------------------------- */
  /* Load spares                                                             */
  /* ---------------------------------------------------------------------- */

  const loadSpares = async () => {
    setLoading(true);
    try {
      const res = await getSpares();
      const raw = res.data?.data?.spares || res.data?.spares || [];

      const formatted = raw.map((s) => ({
        id: s._id,
        name: s.name,
        code: s.code,
        createdAt: new Date(s.createdAt).toLocaleDateString(),
      }));

      setRows(formatted);
    } catch (err) {
      console.error("Failed to load spares:", err);
      openModal({
        type: "error",
        title: "Failed to Load",
        message: "Could not load spare parts.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSpares();
  }, []);

  /* ---------------------------------------------------------------------- */
  /* Create Spare (openModal Form)                                           */
  /* ---------------------------------------------------------------------- */

  const openCreateSpareForm = () => {
    openModal({
      type: "form",
      title: "Create Spare Part",
      message: "Enter spare details",
      fields: [
        {
          name: "name",
          label: "Spare Name",
          type: "text",
          required: true,
        },
        {
          name: "code",
          label: "Spare Code",
          type: "text",
          required: true,
        },
      ],

      onSubmit: async (values) => {
        try {
          const payload = {
            name: values.name.trim(),
            code: values.code.trim().toUpperCase(),
          };

          await createSpare(payload);
          await loadSpares();

          return { ok: true };
        } catch (err) {
          return {
            ok: false,
            message:
              err.response?.data?.message ||
              "Failed to create spare part. Please try again.",
          };
        }
      },
    });
  };

  /* ---------------------------------------------------------------------- */
  /* Delete Spare (openModal confirm + loading + success)                    */
  /* ---------------------------------------------------------------------- */

  const handleDelete = (id) => {
    const spare = rows.find((s) => s.id === id);

    openModal({
      type: "confirm",
      title: "Delete Spare",
      message: `Are you sure you want to delete "${spare.name}"?`,
      okText: "Delete",
      cancelText: "Cancel",

      onConfirm: async () => {
        openModal({
          type: "loading",
          title: "Deleting Spare...",
          message: "Please wait",
        });

        try {
          await deleteSpare(id);
          await loadSpares();

          openModal({
            type: "success",
            title: "Deleted",
            message: "Spare part removed successfully.",
          });
        } catch (err) {
          openModal({
            type: "error",
            title: "Delete Failed",
            message:
              err.response?.data?.message ||
              "Could not delete the spare item.",
          });
        }
      },
    });
  };

  /* ---------------------------------------------------------------------- */
  /* Inline Row Update                                                       */
  /* ---------------------------------------------------------------------- */

  const processRowUpdate = async (newRow, oldRow) => {
    try {
      await updateSpare(newRow.id, {
        name: newRow.name.trim(),
        code: newRow.code.trim().toUpperCase(),
      });

      return newRow;
    } catch (err) {
      openModal({
        type: "error",
        title: "Update Failed",
        message: err.response?.data?.message || "Could not update spare part.",
      });

      return oldRow;
    }
  };

  /* ---------------------------------------------------------------------- */
  /* CSV Upload via openModal                                                */
  /* ---------------------------------------------------------------------- */

  const handleCSVUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      openModal({
        type: "error",
        title: "Invalid File",
        message: "Please upload a .csv file only.",
      });
      return;
    }

    openModal({
      type: "loading",
      title: "Uploading CSV...",
      message: "Processing file, please wait.",
    });

    try {
      const res = await uploadSparesCSV(file);
      const added = res.data?.results || 0;
      const skipped = res.data?.skipped || 0;

      openModal({
        type: "success",
        title: "Upload Complete",
        message: `Added: ${added} | Skipped: ${skipped}`,
      });

      await loadSpares();
    } catch (err) {
      openModal({
        type: "error",
        title: "Upload Failed",
        message:
          err.response?.data?.message ||
          "Could not upload CSV. Please check the format.",
      });
    } finally {
      e.target.value = "";
    }
  };

  /* ---------------------------------------------------------------------- */
  /* Columns                                                                 */
  /* ---------------------------------------------------------------------- */

  const columns = [
    { field: "name", headerName: "Name", flex: 1, editable: true },
    { field: "code", headerName: "Code", flex: 1, editable: true },
    { field: "createdAt", headerName: "Created At", flex: 1 },

    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      width: 180,
      renderCell: (params) => (
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="contained"
            color="error"
            size="small"
            onClick={() => handleDelete(params.row.id)}
          >
            Delete
          </Button>
        </Box>
      ),
    },
  ];

  /* ---------------------------------------------------------------------- */
  /* UI                                                                      */
  /* ---------------------------------------------------------------------- */

  return (
    <Box sx={{ p: 3 }}>
      <h1 className="text-xl font-semibold mb-3">Spare Parts</h1>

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
          onClick={openCreateSpareForm}
        >
          + Create Spare
        </Button>

        <Button variant="outlined" component="label">
          Upload CSV
          <input type="file" accept=".csv" hidden onChange={handleCSVUpload} />
        </Button>
      </div>

      <Paper sx={{ height: 500, width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pagination
          pageSizeOptions={[10, 20, 30]}
          editMode="row"
          disableRowSelectionOnClick
          processRowUpdate={processRowUpdate}
          sx={{
            backgroundColor: "#ffffff",
            borderRadius: 3,
            border: "1px solid #e5e7eb",
            padding: 2,
            boxShadow: "0 4px 20px rgba(0,0,0,0.05)",

            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: "#f8fafc",
              color: "#1e293b",
              fontWeight: 700,
              fontSize: "0.9rem",
            },

            "& .MuiDataGrid-row:hover": {
              backgroundColor: "#f9fafb",
            },

            "& .MuiDataGrid-cell:focus": { outline: "none" },
            "& .MuiDataGrid-columnHeader:focus": { outline: "none" },
          }}
        />
      </Paper>
    </Box>
  );
}
