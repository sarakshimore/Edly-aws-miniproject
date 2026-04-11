# Edly - AWS-Ready MERN E-Learning Platform

Edly is a full-stack e-learning platform where instructors create courses and students purchase and consume lecture content.  
This repository is structured for an AWS-first deployment model:

- Frontend hosted on Amazon S3 (static website hosting)
- Backend hosted on AWS Elastic Beanstalk
- Media uploads stored in Amazon S3
- Purchase notifications handled through Amazon SNS with message filtering
- Database hosted on MongoDB Atlas

## Features

- JWT-based authentication and protected routes
- Instructor course management (create, edit, publish)
- Lecture management with file uploads (video and PDF)
- Student purchase flow and course access protection
- Course progress tracking
- Certificate generation and verification
- SNS email notification flow for purchase invoice events

## Cloud Services Used

- AWS Elastic Beanstalk: backend deployment
- Amazon S3: frontend static hosting and media storage
- Amazon SNS: email notifications with filter policy (`user_email`)
- Amazon CloudWatch: backend logs/monitoring (Elastic Beanstalk compatible)

## Tech Stack

### Frontend (`client`)
- React + Vite
- Redux Toolkit + RTK Query
- Tailwind CSS + Radix UI
- React Router

### Backend (`server`)
- Node.js + Express
- Mongoose + MongoDB Atlas
- AWS SDK v3 (`@aws-sdk/client-s3`, `@aws-sdk/client-sns`)
- Multer + multer-s3

## Repository Structure

```text
edly-aws-miniproject/
  client/                 # React frontend
  server/                 # Express backend
    controllers/
    models/
    routes/
    utils/
    .platform/nginx/      # Elastic Beanstalk Nginx overrides
```

## Local Development Setup

### 1) Clone

```bash
git clone <your-repo-url>
cd edly-aws-miniproject
```

### 2) Backend Setup

```bash
cd server
npm install
```

Create `server/.env` (you can copy from `server/.env.example`):

```env
PORT=4000
MONGO_URI=your_mongodb_atlas_connection_string
SECRET_KEY=your_jwt_secret
FRONTEND_URL=your_production_frontend_url
FRONTEND_URL_DEV=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key

AWS_REGION=your_aws_region
S3_BUCKET=your_s3_bucket_name
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_SESSION_TOKEN=your_aws_session_token
SNS_TOPIC_ARN=your_sns_topic_arn

LECTURE_UPLOAD_MAX_BYTES=524288000
SERVER_REQUEST_TIMEOUT_MS=900000
SERVER_HEADERS_TIMEOUT_MS=960000
```

Run backend:

```bash
npm run dev
```

### 3) Frontend Setup

```bash
cd ../client
npm install
```

Create `client/.env`:

```env
VITE_PORT=4000
VITE_BACKEND_URL=http://localhost:4000
```

Run frontend:

```bash
npm run dev
```

## API Base URL

- Local backend: `http://localhost:4000`
- API prefix: `/api/v1`

Main route groups:

- `/api/v1/user`
- `/api/v1/course`
- `/api/v1/media`
- `/api/v1/purchase`
- `/api/v1/progress`
- `/api/v1/certificate`

## Purchase + SNS Flow Notes

- Purchase endpoint: `POST /api/v1/purchase/checkout/create-checkout-session`
- SNS filter policy uses message attribute key: `user_email`
- SNS email delivery requires subscription confirmation

Important: users must click the SNS "Confirm Subscription" email link before they receive published notifications.

## Lecture Upload Notes

- Upload endpoint: `POST /api/v1/media/upload-video`
- Allowed file types: MP4, WEBM, PDF
- Stored in S3 prefixes:
  - `course-videos/`
  - `course-pdfs/`

## Elastic Beanstalk Deployment Notes

- Backend startup command is already configured:
  - `npm start` -> `node index.js`
- Nginx upload and timeout settings are included:
  - `server/.platform/nginx/conf.d/upload.conf`

Ensure this `.platform` folder is included in deployment bundle.

## Troubleshooting

- If upload fails with CORS/network reset:
  - verify `FRONTEND_URL` in backend env
  - ensure `.platform/nginx/conf.d/upload.conf` is deployed
  - confirm `S3_BUCKET` and AWS credentials are valid
- If SNS email is not received:
  - verify `SNS_TOPIC_ARN`, AWS credentials, region
  - check spam/junk folder
  - confirm SNS subscription from email

## Scripts

### Backend (`server`)
- `npm run dev` - start with nodemon
- `npm start` - production start

### Frontend (`client`)
- `npm run dev` - start Vite dev server
- `npm run build` - production build
- `npm run preview` - preview build
