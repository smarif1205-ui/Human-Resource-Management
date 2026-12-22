# HRM – Human Resource Management System

## 1. Project Overview

HRM (Human Resource Management System) is a web-based application developed to manage employee information and essential HR operations.

The application uses React and TypeScript for the frontend, Python Flask for the backend REST API, and MySQL for database management.

The application is containerized using Docker and deployed on AWS.

## 2. Technologies Used

| Category | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, Flask, REST API |
| Database | MySQL 8.0 |
| Authentication | JWT |
| Containerization | Docker |
| Frontend Web Server | Nginx |
| Container Registry | Amazon ECR |
| Compute | Amazon EC2 |
| Database Hosting | Amazon RDS |
| Load Balancing | Application Load Balancer |
| Content Delivery | Amazon CloudFront |
| Static File Hosting | Amazon S3 |
| Server Management | AWS Systems Manager |
| Cloud Region | Asia Pacific (Hyderabad) – ap-south-2 |

## 3. Application Features

### Authentication
- User login
- JWT-based authentication
- Protected API endpoints

### Employee Management
- Add employees
- View employee details
- Edit employee information
- Delete employee records

### Attendance Management
- Add attendance records
- View attendance details
- Update attendance records
- Delete attendance records

### Leave Management
- Add leave requests
- View leave records

### Payroll Management
- Add payroll records
- View payroll information

### Reports Dashboard
- Employee statistics
- Attendance summary
- Leave request summary
- HRM dashboard

## 4. Project Structure

```text
HRM-Project/
│
├── backend/
│   ├── app.py
│   ├── routes.py
│   ├── models.py
│   ├── config.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .env.production
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## 5. Local Development

### Backend Setup

```powershell
cd D:\HRM-Project\backend
.\venv\Scripts\Activate
pip install -r requirements.txt
python app.py
```

Backend URL:

http://127.0.0.1:5000

### Frontend Setup

Open another PowerShell window:

```powershell
cd D:\HRM-Project\frontend
npm install
npm run dev
```

Frontend URL:

http://localhost:5173

## 6. Docker Deployment

Build the backend image:

```powershell
docker build -t hrm-backend ./backend
```

Build the frontend image:

```powershell
docker build -t hrm-frontend ./frontend
```

Start the local Docker environment:

```powershell
docker compose up -d --build
```

Check running containers:

```powershell
docker compose ps
```

## 7. AWS Cloud Architecture

The application is deployed using the following AWS services:

1. **Amazon EC2** – Hosts the backend Docker container.
2. **Amazon ECR** – Stores the backend Docker image.
3. **Amazon RDS** – Hosts the MySQL database.
4. **Application Load Balancer** – Routes incoming backend traffic to EC2.
5. **Amazon S3** – Stores the production frontend build.
6. **Amazon CloudFront** – Delivers the frontend and routes API requests to the backend.
7. **AWS Systems Manager** – Provides secure EC2 administration through Session Manager.
8. **AWS IAM** – Manages permissions for AWS resources.

### Application URL

https://d2vgc5kjh3w2ks.cloudfront.net

### Architecture Flow

```text
                 User Browser
                      |
                      v
               Amazon CloudFront
                      |
             --------------------
             |                  |
             v                  v
          Amazon S3        Application
          Frontend         Load Balancer
                               |
                               v
                          Amazon EC2
                         Flask Backend
                               |
                               v
                          Amazon RDS
                          MySQL Database
```

## 8. Production Build

Build the frontend:

```powershell
cd D:\HRM-Project\frontend
npm run build
```

Upload the production files to S3:

```powershell
aws s3 sync .\dist\ s3://hrm-frontend-041118530351-2026/ --delete --region ap-south-2
```

Clear CloudFront cache after uploading:

```powershell
aws cloudfront create-invalidation --distribution-id EAPOCGRXYI5GH --paths "/*"
```

## 9. Security Considerations

- Do not upload `.env` files or passwords to GitHub.
- Use strong database passwords and secret keys.
- Use IAM roles instead of storing AWS credentials on EC2.
- Keep the RDS database inaccessible to the public internet.
- Restrict security group access to required sources.
- Use JWT authentication for protected API endpoints.
- Configure HTTPS between CloudFront and the backend origin before using real credentials or employee data in production.

**Important:** The current CloudFront-to-ALB connection uses HTTP. End-to-end HTTPS and additional production security hardening remain outstanding.

## 10. Project Status

- Frontend development completed.
- Flask backend APIs implemented.
- MySQL database integration completed.
- JWT authentication implemented.
- Docker containerization completed.
- Backend image pushed to Amazon ECR.
- Backend deployed on Amazon EC2.
- MySQL database deployed on Amazon RDS.
- Application Load Balancer configured.
- Frontend deployed to Amazon S3.
- CloudFront distribution configured.
- Production frontend build and deployment verified.

**Project:** HRM – Human Resource Management System

**Status:** AWS deployment completed; final security hardening and production validation pending.
