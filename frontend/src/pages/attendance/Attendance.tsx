
import { useState, useEffect } from "react";
import API from "../../services/api";

interface Employee {
  id: number;
  name: string;
}

interface AttendanceRecord {
  id: number;
  employee_id: number;
  date: string;
  status: string;
}

function Attendance() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  const emptyForm = {
    employee_id: "",
    date: "",
    status: "Present",
  };

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const fetchData = async () => {
    try {
      const [employeeResponse, attendanceResponse] = await Promise.all([
        API.get("/api/employees"),
        API.get("/api/attendance"),
      ]);

      setEmployees(employeeResponse.data);
      setRecords(attendanceResponse.data);
    } catch (error) {
      console.error("Error fetching attendance data:", error);
      setMessage("Unable to load attendance data.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      if (editingId !== null) {
        await API.put(`/api/attendance/${editingId}`, {
          employee_id: Number(form.employee_id),
          date: form.date,
          status: form.status,
        });

        setMessage("Attendance updated successfully!");
      } else {
        await API.post("/api/attendance", {
          employee_id: Number(form.employee_id),
          date: form.date,
          status: form.status,
        });

        setMessage("Attendance saved successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);

      await fetchData();
    } catch (error: any) {
      console.error("Error saving attendance:", error);
      setMessage(
        error.response?.data?.error || "Unable to save attendance."
      );
    }
  };

  const editAttendance = (record: AttendanceRecord) => {
    setEditingId(record.id);

    setForm({
      employee_id: String(record.employee_id),
      date: record.date,
      status: record.status,
    });

    setMessage("");
  };

  const deleteAttendance = async (id: number) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this attendance record?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/api/attendance/${id}`);

      setMessage("Attendance deleted successfully!");

      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }

      await fetchData();
    } catch (error: any) {
      console.error("Error deleting attendance:", error);
      setMessage(
        error.response?.data?.error || "Unable to delete attendance."
      );
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  };

  return (
    <div className="dashboard">
      <h1>Attendance Management</h1>
      <p>Track employee daily attendance</p>

      <div className="employee-form">
        <h2>
          {editingId !== null ? "Edit Attendance" : "Mark Attendance"}
        </h2>

        <form onSubmit={handleSubmit}>
          <select
            name="employee_id"
            value={form.employee_id}
            onChange={handleChange}
            required
          >
            <option value="">Select Employee</option>

            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>

          <input
            name="date"
            type="date"
            value={form.date}
            onChange={handleChange}
            required
          />

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            required
          >
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Leave">Leave</option>
          </select>

          <button type="submit">
            {editingId !== null ? "Update Attendance" : "Save Attendance"}
          </button>

          {editingId !== null && (
            <button type="button" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </form>

        {message && <p>{message}</p>}
      </div>

      <div className="employee-table">
        <h2>Attendance Records</h2>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Employee</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {records.map((record) => {
              const employee = employees.find(
                (emp) => emp.id === record.employee_id
              );

              return (
                <tr key={record.id}>
                  <td>{record.id}</td>
                  <td>{employee?.name || "Unknown"}</td>
                  <td>{record.date}</td>
                  <td>{record.status}</td>
                  <td>
                    <button onClick={() => editAttendance(record)}>
                      Edit
                    </button>

                    <button onClick={() => deleteAttendance(record.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}

            {records.length === 0 && (
              <tr>
                <td colSpan={5}>No attendance records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Attendance;
