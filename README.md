# HRM – Human Resource Management System

A full-stack Human Resource Management System developed using React, TypeScript, Python Flask and MySQL, containerized using Docker and deployed on Amazon Web Services (AWS).

---

## Project Overview

The HRM application helps organizations manage employee information and essential human resource operations through a web-based dashboard.

The application provides employee management, attendance tracking, leave management, payroll management and HR reports.

The project follows a frontend-backend architecture with REST APIs, JWT authentication and a MySQL database.

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, Flask, Flask REST API |
| Database | MySQL 8.0 |
| Authentication | JWT |
| API Communication | Axios |
| Containerization | Docker, Docker Compose |
| Web Server | Nginx |
| Cloud Platform | Amazon Web Services |
| Version Control | Git, GitHub |

## AWS Services Used

| AWS Service | Purpose |
|---|---|
| Amazon EC2 | Hosts the Flask backend application |
| Amazon ECR | Stores backend Docker images |
| Amazon RDS | Managed MySQL database |
| Application Load Balancer | Routes incoming backend requests |
| Amazon S3 | Stores frontend production build files |
| Amazon CloudFront | Delivers frontend content and routes API requests |
| AWS IAM | Manages access permissions |
| AWS Systems Manager | Secure EC2 administration |

**AWS Region:** Asia Pacific (Hyderabad) – `ap-south-2`

## Application Features

### 1. User Authentication
- User login
- JWT-based authentication
- Protected backend API endpoints

### 2. Employee Management
- Add new employees
- View employee details
- Edit employee information
- Delete employee records

### 3. Attendance Management
- Add attendance records
- View attendance details
- Update attendance records
- Delete attendance records

### 4. Leave Management
- Add leave requests
- View leave records
- Track leave request status

### 5. Payroll Management
- Add payroll records
- View payroll information

### 6. Reports Dashboard
- Employee statistics
- Attendance summary
- Leave request summary
- HR dashboard information

## Project Architecture

The application follows a frontend-backend architecture.

```text
                  User Browser
                       |
                       v
                Amazon CloudFront
                       |
             ----------------------
             |                    |
             v                    v
         Amazon S3          Application Load
         React Frontend      Balancer (ALB)
                                  |
                                  v
                              Amazon EC2
                            Flask Backend
                                  |
                                  v
                              Amazon RDS
                             MySQL Database
```

### Application Request Flow

1. Users access the HRM frontend through CloudFront.
2. CloudFront delivers frontend files stored in Amazon S3.
3. API requests are routed through the Application Load Balancer.
4. The Flask backend runs inside a Docker container on EC2.
5. The backend communicates with the MySQL database hosted on Amazon RDS.
6. JWT authentication protects authorized API operations.

## Project Folder Structure

```text
HRM-Project/
│
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── models.py
│   ├── routes.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .dockerignore
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── dashboard/
│   │   │   ├── employees/
│   │   │   └── layout/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── employees/
│   │   │   ├── attendance/
│   │   │   ├── leaves/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Payroll.tsx
│   │   │   └── Reports.tsx
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── package-lock.json
│   ├── index.html
│   └── vite.config.ts
│
├── screenshots/
│   ├── 01-login.png
│   ├── 02-dashboard.png
│   ├── 03-employees.png
│   ├── 04-attendance.png
│   ├── 05-leaves.png
│   ├── 06-payroll.png
│   ├── 07-reports.png
│   └── 08-aws-architecture.png
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Application Screenshots

The following screenshots demonstrate the application interface.

### Login Page

![HRM Login](screenshots/01-login.png)

### Dashboard

![HRM Dashboard](screenshots/02-dashboard.png)

### Employee Management

![Employee Management](screenshots/03-employees.png)

### Attendance Management

![Attendance Management](screenshots/04-attendance.png)

### Leave Management

![Leave Management](screenshots/05-leaves.png)

### Payroll Management

![Payroll Management](screenshots/06-payroll.png)

### Reports Dashboard

![Reports Dashboard](screenshots/07-reports.png)

### AWS Architecture

![AWS Architecture](screenshots/08-aws-architecture.png)

*Add the actual screenshot files to the screenshots folder using the filenames above.*

## Local Development Setup

### Prerequisites

Install the following tools:

- Python
- Node.js and npm
- MySQL Server
- Docker Desktop
- Git

### Backend Setup

Open PowerShell:

```powershell
cd D:\HRM-Project\backend
```

Activate the Python virtual environment:

```powershell
.\venv\Scripts\Activate
```

Install Python dependencies:

```powershell
pip install -r requirements.txt
```

Configure the database connection and application secrets in the backend `.env` file.

Start the Flask backend:

```powershell
python app.py
```

Backend URL:

`http://127.0.0.1:5000`

