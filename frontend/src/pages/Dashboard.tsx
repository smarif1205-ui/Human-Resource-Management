import { useState, useEffect } from "react";

import {
  Users,
  UserCheck,
  CalendarClock,
  Building2,
  ArrowUpRight
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import API from "../services/api";

interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
}

interface AttendanceRecord {
  id: number;
  employee_id: number;
  date: string;
  status: string;
}

interface LeaveRecord {
  id: number;
  employee_id: number;
  leave_type: string;
  from_date: string;
  to_date: string;
  status: string;
}

interface Activity {
  name: string;
  action: string;
  date: string;
  status: string;
}

function Dashboard() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [message, setMessage] = useState("");

  const fetchDashboardData = async () => {
    try {
      const [employeeResponse, attendanceResponse, leaveResponse] =
        await Promise.all([
          API.get("/api/employees"),
          API.get("/api/attendance"),
          API.get("/api/leaves")
        ]);

      const employeeData = employeeResponse.data;
      const attendanceData = attendanceResponse.data;
      const leaveData = leaveResponse.data;

      setEmployees(employeeData);
      setAttendance(attendanceData);
      setLeaves(leaveData);

      const recentActivities: Activity[] = [];

      employeeData.slice(-3).reverse().forEach((employee: Employee) => {
        recentActivities.push({
          name: employee.name,
          action: `Added to ${employee.department} Department`,
          date: "Employee",
          status: "New Employee"
        });
      });

      leaveData.slice(-3).reverse().forEach((leave: LeaveRecord) => {
        const employee = employeeData.find(
          (emp: Employee) => emp.id === leave.employee_id
        );

        recentActivities.push({
          name: employee?.name || "Employee",
          action: "Submitted a leave request",
          date: leave.from_date,
          status: leave.status
        });
      });

      attendanceData.slice(-3).reverse().forEach(
        (record: AttendanceRecord) => {
          const employee = employeeData.find(
            (emp: Employee) => emp.id === record.employee_id
          );

          recentActivities.push({
            name: employee?.name || "Employee",
            action: "Attendance recorded",
            date: record.date,
            status: record.status
          });
        }
      );

      setActivities(recentActivities.slice(0, 5));
      setMessage("");
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setMessage("Unable to load dashboard data.");
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const today = new Date().toLocaleDateString("en-CA");

  const presentToday = attendance.filter(
    (record) => record.date === today && record.status === "Present"
  ).length;

  const pendingLeaves = leaves.filter(
    (leave) => leave.status === "Pending"
  ).length;

  const departments = new Set(
    employees.map((employee) => employee.department)
  ).size;

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, Admin! Here's your HR overview.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => window.location.href = "/reports"}
        >
          <ArrowUpRight size={18} />
          View Reports
        </button>
      </div>

      {message && <p>{message}</p>}

      <div className="stats-grid">
        <StatCard
          title="Total Employees"
          value={employees.length.toString()}
          description="Active employees"
          icon={Users}
        />

        <StatCard
          title="Present Today"
          value={presentToday.toString()}
          description="Employees checked in"
          icon={UserCheck}
        />

        <StatCard
          title="Pending Leaves"
          value={pendingLeaves.toString()}
          description="Awaiting approval"
          icon={CalendarClock}
        />

        <StatCard
          title="Departments"
          value={departments.toString()}
          description="Employee departments"
          icon={Building2}
        />
      </div>

      <div className="dashboard-content">
        <div className="activity-card">
          <div className="section-heading">
            <h2>Recent Activities</h2>
            <button onClick={() => window.location.href = "/employees"}>
              View All
            </button>
          </div>

          <div className="activity-list">
            {activities.length === 0 ? (
              <p>No recent activities available.</p>
            ) : (
              activities.map((activity, index) => (
                <div className="activity-item" key={index}>
                  <div className="activity-avatar">
                    {activity.name.charAt(0)}
                  </div>

                  <div className="activity-details">
                    <h4>{activity.name}</h4>
                    <p>{activity.action}</p>
                  </div>

                  <div className="activity-meta">
                    <span
                      className={`status ${activity.status.toLowerCase().replace(" ", "-")}`}
                    >
                      {activity.status}
                    </span>
                    <small>{activity.date}</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="overview-card">
          <h2>Employee Overview</h2>

          {Array.from(
            employees.reduce((map, employee) => {
              map.set(
                employee.department,
                (map.get(employee.department) || 0) + 1
              );
              return map;
            }, new Map<string, number>())
          ).map(([department, count]) => {
            const percentage =
              employees.length > 0
                ? (count / employees.length) * 100
                : 0;

            return (
              <div key={department}>
                <div className="overview-item">
                  <span>{department}</span>
                  <strong>{count}</strong>
                </div>

                <div className="progress">
                  <div style={{ width: `${percentage}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;