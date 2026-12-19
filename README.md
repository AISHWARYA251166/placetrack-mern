# PlaceTrack — MERN Placement Tracker

A full-stack placement tracking web application built with the MERN stack (MongoDB, Express.js, React, Node.js). Students can manage job applications, track interview progress, log self-review feedback, record asked questions by category, and generate AI-powered interview answers saved directly to MongoDB.

## Features

- **User Authentication:** Secure Register and Login system using `bcryptjs` password hashing and `jsonwebtoken` (JWT) protected routes.
- **Dashboard Metrics:** Real-time summary cards showing Total Applied, OA Passed, Interviews, Offers, and Rejected counts, plus a recent applications list.
- **Application Management (Full CRUD):** Create, view, update, and delete job applications with company, role, CTC/package, location, job link, applied date, and status.
- **Search & Status Filtering:** Search applications by company or role and filter by status (`Applied`, `OA Passed`, `Interview`, `Offer`, `Rejected`).
- **Company Detail & Feedback View:** Click any company in History to update its status and save self-review feedback (*What Went Wrong*, *What To Improve*, *General Notes*).
- **Questions Asked Tracker + Ask AI:** Log interview/OA questions categorized by `DSA`, `System Design`, `HR`, `Core CS`, or `Other`. Click **Ask AI** to generate an answer, edit it, and save it in MongoDB.

## Tech Stack

- **Frontend:** React, Vite, Axios, Lucide React, CSS
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB (Atlas / Local)
- **Authentication:** JWT (`jsonwebtoken`), `bcryptjs`
- **AI Integration:** Google Gemini API (optional via `GEMINI_API_KEY`; falls back to a built-in structured interview answer guide when not configured)

## Project Structure

```text
placetrack-mern/
├── backend/
│   ├── server.js          # Consolidated Express API, MongoDB models, Auth & AI routes
│   ├── package.json
│   └── .env               # Local environment variables (not committed)
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Full React UI (Auth, Dashboard, Form, History, Detail View)
│   │   └── App.css        # Styling
│   └── package.json
├── .gitignore
└── README.md