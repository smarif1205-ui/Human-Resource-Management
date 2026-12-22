
import { useState, useEffect } from "react";
import API from "../services/api";

interface Employee {
  id: number;
  name: string;
  department: string;
}

interface PayrollRecord {
  id: number;
  employee_id: number;
  basic_salary: number;
  allowances: number;
  deductions: number;
}

function Payroll() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [records, setRecords] = useState<PayrollRecord[]>([]);

  const [form, setForm] = useState({
    employee_id: "",
    basic_salary: "",
    allowances: "0",
    deductions: "0",
  });

  const [message, setMessage] = useState("");

  const fetchData = async () => {
    try {
      const [employeeResponse, payrollResponse] = await Promise.all([
        API.get("/api/employees"),
        API.get("/api/payroll"),
      ]);

      setEmployees(employeeResponse.data);
      setRecords(payrollResponse.data);
    } catch (error) {
      console.error("Error fetching payroll data:", error);
      setMessage("Unable to load payroll data.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      await API.post("/api/payroll", {
        employee_id: Number(form.employee_id),
        basic_salary: Number(form.basic_salary),
        allowances: Number(form.allowances),
        deductions: Number(form.deductions),
      });

      setMessage("Payroll added successfully!");

      setForm({
        employee_id: "",
        basic_salary: "",
        allowances: "0",
        deductions: "0",
      });

      await fetchData();
    } catch (error: any) {
      console.error("Error adding payroll:", error);
      setMessage(
        error.response?.data?.error || "Unable to add payroll."
      );
    }
  };

  return (
    <div className="dashboard">
      <h1>Payroll Management</h1>
      <p>Manage employee salary information</p>

      <div className="employee-form">
        <h2>Add Payroll Details</h2>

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
                {employee.name} - {employee.department}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Basic Salary"
            min="0"
            step="0.01"
            value={form.basic_salary}
            onChange={(e) =>
              setForm({ ...form, basic_salary: e.target.value })
            }
            required
          />

          <input
            type="number"
            placeholder="Allowances"
            min="0"
            step="0.01"
            value={form.allowances}
            onChange={(e) =>
              setForm({ ...form, allowances: e.target.value })
            }
            required
          />

          <input
            type="number"
            placeholder="Deductions"
            min="0"
            step="0.01"
            value={form.deductions}
            onChange={(e) =>
              setForm({ ...form, deductions: e.target.value })
            }
            required
          />

          <button type="submit">Save Payroll</button>
        </form>

        {message && <p>{message}</p>}
      </div>

      <div className="employee-table">
        <h2>Employee Salary Details</h2>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Employee</th>
              <th>Department</th>
              <th>Basic Salary</th>
              <th>Allowances</th>
              <th>Deductions</th>
              <th>Net Salary</th>
            </tr>
          </thead>

          <tbody>
            {records.map((record) => {
              const employee = employees.find(
                (emp) => emp.id === record.employee_id
              );

              const netSalary =
                record.basic_salary +
                record.allowances -
                record.deductions;

              return (
                <tr key={record.id}>
                  <td>{record.id}</td>
                  <td>{employee?.name || "Unknown"}</td>
                  <td>{employee?.department || "Unknown"}</td>
                  <td>₹{record.basic_salary.toLocaleString("en-IN")}</td>
                  <td>₹{record.allowances.toLocaleString("en-IN")}</td>
                  <td>₹{record.deductions.toLocaleString("en-IN")}</td>
                  <td>₹{netSalary.toLocaleString("en-IN")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Payroll;
