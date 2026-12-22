
import { useEffect, useState } from "react";
import API from "../services/api";

interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
}

interface Attendance {
  id: number;
  employee_id: number;
  date: string;
  status: string;
}

interface Leave {
  id: number;
  employee_id: number;
  leave_type: string;
  from_date: string;
  to_date: string;
  status: string;
}

interface Payroll {
  id: number;
  employee_id: number;
  basic_salary: number;
  allowances: number;
  deductions: number;
}

function Reports() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [payroll, setPayroll] = useState<Payroll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setError("");

        const [employeeRes, attendanceRes, leaveRes, payrollRes] =
          await Promise.all([
            API.get("/api/employees"),
            API.get("/api/attendance"),
            API.get("/api/leaves"),
            API.get("/api/payroll"),
          ]);

        setEmployees(employeeRes.data);
        setAttendance(attendanceRes.data);
        setLeaves(leaveRes.data);
        setPayroll(payrollRes.data);

      } catch (err: any) {
        console.error("Reports API error:", err);

        const status = err.response?.status;
        const url = err.config?.url;

        if (status === 401) {
          setError(
            `Authentication failed for ${url}. Please log out and log in again.`
          );
        } else if (status === 500) {
          setError(
            `Backend server error in ${url}. Check the Flask terminal.`
          );
        } else if (!err.response) {
          setError(
            "Cannot connect to backend. Check whether Flask is running."
          );
        } else {
          setError(
            `Failed to load ${url}. HTTP Status: ${status}`
          );
        }

      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const today = new Date().toLocaleDateString("en-CA");

  const todayAttendance = attendance.filter(
    (record) => record.date === today
  );

  const presentToday = todayAttendance.filter(
    (record) => record.status.toLowerCase() === "present"
  ).length;

  const absentToday = todayAttendance.filter(
    (record) => record.status.toLowerCase() === "absent"
  ).length;

  const pendingLeaves = leaves.filter(
    (leave) => leave.status.toLowerCase() === "pending"
  ).length;

  const totalPayroll = payroll.reduce(
    (total, record) =>
      total +
      Number(record.basic_salary) +
      Number(record.allowances) -
      Number(record.deductions),
    0
  );

  const reports = [
    { title: "Total Employees", value: employees.length },
    { title: "Present Today", value: presentToday },
    { title: "Absent Today", value: absentToday },
    { title: "Pending Leave Requests", value: pendingLeaves },
    { title: "Payroll Records", value: payroll.length },
    {
      title: "Total Net Payroll",
      value: `₹${totalPayroll.toLocaleString("en-IN")}`,
    },
  ];

  if (loading) {
    return (
      <div className="dashboard">
        <h1>HRM Reports</h1>
        <p>Loading reports...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h1>HRM Reports</h1>
      <p>Employee and attendance summary reports</p>

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {!error && (
        <>
          <div className="stats-grid">
            {reports.map((report) => (
              <div className="stat-card" key={report.title}>
                <h3>{report.title}</h3>
                <h2>{report.value}</h2>
              </div>
            ))}
          </div>

          <div className="employee-table">
            <h2>Report Summary</h2>

            <table>
              <thead>
                <tr>
                  <th>Report Name</th>
                  <th>Description</th>
                  <th>Total Records</th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td>Employee Report</td>
                  <td>Summary of company employees</td>
                  <td>{employees.length}</td>
                </tr>

                <tr>
                  <td>Attendance Report</td>
                  <td>Daily employee attendance summary</td>
                  <td>{attendance.length}</td>
                </tr>

                <tr>
                  <td>Leave Report</td>
                  <td>Employee leave request summary</td>
                  <td>{leaves.length}</td>
                </tr>

                <tr>
                  <td>Payroll Report</td>
                  <td>Employee salary summary</td>
                  <td>{payroll.length}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;
