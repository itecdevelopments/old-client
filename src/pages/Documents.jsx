import { useEffect, useState, useRef } from "react";
import { DataGrid } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import Chart from "react-apexcharts";

import { getAllReports, getReportById } from "../api/Report";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

/* -------------------- DATE HELPERS -------------------- */

const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Riyadh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
};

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

function formatTimeOnly(isoString) {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return "—";

  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Riyadh",
  }).replace(":00", "");
}


/* ----------------------------------------------------- */

export default function Documents() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedReport, setSelectedReport] = useState(null);
  const [openReport, setOpenReport] = useState(false);

  const [openImages, setOpenImages] = useState(false);
  const [imagesReport, setImagesReport] = useState(null);

  const pdfRef = useRef(null);
  const userRole = localStorage.getItem("role");

  /* -------------------- FETCH ALL REPORTS -------------------- */
  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await getAllReports();
      const list =
        res.data?.reports.map((r) => ({
          id: r._id,
          SerialReportNumber: r.SerialReportNumber,
          Date: formatDateOnly(r.createdAt),
          Customer: r.Customer?.name || "-",
          region: r.region?.name || "-",
          engineer: r.engineerName?.username || "-",
          MachineType: r.MachineType,
          ServiceType: r.ServiceType,
          JobCompleted: r.JobCompleted,
        })) || [];

      setRows(list);
    } catch (err) {
      console.error(err);
      setError("Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  /* -------------------- VIEW SINGLE REPORT -------------------- */

  const handleView = async (report) => {
    setOpenReport(true);
    setSelectedReport(null);

    try {
      const res = await getReportById(report.id);
      const r = res.data.data;

      setSelectedReport({
        ...r,
        regionName: r.region?.name || "-",
        engineerNameClean: r.engineerName?.username || "-",
        customerNameClean: r.Customer?.name || "-", // FIXED
      });
    } catch (err) {
      console.error(err);
      setSelectedReport(report);
    }
  };

  const handleCloseReport = () => {
    setOpenReport(false);
    setSelectedReport(null);
  };

  /* -------------------- VIEW IMAGES -------------------- */

  const handleViewImages = async (report) => {
    setOpenImages(true);
    setImagesReport(null);

    try {
      const res = await getReportById(report.id);
      setImagesReport(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCloseImages = () => {
    setOpenImages(false);
    setImagesReport(null);
  };

  /* -------------------- PDF EXPORT -------------------- */

  const handleGeneratePDF = async () => {
    if (!pdfRef.current || !selectedReport) return;

    const canvas = await html2canvas(pdfRef.current, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");

    const width = 210;
    const height = (canvas.height * width) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, width, height);
    pdf.save(`${selectedReport.SerialReportNumber || "report"}.pdf`);
  };

  /* -------------------- EXCEL EXPORT -------------------- */
  const handleExportExcel = () => {
    if (!rows.length) {
      alert("No data to export");
      return;
    }

    const cleanData = rows.map(({ id, ...rest }) => ({
      ...rest,
      Date: rest.Date,
    }));

    const sheet = XLSX.utils.json_to_sheet(cleanData);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Reports");

    const buffer = XLSX.write(book, { bookType: "xlsx", type: "array" });
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(blob, `Reports_${new Date().toISOString().split("T")[0]}.xlsx`);
  };
  /* -------------------- COLUMNS -------------------- */
  const columns = [
    { field: "SerialReportNumber", headerName: "Report No", flex: 1 },
    { field: "Date", headerName: "Date", flex: 1 },
    { field: "Customer", headerName: "Customer", flex: 1.2 },
    { field: "region", headerName: "Region", flex: 1 },
    { field: "engineer", headerName: "Engineer", flex: 1 },
    { field: "MachineType", headerName: "Machine", flex: 1 },
    { field: "ServiceType", headerName: "Service", flex: 1 },
    { field: "JobCompleted", headerName: "Done", flex: 0.7 },
    {
      field: "actions",
      headerName: "Report",
      width: 130,
      sortable: false,
      renderCell: (params) => (
        <Button
          variant="contained"
          size="small"
          onClick={() => handleView(params.row)}
        >
          View
        </Button>
      ),
    },
    {
      field: "images",
      headerName: "Images",
      width: 130,
      sortable: false,
      renderCell: (params) => (
        <Button
          variant="outlined"
          size="small"
          onClick={() => handleViewImages(params.row)}
        >
          Images
        </Button>
      ),
    },
  ];
  /* -------------------- UI -------------------- */
  return (
    <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box>
          <h1 className="text-xl font-semibold m-0">Service Reports</h1>
          <p style={{ margin: 0, color: "#6b7280", fontSize: 13 }}>
            Region: {localStorage.getItem("regionName") || "All Regions"}
          </p>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={fetchReports}>
            Refresh
          </Button>
          {userRole != "ENG" && <Button variant="outlined" color="success" onClick={handleExportExcel}>
            Export Excel
          </Button>}

        </Box>
      </Box>

      {error && (
        <span style={{ color: "red", fontSize: 13 }}>
          {error}
        </span>
      )}



      <Paper
        sx={{
          height: 600,
          borderRadius: 2,
          overflow: "hidden",
          boxShadow: "0 10px 30px rgba(15,23,42,0.08)",
        }}
      >
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          disableRowSelectionOnClick
          pageSizeOptions={[10, 20, 50]}
          initialState={{
            pagination: { paginationModel: { pageSize: 20, page: 0 } },
          }}
          sx={{
            border: 0,
            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: "#f3f4f6",
              fontWeight: 600,
            },
          }}
        />
      </Paper>

      {/* REPORT DIALOG */}
      <Dialog open={openReport} onClose={handleCloseReport} maxWidth="md" fullWidth>
        <DialogTitle sx={{ pr: 6 }}>
          {selectedReport?.SerialReportNumber || "Service Report"}
          <IconButton
            sx={{ position: "absolute", right: 8, top: 8 }}
            onClick={handleCloseReport}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          {!selectedReport ? (
            <p>Loading...</p>
          ) : (
            <>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  mb: 2,
                  gap: 1,
                }}
              >
                <Button variant="outlined" size="small" onClick={handleGeneratePDF}>
                  Download PDF
                </Button>
              </Box>

              <div
                ref={pdfRef}
                style={{
                  fontFamily: "Inter, system-ui, -apple-system, sans-serif",
                  padding: "14px",
                  background: "#ffffff",
                  color: "#111827",
                  borderRadius: "16px",
                  border: "1px solid #e5e7eb",
                }}
              >
                {/* HEADER + CHIPS */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 16,
                    borderBottom: "2px solid #2563eb",
                    paddingBottom: 12,
                  }}
                >
                  <div>
                    <h2
                      style={{
                        margin: 0,
                        fontSize: 20,
                        fontWeight: 700,
                        letterSpacing: "0.05em",
                        textTransform: "uppercase",

                      }}
                    >
                      Service Report
                    </h2>

                    <p style={{ margin: "6px 0 0 0", fontSize: 13, color: "#4b5563" }}>
                      Report No: <strong>{selectedReport.SerialReportNumber || "—"}</strong>
                    </p>
                    {/* <p style={{ margin: "6px 0 0 0", fontSize: 13, color: "#4b5563" }}>
                      Generated By: <strong>{localStorage.getItem("userName") || "—"}</strong>
                    </p> */}

                    <p style={{ margin: "2px 0 0 0", fontSize: 12, color: "#6b7280" }}>
                      Visit Date: {selectedReport.Date} • Created:{" "}
                      {formatDate(selectedReport.createdAt)}
                    </p>
                  </div>

                  <div style={{ textAlign: "right", fontSize: 11, color: "#6b7280" }}>
                    <img
                      src="/images/iteclogo.png"
                      alt="Logo"
                      style={{ height: 48, objectFit: "contain", marginBottom: 4 }}
                    />
                    <div>ITEC • Engineering Division</div>
                    <div>Generated: {formatDate(Date.now())}</div>
                  </div>
                </div>

                {/* STATUS CHIPS */}
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    flexWrap: "wrap",
                    marginBottom: 16,
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      padding: "4px 10px",
                      borderRadius: 999,
                      backgroundColor: "#eff6ff",
                      color: "#1d4ed8",
                    }}
                  >
                    Region: {selectedReport.region?.name || "—"}
                  </span>

                  <span
                    style={{
                      fontSize: 11,
                      padding: "4px 10px",
                      borderRadius: 999,
                      backgroundColor:
                        selectedReport.JobCompleted === "yes" ? "#ecfdf5" : "#fef3c7",
                      color:
                        selectedReport.JobCompleted === "yes" ? "#15803d" : "#92400e",
                    }}
                  >
                    Job:{" "}
                    {selectedReport.JobCompleted === "yes" ? "Completed" : "Not Completed"}
                  </span>

                  <span
                    style={{
                      fontSize: 11,
                      padding: "4px 10px",
                      borderRadius: 999,
                      backgroundColor: "#fef3c7",
                      color: "#92400e",
                    }}
                  >
                    Service Type: {selectedReport.ServiceType || "—"}
                  </span>
                </div>

                {/* ------------------ SECTIONS ------------------ */}
                {[
                  {
                    title: "Customer Information",
                    items: [
                      ["Customer", selectedReport.Customer?.name],
                      ["Contact", selectedReport.concernName],
                      ["Designation", selectedReport.customerdesignation],
                      ["Phone", selectedReport.customerPhoneNumber],
                    ],
                  },
                  {
                    title: "Visit & Job Timing",
                    items: [
                      ["Visit Date", formatDateOnly(selectedReport.createdAt)],
                      ["Quotation", selectedReport.Quotation],
                      ["Time Out", formatTimeOnly(selectedReport.timeOut)],
                      ["Inventory", selectedReport.Inventory],
                      ["Time In", formatTimeOnly(selectedReport.timeIn)],

                      ["Purchase Order", selectedReport.PurchaseOrder],
                      // ["Date Entered", formatDateOnly(selectedReport.dateEntered)],
                    ],
                  },
                  {
                    title: "Machine Information",
                    items: [
                      ["Machine Type", selectedReport.MachineType],
                      ["Model", selectedReport.Model],
                      ["Serial Number", selectedReport.SerialNumber],
                      ["Ink / Solvent Code", selectedReport.InkSolventType],
                      ["Power ON Time", selectedReport.powerONtime],
                      ["Jet Running Time", selectedReport.JetRunningTime],
                      [
                        "Service Due Date",
                        selectedReport.ServiceDueDate
                          ? formatDateOnly(selectedReport.ServiceDueDate)
                          : "—",
                      ],
                    ],
                  },
                  {
                    title: "Service Information",
                    items: [
                      ["Service Type", selectedReport.ServiceType],
                      ["Other Service Type", selectedReport.otherServiceType ? selectedReport.otherServiceType : "No"],
                      ["Unicode", selectedReport.Unicode],
                      ["Configuration Code", selectedReport.Configurationcode],
                    ],
                  },
                  {
                    title: "Job Details",
                    items: [
                      ["Engineer", selectedReport.engineerName?.username],
                      ["Job Completed", selectedReport.JobCompleted],
                      ["Not Completed Reason", selectedReport.JobcompleteReason || "—"],
                    ],
                  },
                ].map((section, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: "#f9fafb",
                      border: "1px solid #e5e7eb",
                      borderRadius: 12,
                      padding: "14px 16px",
                      marginBottom: 12,
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        fontSize: 15,
                        fontWeight: 600,
                        color: "#111827",
                        borderBottom: "1px solid #e5e7eb",
                        paddingBottom: 4,
                        marginBottom: 8,
                      }}
                    >
                      {section.title}
                    </h3>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "6px 16px",
                        fontSize: 13,
                      }}
                    >
                      {section.items.map(([label, value]) => (
                        <div key={label}>
                          <span style={{ fontWeight: 600, color: "#374151" }}>
                            {label}:
                          </span>{" "}
                          <span style={{ color: "#4b5563" }}>{value || "—"}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* DESCRIPTION */}
                <div
                  style={{
                    background: "#f9fafb",
                    border: "1px solid #e5e7eb",
                    borderRadius: 12,
                    padding: "14px 16px",
                    marginBottom: 12,
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontSize: 15,
                      fontWeight: 600,
                      color: "#111827",
                      borderBottom: "1px solid #e5e7eb",
                      paddingBottom: 4,
                      marginBottom: 8,
                    }}
                  >
                    Job Description
                  </h3>

                  <p
                    style={{
                      margin: 0,
                      fontSize: 13,
                      color: "#374151",
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {selectedReport.description || "—"}
                  </p>
                </div>

                {/* SPARE PARTS */}
                <div
                  style={{
                    background: "#f9fafb",
                    border: "1px solid #e5e7eb",
                    borderRadius: 12,
                    padding: "14px 16px",
                    marginBottom: 12,
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontSize: 15,
                      fontWeight: 600,
                      color: "#111827",
                      borderBottom: "1px solid #e5e7eb",
                      paddingBottom: 4,
                      marginBottom: 8,
                    }}
                  >
                    Spare Parts Used
                  </h3>

                  {selectedReport.spare?.length ? (
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: 18,
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      {selectedReport.spare.map((s) => (
                        <li key={s._id}>{s.name}</li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ margin: 0, fontSize: 13, color: "#6b7280" }}>
                      No spare parts recorded.
                    </p>
                  )}
                </div>

                {/* RMA SECTION */}
                {selectedReport.ServiceType === "WARRANTY" && (
                  <div
                    style={{
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      borderRadius: 12,
                      padding: "14px 16px",
                      marginBottom: 12,
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        fontSize: 15,
                        fontWeight: 700,
                        color: "#b91c1c",
                        borderBottom: "1px solid #fecaca",
                        paddingBottom: 4,
                        marginBottom: 8,
                      }}
                    >
                      Warranty RMA Reference
                    </h3>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "6px 16px",
                        fontSize: 13,
                      }}
                    >
                      <div>
                        <strong style={{ color: "#7f1d1d" }}>RMA No:</strong>{" "}
                        <span>{selectedReport.RMA?.RmaNo || "-"}</span>
                      </div>

                      <div>
                        <strong style={{ color: "#7f1d1d" }}>Status:</strong>{" "}
                        <span>{selectedReport.RMA?.status || "-"}</span>
                      </div>

                      <div>
                        <strong style={{ color: "#7f1d1d" }}>RMA Created:</strong>{" "}
                        <span>
                          {selectedReport.RMA?.createdAt
                            ? formatDate(selectedReport.RMA.createdAt)
                            : "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* FOOTER */}
                <p
                  style={{
                    textAlign: "center",
                    color: "#9ca3af",
                    fontSize: 11,
                    marginTop: 12,
                  }}
                >
                  © {new Date().getFullYear()} ITEC • Engineering Division
                  <br />
                  System-generated document – no signature required.

                </p>
                <p style={{
                  textAlign: "center",
                  color: "#9ca3af",
                  fontSize: 11,
                  marginTop: 12,
                }}>
                  {localStorage.getItem("userName") || "—"}
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* IMAGES DIALOG */}
      <Dialog open={openImages} onClose={handleCloseImages} maxWidth="md" fullWidth>
        <DialogTitle sx={{ pr: 6 }}>
          Images
          <IconButton
            sx={{ position: "absolute", right: 8, top: 8 }}
            onClick={handleCloseImages}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          {!imagesReport ? (
            <p>Loading...</p>
          ) : (
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <Box sx={{ flex: "1 1 45%", textAlign: "center" }}>
                <h4 style={{ marginBottom: 8 }}>Service Report</h4>
                {imagesReport.serviceReportPicture ? (
                  <img
                    src={imagesReport.serviceReportPicture}
                    alt="Service Report"
                    style={{
                      width: "100%",
                      maxWidth: 350,
                      borderRadius: 10,
                      border: "1px solid #e5e7eb",
                    }}
                  />
                ) : (
                  <p style={{ fontSize: 13, color: "#6b7280" }}>No image</p>
                )}
              </Box>

              <Box sx={{ flex: "1 1 45%", textAlign: "center" }}>
                <h4 style={{ marginBottom: 8 }}>Delivery Note</h4>
                {imagesReport.deliveryNotePicture ? (
                  <img
                    src={imagesReport.deliveryNotePicture}
                    alt="Delivery Note"
                    style={{
                      width: "100%",
                      maxWidth: 350,
                      borderRadius: 10,
                      border: "1px solid #e5e7eb",
                    }}
                  />
                ) : (
                  <p style={{ fontSize: 13, color: "#6b7280" }}>No image</p>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
