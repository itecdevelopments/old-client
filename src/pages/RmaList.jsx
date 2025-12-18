import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { DataGrid } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import { getAllRmas, getRma } from "../api/rma";
import Loader from "../components/Loader";
import AlertBox from "../components/AlertBox";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";


export default function RmaList() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [selectedRma, setSelectedRma] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const pdfRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getAllRmas();
        const raw =
          res?.data?.data?.data ||
          res?.data?.data ||
          res?.data ||
          res ||
          [];
        const formatted = raw.map((rma) => ({
          ...rma,
          id: rma._id,
          RmaNo: rma.RmaNo,
          status: rma.status,
          engineer: typeof rma.engineer === "object"
          ? rma.engineer.username || "—"
          : rma.engineer || "—",
        }));
        setRows(formatted);
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/");
          return;
        }
        setError(err.message || "Failed to load RMAs");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [navigate]);

  const handleEdit = (id) => {
    navigate(`/dashboard/rma/${id}`);
  };

  const handlePdfView = async (id) => {
    setPdfLoading(true);
    setPdfDialogOpen(true);
    try {
      const res = await getRma(id);
      setSelectedRma(res?.data?.data || res?.data || res);
    } catch (err) {
      setSelectedRma(null);
    } finally {
      setPdfLoading(false);
    }
  };

  const handlePdfDownload = async () => {
    if (!pdfRef.current) return;
    const element = pdfRef.current;
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pageWidth;
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`RMA_${selectedRma?.RmaNo || "report"}.pdf`);
  };

  const columns = [
    { field: "RmaNo", headerName: "RMA No", flex: 1 },
    { field: "status", headerName: "Status", flex: 1 },
    { field: "engineer", headerName: "Engineer", flex: 1 },
    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      width: 200,
      renderCell: (params) => (
        <Box sx={{ display: "flex", gap: 1, marginTop: 1, justifyContent: "center", width: "100%" }}>
          {(!params.row.status || !params.row.status.startsWith("COMPLETED")) && (
            <Button
              variant="contained"
              color="primary"
              size="small"
              onClick={() => handleEdit(params.row.id)}
            >
              Edit
            </Button>
          )}
          {params.row.status && params.row.status.startsWith("COMPLETED") && (
            <Button
              variant="outlined"
              color="secondary"
              size="small"
              onClick={() => handlePdfView(params.row.id)}
            >
              PDF
            </Button>
          )}
        </Box>
      ),
    },
  ];

  if (loading) return <Loader />;
  if (error) return <AlertBox type="error" message={error} />;

  return (
    <Box sx={{ p: 3 }}>
      <h2 className="text-2xl font-bold mb-4">RMA List</h2>
      <Paper sx={{ height: 500, width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pagination
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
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
            "& .MuiDataGrid-cell:focus": { outline: "none" },
            "& .MuiDataGrid-columnHeader:focus": { outline: "none" },
            "& .MuiDataGrid-cell, & .MuiDataGrid-row": {
              transition: "background-color 0.15s ease",
            },
          }}
        />
      </Paper>

      {/* PDF Dialog */}
      <Dialog open={pdfDialogOpen} onClose={() => setPdfDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>RMA PDF View</DialogTitle>
        <DialogContent>
          {pdfLoading ? (
            <Loader />
          ) : selectedRma ? (
           <div>
  <div
    ref={pdfRef}
    className="bg-white p-8 min-w-[700px] rounded-xl border border-gray-300 font-sans text-gray-800 space-y-8"
  >

    {/* ============================================================
        HEADER
    ============================================================ */}
    <div className="flex items-center mb-4">
      <img
        src="/images/itec-logo.png"
        alt="ITEC Logo"
        className="h-16 mr-6"
        onError={(e) => (e.target.style.display = 'none')}
      />
      <div>
        <h1 className="text-3xl font-bold tracking-wide">ITEC</h1>
        <p className="text-sm text-gray-600">
          Industrial Technology & Engineering Company
        </p>
      </div>
    </div>

    {/* ============================================================
        SECTION TITLE
    ============================================================ */}
    <h2 className="text-2xl font-semibold text-slate-800 border-b pb-2">
      RMA Report
    </h2>

    {/* ============================================================
        BASIC RMA INFO
    ============================================================ */}
    <div className="bg-gray-50 p-4 rounded-lg border space-y-2">
      <h3 className="font-bold text-lg mb-2">Basic Information</h3>

      <table className="w-full text-sm">
        <tbody>
          <tr><td className="font-semibold w-48">Customer Name:</td><td>{selectedRma.Customer?.name}</td></tr>
          <tr><td className="font-semibold">Address / Location:</td><td>{selectedRma.AddressLocation}</td></tr>
          <tr><td className="font-semibold">Status:</td><td>{selectedRma.region.name}</td></tr>
        </tbody>
      </table>
    </div>

    {/* ============================================================
        MACHINE INFORMATION
    ============================================================ */}
    <div className="bg-gray-50 p-4 rounded-lg border space-y-2">
      <h3 className="font-bold text-lg mb-2">Machine Information</h3>

      <table className="w-full text-sm">
        <tbody>
          <tr><td className="font-semibold w-48">Machine Model No:</td><td>{selectedRma.MachineModelNo}</td></tr>
          <tr><td className="font-semibold">Machine Serial No:</td><td>{selectedRma.MachineSerialNo}</td></tr>
          <tr><td className="font-semibold">Ink / Solvent:</td><td>{selectedRma.InkSolvent}</td></tr>
          <tr><td className="font-semibold">Head Serial No:</td><td>{selectedRma.HeadSerialNo}</td></tr>
          <tr><td className="font-semibold">Installation Date:</td><td>{selectedRma.InstallationDate}</td></tr>
          <tr><td className="font-semibold">Jet Running Hours:</td><td>{selectedRma.JetRunningHours}</td></tr>
          <tr><td className="font-semibold">Environment:</td><td>{selectedRma.Environment}</td></tr>
        </tbody>
      </table>
    </div>

    {/* ============================================================
        FAULT INFORMATION
    ============================================================ */}
    <div className="bg-gray-50 p-4 rounded-lg border space-y-3">
      <h3 className="font-bold text-lg mb-2">Fault Information</h3>

      <table className="w-full text-sm">
        <tbody>
          <tr><td className="font-semibold w-48">Faulty Item Part No:</td><td>{selectedRma.FaultyItemPartNo}</td></tr>
          <tr><td className="font-semibold">Part Description:</td><td>{selectedRma.PartDescription}</td></tr>
          <tr><td className="font-semibold">Fault Code:</td><td>{selectedRma.FaultCode}</td></tr>
          <tr><td className="font-semibold">Old Item Serial:</td><td>{selectedRma.ItemSerialOld}</td></tr>
          <tr><td className="font-semibold">New Item Serial:</td><td>{selectedRma.ItemSerialNew}</td></tr>
        </tbody>
      </table>

      <div>
        <div className="font-semibold mb-1">Detailed Fault Description</div>
        <div className="p-2 border rounded bg-white text-sm leading-relaxed">
          {selectedRma.DetailedFaultDescription}
        </div>
      </div>
    </div>

    {/* ============================================================
        CUSTOMER & REGION DETAILS
    ============================================================ */}
    <div className="bg-gray-50 p-4 rounded-lg border space-y-2">
      <h3 className="font-bold text-lg mb-2">Customer & Region</h3>

      <table className="w-full text-sm">
        <tbody>
          <tr><td className="font-semibold w-48">Customer:</td><td>{selectedRma.Customer?.name || "-"}</td></tr>
          <tr><td className="font-semibold">Region:</td><td>{selectedRma.region?.name || "-"}</td></tr>
          <tr><td className="font-semibold">Address Location:</td><td>{selectedRma.AddressLocation}</td></tr>
        </tbody>
      </table>
    </div>



    {/* ============================================================
        DOCUMENT REFERENCES
    ============================================================ */}
    <div className="bg-gray-50 p-4 rounded-lg border space-y-2">
      <h3 className="font-bold text-lg mb-2">Document References</h3>

      <table className="w-full text-sm">
        <tbody>
          <tr><td className="font-semibold w-48">ITEC Invoice No:</td><td>{selectedRma.ItecInvoiceNo}</td></tr>
          <tr><td className="font-semibold">Work Order No:</td><td>{selectedRma.WorkOrderNo}</td></tr>
        </tbody>
      </table>
    </div>

    {/* ============================================================
        APPROVALS
    ============================================================ */}
    <div className="bg-gray-50 p-4 rounded-lg border space-y-2">
      <h3 className="font-bold text-lg mb-2">Approvals</h3>

      <table className="w-full text-sm">
        <tbody>
          <tr><td className="font-semibold">Engineer Signature:</td><td>{selectedRma.engineer.name}</td></tr>
          <tr><td className="font-semibold w-48">Approved By:</td><td>{selectedRma.ApprovedBy}</td></tr>
          <tr><td className="font-semibold">Approved Signature:</td><td>{selectedRma.ApprovedSignature}</td></tr>
          <tr><td className="font-semibold">Received By:</td><td>{selectedRma.ReceivedBy}</td></tr>
                    <tr><td className="font-semibold">Faulty Item Received Date:</td><td>{selectedRma.FaultyItemReceivedDate}</td></tr>
          <tr><td className="font-semibold">Received Signature:</td><td>{selectedRma.ReceivedSignature}</td></tr>
        </tbody>
      </table>
    </div>

    {/* ============================================================
        SERVICE REPORT REFERENCE
    ============================================================ */}
    <div className="bg-gray-50 p-4 rounded-lg border space-y-2">
      <h3 className="font-bold text-lg mb-2">Approvals</h3>

      <table className="w-full text-sm">
        <tbody>
          <tr><td className="font-semibold">Faulty Item Received Date:</td><td>{selectedRma.FaultyItemReceivedDate}</td></tr>
          <tr><td className="font-semibold">Received Signature:</td><td>{selectedRma.ReceivedSignature}</td></tr>
        </tbody>
      </table>
    </div>
    {/* ============================================================
        SERVICE REPORT REFERENCE
    ============================================================ */}
    <div className="bg-gray-50 p-4 rounded-lg border space-y-2">
      <h3 className="font-bold text-lg mb-2">Service Report</h3>
      <p className="text-sm">
        {selectedRma.serviceReport?.SerialReportNumber || "-"}
      </p>
    </div>

    {/* ============================================================
        FOOTER
    ============================================================ */}
    <div className="text-right text-xs text-gray-500 pt-6">
      Generated by ITEC RMA System — {new Date().toLocaleDateString()}
    </div>
  </div>

  <Button onClick={handlePdfDownload} variant="contained" sx={{ mt: 2 }}>
    Download PDF
  </Button>
            </div>
          ) : (
            <AlertBox type="error" message="Failed to load RMA details." />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