### Frontend Setup

Open another PowerShell window:

```powershell
cd D:\HRM-Project\frontend
```

Install dependencies:

```powershell
npm install
```

Start the React development server:

```powershell
npm run dev
```

Frontend URL:

`http://localhost:5173`

## Docker Setup

Build the backend Docker image:

```powershell
docker build -t hrm-backend ./backend
```

Build the frontend Docker image:

```powershell
docker build -t hrm-frontend ./frontend
```

Start the application using Docker Compose:

```powershell
docker compose up -d --build
```

Check running containers:

```powershell
docker compose ps
```

Stop containers:

```powershell
docker compose down
```

## AWS Deployment

### Backend Deployment

1. Created an EC2 instance using Amazon Linux 2023.
2. Installed Docker on EC2.
3. Created an IAM role for EC2.
4. Created an Amazon ECR repository.
5. Built the backend Docker image locally.
6. Pushed the backend image to ECR.
7. Pulled the image from ECR onto EC2.
8. Configured environment variables for the backend container.
9. Started the Flask application using Docker.

### Database Deployment

1. Created an Amazon RDS MySQL database.
2. Configured the database name and credentials.
3. Created a database security group.
4. Allowed database access from the EC2 security group.
5. Connected the backend application to RDS.

### Load Balancer Configuration

1. Created an Application Load Balancer.
2. Created a target group for the Flask backend.
3. Registered the EC2 instance.
4. Configured the health check endpoint.
5. Configured the HTTP listener.
6. Verified target health.

### Frontend Deployment

1. Created an Amazon S3 bucket.
2. Configured CloudFront Origin Access Control.
3. Built the React application for production.
4. Uploaded the production build to S3.
5. Created a CloudFront distribution.
6. Configured the S3 origin for frontend delivery.
7. Configured the ALB origin for API requests.
8. Configured frontend route fallback.
9. Created CloudFront cache invalidations after deployment.

## Production Build and Deployment Commands

Build the frontend:

```powershell
cd D:\HRM-Project\frontend
npm run build
```

Upload the production files to S3:

```powershell
aws s3 sync .\dist\ s3://YOUR-S3-BUCKET-NAME/ --delete --region ap-south-2
```

Invalidate CloudFront cache:

```powershell
aws cloudfront create-invalidation --distribution-id YOUR-DISTRIBUTION-ID --paths "/*"
```

Replace the bucket name and distribution ID with your AWS resource values.

## Security Considerations

- Environment files must not be uploaded to GitHub.
- Database credentials must be stored securely.
- Use strong application secret keys.
- Use IAM roles for AWS service permissions.
- Restrict EC2 and RDS security group access.
- Keep the database inaccessible to the public internet.
- Use JWT authentication for protected API endpoints.
- Configure HTTPS between CloudFront and the ALB before using real credentials or employee information in production.
- Never publish AWS access keys, private keys or authentication tokens.

**Current deployment note:** The CloudFront viewer connection uses HTTPS, but the CloudFront-to-ALB origin connection currently uses HTTP. End-to-end HTTPS and final production security hardening remain pending.

## GitHub Repository

Source code:

[Human Resource Management System – GitHub](https://github.com/smarif1205-ui/Human-Resource-Management)

## Live Application

[Open HRM Application](https://d2vgc5kjh3w2ks.cloudfront.net)

## Project Status

| Component | Status |
|---|---|
| React Frontend | Completed |
| Flask Backend | Implemented |
| MySQL Database | Integrated |
| JWT Authentication | Implemented |
| Employee Management | Implemented |
| Attendance Management | Implemented |
| Leave Management | Implemented |
| Payroll Management | Implemented |
| Docker | Configured |
| Amazon ECR | Deployed |
| Amazon EC2 | Deployed |
| Amazon RDS | Deployed |
| Application Load Balancer | Configured |
| Amazon S3 | Deployed |
| Amazon CloudFront | Configured |
| GitHub | Uploaded |
| Production Security Hardening | Pending |

---

## Author

**Project:** Human Resource Management System (HRM)

**Description:** Full-stack HR management application with AWS cloud deployment.

**Repository:** Human-Resource-Management
