"use client";

import { useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";

import {
  getUsers,
  createUser,
  deleteUser,
  adminUpdateUser,
} from "../api/User";

import { getRegions } from "../api/Region";
import { useGlobalModal } from "../components/global/useGlobalModal";

export default function UsersDataGrid() {
  const { openModal } = useGlobalModal();

  const [rows, setRows] = useState([]);
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const formatDateOnly = (value) => {
    if (!value) return "—";
    const d = new Date(value);
    if (isNaN(d.getTime())) return "—";
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Riyadh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  };

  /* ---------------------- Load Data ---------------------- */
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const [usersRes, regionsRes] = await Promise.allSettled([
        getUsers(),
        getRegions(),
      ]);

      /* ------------ Users ------------ */
      if (usersRes.status === "fulfilled") {
        const rawUsers = usersRes.value?.data?.users || [];
        const formatted = rawUsers.map((u) => ({
          id: u._id,
          name: u.name,
          username: u.username,
          role: u.role,
          regionName: u.region?.name ?? "—",
          regionCode: u.region?.code ?? "—",
          regionId: u.region?._id ?? "-",
          createdAt: formatDateOnly(u.createdAt),
          updatedAt: formatDateOnly(u.updatedAt),
        }));

        setRows(formatted);
      } else {
        setError("Failed to load users");
      }

      /* ------------ Regions ------------ */
      if (regionsRes.status === "fulfilled") {
        const rawRegions =
          regionsRes.value?.data?.data?.regions ||
          regionsRes.value?.data?.regions ||
          [];
        setRegions(rawRegions);
      } else {
        setError("Failed to load regions");
      }
    } catch (err) {
      setError("Error loading data");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------- Delete User ---------------------- */
  const handleDelete = (id) => {
    openModal({
      type: "confirm",
      title: "Inactivate User",
      message: "Are you sure you want to deactivate this user?",
      okText: "Inactivate",
      cancelText: "Cancel",
      onConfirm: async () => {
        openModal({
          type: "loading",
          title: "Processing...",
          message: "Please wait",
        });

        try {
          await deleteUser(id);
          await loadInitialData();

          openModal({
            type: "success",
            title: "User Inactivated",
            message: "The user has been deactivated.",
          });
        } catch (err) {
          openModal({
            type: "error",
            title: "Error",
            message: "Failed to inactivate user.",
          });
        }
      },
    });
  };

  /* ---------------------- Edit User ---------------------- */
  const openEditUser = (user) => {
    openModal({
      type: "form",
      title: `Edit User: ${user.name}`,
      message: "Update the user information below",


      initialValues: {
        name: user.name,
        username: user.username,
        role: user.role,
        region: user.regionId, 
      },

      fields: [
        { name: "name", label: "Full Name", type: "text", required: true },
        { name: "username", label: "Username", type: "text", required: true },
        {
          name: "region",
          label: "Region",
          type: "select",
          required: true,
          loader: getRegions,
          optionsKey: "regions",
        },
        {
          name: "password",
          label: "New Password",
          type: "password",
          required: false,
        },
        {
          name: "passwordConfirm",
          label: "Confirm Password",
          type: "password",
          required: false,
        },
      ],

      onSubmit: async (values) => {
        const payload = {};

        if (values.name) payload.name = values.name;
        if (values.username) payload.username = values.username;
        if (values.role) payload.role = values.role;
        if (values.region) payload.region = values.region;

        if (values.password) {
          payload.password = values.password;
          payload.passwordConfirm = values.passwordConfirm;
        }

        await adminUpdateUser(user.id, payload);
        await loadInitialData();

        return { ok: true };
      },
    });


    console.log(user);
  };

  /* ---------------------- Create User ---------------------- */
  const openCreateUserForm = () => {
    openModal({
      type: "form",
      title: "Create User",
      message: "Enter user details",
      fields: [
        {
          name: "name",
          label: "Full Name",
          type: "text",
          required: true,
        },
        {
          name: "username",
          label: "Username",
          type: "text",
          required: true,
        },
        {
          name: "password",
          label: "Password",
          type: "password",
          required: true,
          placeholder: "Minimum 8 characters",
        },
        {
          name: "passwordConfirm",
          label: "Confirm Password",
          type: "password",
          required: true,
        },
        {
          name: "role",
          label: "Role",
          type: "select",
          required: true,
          options: [
            { label: "Engineer", value: "ENG" },
            { label: "Branch Manager", value: "BM" },
            { label: "Country Manager", value: "CM" },
            { label: "Admin (VXR)", value: "VXR" },
          ],
        },
        {
          name: "region",
          label: "Region",
          type: "select",
          required: true,
          loader: getRegions,
          optionsKey: "regions",
        },
      ],

      onSubmit: async (values) => {
        try {
          await createUser({
            name: values.name,
            username: values.username,
            password: values.password,
            passwordConfirm: values.passwordConfirm,
            role: values.role,
            region: values.region,
          });

          await loadInitialData();
          return { ok: true };
        } catch (err) {
          return {
            ok: false,
            message:
              err.response?.data?.message ||
              "Failed to create user. Please check your inputs.",
          };
        }
      },
    });
  };



  /* ---------------------- DataGrid Columns ---------------------- */
  const columns = [
    { field: "name", headerName: "Name", flex: 1 },
    { field: "username", headerName: "Username", flex: 1 },
    { field: "role", headerName: "Role", flex: 1 },
    { field: "regionName", headerName: "Region", flex: 1 },
    { field: "regionCode", headerName: "Region Code", flex: 1 },
    { field: "createdAt", headerName: "Created At", flex: 1 },
    { field: "updatedAt", headerName: "Updated At", flex: 1 },

    {
      field: "actions",
      headerName: "Actions",
      width: 220,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="contained"
            size="small"
            color="primary"
            onClick={() => openEditUser(params.row)}
          >
            Edit
          </Button>

          <Button
            variant="contained"
            size="small"
            color="error"
            onClick={() => handleDelete(params.row.id)}
          >
            InActivate
          </Button>
        </Box>
      ),
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <h1 className="mb-3 text-xl font-semibold">Users</h1>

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
          onClick={openCreateUserForm}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            padding: "8px 18px",
            borderRadius: "6px",
          }}
        >
          + Create User
        </Button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {success && <p style={{ color: "green" }}>{success}</p>}

      <Paper sx={{ height: 550, width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pagination
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          editMode="row"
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
            },

            "& .MuiDataGrid-footerContainer": {
              borderTop: "1px solid #e2e8f0",
              backgroundColor: "#f8fafc",
            },

            "& .MuiDataGrid-cell:focus": { outline: "none" },
            "& .MuiDataGrid-columnHeader:focus": { outline: "none" },
          }}
        />
      </Paper>
    </Box>
  );
}
