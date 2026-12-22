
import { useState, useEffect } from "react";
import API from "../../services/api";

interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
}

function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    department: "",
    role: "",
  });

  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // GET EMPLOYEES
  const fetchEmployees = async () => {
    try {
      const response = await API.get("/api/employees");
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
      setMessage("Unable to load employees.");
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // HANDLE INPUT CHANGES
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // CLEAR FORM
  const clearForm = () => {
    setForm({
      name: "",
      email: "",
      department: "",
      role: "",
    });

    setEditingId(null);
  };

  // ADD OR UPDATE EMPLOYEE
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (editingId !== null) {
        await API.put(`/api/employees/${editingId}`, form);
        setMessage("Employee updated successfully!");
      } else {
        await API.post("/api/employees", form);
        setMessage("Employee added successfully!");
      }

      clearForm();
      await fetchEmployees();

    } catch (error: unknown) {
      const apiError = error as {
        response?: {
          data?: {
            error?: string;
          };
        };
      };

      setMessage(
        apiError.response?.data?.error ||
        "Unable to save employee."
      );
    } finally {
      setLoading(false);
    }
  };

  // EDIT EMPLOYEE
  const handleEdit = (employee: Employee) => {
    setEditingId(employee.id);

    setForm({
      name: employee.name,
      email: employee.email,
      department: employee.department,
      role: employee.role,
    });

    setMessage("");
  };

  // DELETE EMPLOYEE
  const handleDelete = async (employeeId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmed) {
      return;
    }

    setMessage("");

    try {
      await API.delete(`/api/employees/${employeeId}`);

      setMessage("Employee deleted successfully!");

      if (editingId === employeeId) {
        clearForm();
      }

      await fetchEmployees();

    } catch (error: unknown) {
      const apiError = error as {
        response?: {
          data?: {
            error?: string;
          };
        };
      };

      setMessage(
        apiError.response?.data?.error ||
        "Unable to delete employee."
      );
    }
  };

  return (
    <div className="dashboard">
      <h1>Employee Management</h1>
      <p>Manage your company employees</p>

      {/* ADD / EDIT EMPLOYEE FORM */}

      <div className="employee-form">
        <h2>
          {editingId !== null
            ? "Edit Employee"
            : "Add New Employee"}
        </h2>

        <form onSubmit={handleSubmit}>
          <input
            name="name"
            placeholder="Employee Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            name="department"
            placeholder="Department"
            value={form.department}
            onChange={handleChange}
            required
          />

          <input
            name="role"
            placeholder="Job Role"
            value={form.role}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading
              ? "Saving..."
              : editingId !== null
                ? "Update Employee"
                : "Add Employee"}
          </button>

          {editingId !== null && (
            <button
              type="button"
              onClick={clearForm}
              disabled={loading}
            >
              Cancel Edit
            </button>
          )}
        </form>

        {message && <p>{message}</p>}
      </div>

      {/* EMPLOYEE LIST */}

      <div className="employee-table">
        <h2>Employee List</h2>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td colSpan={6}>No employees found.</td>
              </tr>
            ) : (
              employees.map((employee) => (
                <tr key={employee.id}>
                  <td>{employee.id}</td>
                  <td>{employee.name}</td>
                  <td>{employee.email}</td>
                  <td>{employee.department}</td>
                  <td>{employee.role}</td>

                  <td>
                    <button
                      type="button"
                      onClick={() => handleEdit(employee)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(employee.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Employees;
