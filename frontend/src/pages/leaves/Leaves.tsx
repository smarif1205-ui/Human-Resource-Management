
import { useState, useEffect } from "react";
import API from "../../services/api";

interface Employee {
  id: number;
  name: string;
}

interface LeaveRecord {
  id: number;
  employee_id: number;
  leave_type: string;
  from_date: string;
  to_date: string;
  status: string;
}

function Leaves() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);

  const [form, setForm] = useState({
    employee_id: "",
    leave_type: "Casual Leave",
    from_date: "",
    to_date: "",
  });

  const [message, setMessage] = useState("");

  const fetchData = async () => {
    try {
      const [employeeResponse, leaveResponse] = await Promise.all([
        API.get("/api/employees"),
        API.get("/api/leaves"),
      ]);

      setEmployees(employeeResponse.data);
      setLeaves(leaveResponse.data);
    } catch (error) {
      console.error("Error fetching leave data:", error);
      setMessage("Unable to load leave data.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    if (form.to_date < form.from_date) {
      setMessage("To date cannot be before From date.");
      return;
    }

    try {
      await API.post("/api/leaves", {
        employee_id: Number(form.employee_id),
        leave_type: form.leave_type,
        from_date: form.from_date,
        to_date: form.to_date,
      });

      setMessage("Leave request submitted successfully!");

      setForm({
        employee_id: "",
        leave_type: "Casual Leave",
        from_date: "",
        to_date: "",
      });

      await fetchData();
    } catch (error: any) {
      console.error("Error submitting leave:", error);
      setMessage(
        error.response?.data?.error || "Unable to submit leave request."
      );
    }
  };

  return (
    <div className="dashboard">
      <h1>Leave Management</h1>
      <p>Manage employee leave requests</p>

      <div className="employee-form">
        <h2>Apply for Leave</h2>

        <form onSubmit={handleSubmit}>
          <select
            value={form.employee_id}
            onChange={(e) =>
              setForm({ ...form, employee_id: e.target.value })
            }
            required
          >
            <option value="">Select Employee</option>

            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>

          <select
            value={form.leave_type}
            onChange={(e) =>
              setForm({ ...form, leave_type: e.target.value })
            }
          >
            <option value="Casual Leave">Casual Leave</option>
            <option value="Sick Leave">Sick Leave</option>
            <option value="Annual Leave">Annual Leave</option>
          </select>

          <input
            type="date"
            value={form.from_date}
            onChange={(e) =>
              setForm({ ...form, from_date: e.target.value })
            }
            required
          />

          <input
            type="date"
            value={form.to_date}
            onChange={(e) =>
              setForm({ ...form, to_date: e.target.value })
            }
            min={form.from_date || undefined}
            required
          />

          <button type="submit">Submit Leave Request</button>
        </form>

        {message && <p>{message}</p>}
      </div>

      <div className="employee-table">
        <h2>Leave Requests</h2>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Employee</th>
              <th>Leave Type</th>
              <th>From</th>
              <th>To</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {leaves.map((leave) => {
              const employee = employees.find(
                (emp) => emp.id === leave.employee_id
              );

              return (
                <tr key={leave.id}>
                  <td>{leave.id}</td>
                  <td>{employee?.name || "Unknown"}</td>
                  <td>{leave.leave_type}</td>
                  <td>{leave.from_date}</td>
                  <td>{leave.to_date}</td>
                  <td>{leave.status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Leaves;
