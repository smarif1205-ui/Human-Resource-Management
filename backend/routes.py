from flask_jwt_extended import (
    create_access_token,
    jwt_required
)

from flask import Blueprint, request, jsonify
from models import db, Employee, Attendance, LeaveRequest, Payroll, User
from datetime import datetime

employee_bp = Blueprint("employees", __name__)


# ==================================================
# EMPLOYEE API - GET ALL
# ==================================================

@employee_bp.route("/api/employees", methods=["GET"])
@jwt_required()
def get_employees():
    employees = Employee.query.all()

    return jsonify([
        {
            "id": emp.id,
            "name": emp.name,
            "email": emp.email,
            "department": emp.department,
            "role": emp.role
        }
        for emp in employees
    ])


# ==================================================
# EMPLOYEE API - ADD
# ==================================================

@employee_bp.route("/api/employees", methods=["POST"])
@jwt_required()
def add_employee():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Employee data is required"}), 400

    required_fields = ["name", "email", "department", "role"]

    if any(
        not isinstance(data.get(field), str) or not data[field].strip()
        for field in required_fields
    ):
        return jsonify({"error": "All fields are required"}), 400

    email = data["email"].strip().lower()

    if Employee.query.filter_by(email=email).first():
        return jsonify({"error": "Email already exists"}), 409

    employee = Employee(
        name=data["name"].strip(),
        email=email,
        department=data["department"].strip(),
        role=data["role"].strip()
    )

    db.session.add(employee)
    db.session.commit()

    return jsonify({
        "message": "Employee added successfully",
        "id": employee.id
    }), 201


# ==================================================
# EMPLOYEE API - UPDATE
# ==================================================

@employee_bp.route("/api/employees/<int:employee_id>", methods=["PUT"])
@jwt_required()
def update_employee(employee_id):
    data = request.get_json()

    if not data:
        return jsonify({"error": "Employee data is required"}), 400

    employee = db.session.get(Employee, employee_id)

    if not employee:
        return jsonify({"error": "Employee not found"}), 404

    required_fields = ["name", "email", "department", "role"]

    if any(
        not isinstance(data.get(field), str) or not data[field].strip()
        for field in required_fields
    ):
        return jsonify({"error": "All fields are required"}), 400

    email = data["email"].strip().lower()

    existing_employee = Employee.query.filter(
        Employee.email == email,
        Employee.id != employee_id
    ).first()

    if existing_employee:
        return jsonify({"error": "Email already exists"}), 409

    employee.name = data["name"].strip()
    employee.email = email
    employee.department = data["department"].strip()
    employee.role = data["role"].strip()

    db.session.commit()

    return jsonify({
        "message": "Employee updated successfully"
    }), 200


# ==================================================
# EMPLOYEE API - DELETE
# ==================================================

@employee_bp.route("/api/employees/<int:employee_id>", methods=["DELETE"])
@jwt_required()
def delete_employee(employee_id):
    employee = db.session.get(Employee, employee_id)

    if not employee:
        return jsonify({"error": "Employee not found"}), 404

    has_attendance = Attendance.query.filter_by(
        employee_id=employee_id
    ).first()

    has_leaves = LeaveRequest.query.filter_by(
        employee_id=employee_id
    ).first()

    has_payroll = Payroll.query.filter_by(
        employee_id=employee_id
    ).first()

    if has_attendance or has_leaves or has_payroll:
        return jsonify({
            "error": "Cannot delete employee because related attendance, leave or payroll records exist"
        }), 409

    db.session.delete(employee)
    db.session.commit()

    return jsonify({
        "message": "Employee deleted successfully"
    }), 200


# ==================================================
# ATTENDANCE API - GET ALL
# ==================================================

@employee_bp.route("/api/attendance", methods=["GET"])
@jwt_required()
def get_attendance():
    records = Attendance.query.all()

    return jsonify([
        {
            "id": record.id,
            "employee_id": record.employee_id,
            "date": record.date.isoformat(),
            "status": record.status
        }
        for record in records
    ])


# ==================================================
# ATTENDANCE API - ADD
# ==================================================

@employee_bp.route("/api/attendance", methods=["POST"])
@jwt_required()
def add_attendance():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Attendance data is required"}), 400

    required_fields = ["employee_id", "date", "status"]

    if any(not data.get(field) for field in required_fields):
        return jsonify({"error": "All fields are required"}), 400

    employee = db.session.get(Employee, data["employee_id"])

    if not employee:
        return jsonify({"error": "Employee not found"}), 404

    try:
        attendance_date = datetime.strptime(
            data["date"], "%Y-%m-%d"
        ).date()
    except (ValueError, TypeError):
        return jsonify({
            "error": "Invalid date format. Use YYYY-MM-DD"
        }), 400

    record = Attendance(
        employee_id=employee.id,
        date=attendance_date,
        status=data["status"]
    )

    db.session.add(record)
    db.session.commit()

    return jsonify({
        "message": "Attendance added successfully",
        "id": record.id
    }), 201


# ==================================================
# ATTENDANCE API - UPDATE
# ==================================================

@employee_bp.route("/api/attendance/<int:attendance_id>", methods=["PUT"])
@jwt_required()
def update_attendance(attendance_id):
    data = request.get_json()

    if not data:
        return jsonify({"error": "Attendance data is required"}), 400

    record = db.session.get(Attendance, attendance_id)

    if not record:
        return jsonify({"error": "Attendance record not found"}), 404

    required_fields = ["employee_id", "date", "status"]

    if any(not data.get(field) for field in required_fields):
        return jsonify({"error": "All fields are required"}), 400

    try:
        employee_id = int(data["employee_id"])
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid employee ID"}), 400

    employee = db.session.get(Employee, employee_id)

    if not employee:
        return jsonify({"error": "Employee not found"}), 404

    try:
        attendance_date = datetime.strptime(
            data["date"], "%Y-%m-%d"
        ).date()
    except (ValueError, TypeError):
        return jsonify({
            "error": "Invalid date format. Use YYYY-MM-DD"
        }), 400

    status = data["status"]

    if status not in ["Present", "Absent", "Leave"]:
        return jsonify({"error": "Invalid attendance status"}), 400

    record.employee_id = employee_id
    record.date = attendance_date
    record.status = status

    db.session.commit()

    return jsonify({
        "message": "Attendance updated successfully"
    }), 200


