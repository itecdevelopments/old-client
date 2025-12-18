import { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import { Box } from "@mui/material";
import { getAllReports } from "../api/Report";

export default function AnalyticsDashboard() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    getAllReports()
      .then((res) => setRows(res.data?.reports || []))
      .catch((err) => console.error(err));
  }, []);

  // ------------------ ANALYTICS ------------------
  const serviceTypeCounts = rows.reduce((acc, r) => {
    acc[r.ServiceType] = (acc[r.ServiceType] || 0) + 1;
    return acc;
  }, {});

  const jobCompletedCounts = rows.reduce(
    (acc, r) => {
      if (r.JobCompleted === "yes") acc.completed++;
      else acc.notCompleted++;
      return acc;
    },
    { completed: 0, notCompleted: 0 }
  );

  const reportsByDate = rows.reduce((acc, r) => {
    acc[r.Date] = (acc[r.Date] || 0) + 1;
    return acc;
  }, {});

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, p: 3 }}>
      {/* AREA CHART */}
      <Box sx={{ background: "#fff", p: 2, borderRadius: 2 }}>
        <h3 style={{ margin: 0 }}>Reports Trend</h3>
        <Chart
          type="area"
          height={320}
          series={[{ name: "Reports", data: Object.values(reportsByDate) }]}
          options={{
            chart: { toolbar: { show: false } },
            stroke: { curve: "smooth", width: 3 },
            fill: {
              type: "gradient",
              gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.25,
                opacityTo: 0,
                stops: [0, 80, 100],
              },
            },
            xaxis: { categories: Object.keys(reportsByDate) },
          }}
        />
      </Box>

      {/* PIE + DONUT */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        <Box sx={{ flex: "1 1 300px", background: "#fff", p: 2, borderRadius: 2 }}>
          <h3 style={{ margin: 0 }}>Service Types</h3>
          <Chart
            type="pie"
            height={260}
            series={Object.values(serviceTypeCounts)}
            options={{ labels: Object.keys(serviceTypeCounts) }}
          />
        </Box>

        <Box sx={{ flex: "1 1 300px", background: "#fff", p: 2, borderRadius: 2 }}>
          <h3 style={{ margin: 0 }}>Job Completion</h3>
          <Chart
            type="donut"
            height={260}
            series={[jobCompletedCounts.completed, jobCompletedCounts.notCompleted]}
            options={{
              labels: ["Completed", "Not Completed"],
              colors: ["#16a34a", "#dc2626"],
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}