# ==================================================
# ATTENDANCE API - DELETE
# ==================================================

@employee_bp.route("/api/attendance/<int:attendance_id>", methods=["DELETE"])
@jwt_required()
def delete_attendance(attendance_id):
    record = db.session.get(Attendance, attendance_id)

    if not record:
        return jsonify({"error": "Attendance record not found"}), 404

    db.session.delete(record)
    db.session.commit()

    return jsonify({
        "message": "Attendance deleted successfully"
    }), 200


# ==================================================
# LEAVE MANAGEMENT API - GET ALL
# ==================================================

@employee_bp.route("/api/leaves", methods=["GET"])
@jwt_required()
def get_leaves():
    leaves = LeaveRequest.query.all()

    return jsonify([
        {
            "id": leave.id,
            "employee_id": leave.employee_id,
            "leave_type": leave.leave_type,
            "from_date": leave.from_date.isoformat(),
            "to_date": leave.to_date.isoformat(),
            "status": leave.status
        }
        for leave in leaves
    ])


# ==================================================
# LEAVE MANAGEMENT API - ADD
# ==================================================

@employee_bp.route("/api/leaves", methods=["POST"])
@jwt_required()
def add_leave():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Leave data is required"}), 400

    required_fields = [
        "employee_id", "leave_type", "from_date", "to_date"
    ]

    if any(not data.get(field) for field in required_fields):
        return jsonify({"error": "All fields are required"}), 400

    employee = db.session.get(Employee, data["employee_id"])

    if not employee:
        return jsonify({"error": "Employee not found"}), 404

    try:
        from_date = datetime.strptime(
            data["from_date"], "%Y-%m-%d"
        ).date()

        to_date = datetime.strptime(
            data["to_date"], "%Y-%m-%d"
        ).date()

    except (ValueError, TypeError):
        return jsonify({
            "error": "Invalid date format. Use YYYY-MM-DD"
        }), 400

    if to_date < from_date:
        return jsonify({
            "error": "To date cannot be before from date"
        }), 400

    leave = LeaveRequest(
        employee_id=employee.id,
        leave_type=data["leave_type"],
        from_date=from_date,
        to_date=to_date
    )

    db.session.add(leave)
    db.session.commit()

    return jsonify({
        "message": "Leave request submitted successfully",
        "id": leave.id
    }), 201


# ==================================================
# PAYROLL MANAGEMENT API - GET ALL
# ==================================================

@employee_bp.route("/api/payroll", methods=["GET"])
@jwt_required()
def get_payroll():
    records = Payroll.query.all()

    return jsonify([
        {
            "id": record.id,
            "employee_id": record.employee_id,
            "basic_salary": record.basic_salary,
            "allowances": record.allowances,
            "deductions": record.deductions
        }
        for record in records
    ])


# ==================================================
# PAYROLL MANAGEMENT API - ADD
# ==================================================

@employee_bp.route("/api/payroll", methods=["POST"])
@jwt_required()
def add_payroll():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Payroll data is required"}), 400

    required_fields = [
        "employee_id", "basic_salary", "allowances", "deductions"
    ]

    if any(
        field not in data or data[field] in (None, "")
        for field in required_fields
    ):
        return jsonify({"error": "All fields are required"}), 400

    try:
        employee_id = int(data["employee_id"])
        basic_salary = float(data["basic_salary"])
        allowances = float(data["allowances"])
        deductions = float(data["deductions"])

    except (ValueError, TypeError):
        return jsonify({"error": "Invalid payroll values"}), 400

    if basic_salary < 0 or allowances < 0 or deductions < 0:
        return jsonify({
            "error": "Salary values cannot be negative"
        }), 400

    employee = db.session.get(Employee, employee_id)

    if not employee:
        return jsonify({"error": "Employee not found"}), 404

    payroll = Payroll(
        employee_id=employee_id,
        basic_salary=basic_salary,
        allowances=allowances,
        deductions=deductions
    )

    db.session.add(payroll)
    db.session.commit()

    return jsonify({
        "message": "Payroll added successfully",
        "id": payroll.id
    }), 201


# ==================================================
# USER REGISTRATION API
# ==================================================

@employee_bp.route("/api/register", methods=["POST"])
def register_user():
    data = request.get_json()

    if not data:
        return jsonify({"error": "User data is required"}), 400

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not name or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    if len(password) < 8:
        return jsonify({
            "error": "Password must be at least 8 characters"
        }), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already registered"}), 409

    user = User(
        name=name,
        email=email
    )

    user.set_password(password)

    db.session.add(user)
    db.session.commit()

    return jsonify({
        "message": "User registered successfully",
        "id": user.id
    }), 201


# ==================================================
# USER LOGIN API
# ==================================================

@employee_bp.route("/api/login", methods=["POST"])
def login_user():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Login data is required"}), 400

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "error": "Email and password are required"
        }), 400

    user = User.query.filter_by(email=email).first()

    if not user or not user.check_password(password):
        return jsonify({
            "error": "Invalid email or password"
        }), 401

    access_token = create_access_token(
        identity=str(user.id)
    )

    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }), 200