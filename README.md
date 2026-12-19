# Placement Tracker

> A full-stack placement tracking web application that helps students organize job applications, monitor interview progress, record self-review feedback, and save AI-generated interview answers in one place.

---

## 1. Project Name and Description

**Project Name:** Placement Tracker

**What it is:** Placement Tracker is a full-stack web application built using the MERN stack (MongoDB, Express.js, React, Node.js) that acts as a personal placement dashboard for students applying to campus and off-campus jobs.

**Why we built it:** During placement season, students often track applications across scattered spreadsheets, chat messages, and separate notes—making it easy to lose track of interview stages, job links, past mistakes, and repeated interview questions. Placement Tracker brings all of that into a single, secure, authenticated workspace where every application, reflection, and interview question is organized per company and saved permanently in MongoDB.

---

## 2. Features and Functionality

* **User Authentication (Register & Login):** Secure account creation and sign-in with hashed passwords (`bcryptjs`) and JWT Bearer tokens so each user only sees and edits their own applications.
* **Interactive Dashboard:** Real-time summary cards displaying counts for **Total Applied**, **OA Passed**, **Interviews**, **Offers**, and **Rejected**, along with a quick-access list of recent applications.
* **New Application Form:** Add new job entries with **Company**, **Role**, **CTC / Package**, **Location**, **Job Link**, **Applied Date**, and **Status**.
* **Application History with Search & Filtering:** Search applications by company or role name and filter by status (`Applied`, `OA Passed`, `Interview`, `Offer`, `Rejected`).
* **Company Detail View:** Clicking any company opens its full detail page where you can update the application status, open the saved job posting link, or delete the application.
* **Self-Review Feedback Form:** Log and save structured post-interview reflections under *What Went Wrong*, *What To Improve*, and *General Notes / Interview Experience*.
* **Questions Asked Tracker:** Add and delete specific OA or interview questions tagged by category (`DSA`, `System Design`, `HR`, `Core CS`, or `Other`).
* **Ask AI & Persistent Answers:** Click **Ask AI** on any logged question to generate a structured interview answer (via Google Gemini API if configured, or a built-in fallback guide), edit it, and save it directly into MongoDB.

---

## 3. Technologies Used

| Technology | Where & Why It Is Used |
| :--- | :--- |
| **React** | Used to build the interactive single-page user interface (Auth screens, Dashboard, Forms, History list, and Company Detail View). |
| **Vite** | Used as the frontend build tool and development server for fast hot-module reloading and bundling. |
| **Axios** | Used in the frontend to call backend REST APIs, with a request interceptor that automatically attaches the JWT `Authorization: Bearer <token>` header. |
| **Lucide React** | Used for clean, lightweight UI icons across the sidebar, buttons, search bar, and cards. |
| **Custom CSS** | Used (`App.css` & `index.css`) for the responsive sidebar layout, metric cards, status badges, and clean blue/slate theme. |
| **Node.js** | Used as the JavaScript runtime environment for executing the backend server. |
| **Express.js** | Used to build the REST API server, handle routing (`/api/auth`, `/api/applications`, `/api/ai/answer`), and run authentication and error-handling middleware. |
| **REST API** | Used as the communication layer between frontend and backend, handling JSON requests/responses across public auth routes and JWT-protected CRUD/AI endpoints. |
| **MongoDB** | Used as the NoSQL database to persistently store user accounts, job applications, feedback notes, and interview Q&A arrays. |
| **Mongoose** | Used as the ODM (Object Data Modeling) library to define schemas, validate data, and query MongoDB from Express. |
| **bcryptjs** | Used on the backend to securely hash user passwords before storing them and compare passwords during login. |
| **jsonwebtoken (JWT)** | Used to generate signed login tokens and protect private API routes so users can only access their own records. |
| **dotenv & CORS** | `dotenv` loads secret environment variables from `.env`; `cors` allows the React frontend to communicate safely with the Express backend. |
| **Google Gemini API (Optional)** | Used in `POST /api/ai/answer` when `GEMINI_API_KEY` is provided to generate live interview answers; falls back gracefully to a built-in structured guide if no key is set. |
| **Testing & Validation Tools** | Browser DevTools, terminal logs, and manual end-to-end API/UI testing were used to validate workflows, HTTP responses, JWT protection, and MongoDB persistence. |

---

## 4. Application Architecture & Project Structure

Placement Tracker follows a modular client-server **REST API** architecture. The **React + Vite** frontend communicates with the **Node.js + Express** backend using Axios with JWT authentication tokens, and the backend handles data persistence in **MongoDB Atlas** (via Mongoose) along with optional AI answer generation via the **Gemini API**.

![Placement Tracker Application Architecture](./screenshots/architecture.png)

### Complete Project Folder Structure

Instead of putting all code into one large file, the project is cleanly divided into separate folders and modular files, each handling a specific responsibility (database config, models, controllers, routes, middleware, API helpers, and UI components):

```text
placetrack-mern/
├── backend/
│   ├── config/
│   │   └── db.js                      # MongoDB connection setup
│   ├── controllers/
│   │   └── applicationController.js   # Modular CRUD & business logic functions
│   ├── middleware/
│   │   └── errorHandler.js            # Centralized Express error handling
│   ├── models/
│   │   └── Application.js             # Mongoose schema & data model
│   ├── routes/
│   │   └── applicationRoutes.js       # Express API route definitions
│   ├── .env.example                   # Sample environment variable template
│   ├── .env                           # Local secrets (excluded via .gitignore)
│   ├── package.json                   # Backend dependencies & scripts
│   └── server.js                      # Express server entry point, Auth & AI routes
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── api/
│   │   │   └── applicationApi.js      # Centralized Axios API helper functions
│   │   ├── components/
│   │   │   ├── ApplicationCard.jsx    # Reusable application card component
│   │   │   └── ApplicationForm.jsx    # Reusable application form component
│   │   ├── App.jsx                    # Main UI (Auth, Dashboard, History, Detail View)
│   │   ├── App.css                    # Layout & component styling
│   │   ├── index.css                  # Global base styles
│   │   └── main.jsx                   # React entry point
│   ├── index.html
│   ├── package.json                   # Frontend dependencies & Vite scripts
│   └── vite.config.js                 # Vite configuration
├── screenshots/
│   └── architecture.png               # System architecture diagram
├── .gitignore                         # Excludes node_modules/, .env, dist/
└── README.md
```

### Core REST API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user and return a JWT token |
| `POST` | `/api/auth/login` | Public | Authenticate user and return a JWT token |
| `GET` | `/api/applications` | Protected | Fetch logged-in user's applications (supports `status` & `search`) |
| `POST` | `/api/applications` | Protected | Create a new placement application |
| `PUT` | `/api/applications/:id` | Protected | Update status, feedback, or questions/answers |
| `DELETE` | `/api/applications/:id` | Protected | Delete an application |
| `POST` | `/api/ai/answer` | Protected | Generate an AI answer for a logged question |

---

## 5. Setup and Installation Instructions

### Prerequisites
* **Node.js** (v18 or higher)
* **MongoDB** (Atlas cloud connection string or local MongoDB instance)

### Step 1: Clone the Repository
```bash
git clone [https://github.com/AISHWARYA251166/placetrack-mern.git](https://github.com/AISHWARYA251166/placetrack-mern.git)
cd placetrack-mern
```

### Step 2: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 3: Create Environment File (`backend/.env`)
Inside the `backend/` folder, create a file named `.env` and add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret_key
GEMINI_API_KEY=your_gemini_api_key_optional
```

### Step 4: Install Frontend Dependencies
Open a second terminal from the project root folder and run:

```bash
cd frontend
npm install
```

---

## 6. Instructions to Run the Application

Run the **backend** and **frontend** in two separate terminals:

### Terminal 1 — Start the Backend Server
```bash
cd backend
node server.js
```
You should see:
```text
Server running on http://localhost:5000
MongoDB connected
```

### Terminal 2 — Start the Frontend Server
```bash
cd frontend
npm run dev
```
Open the local URL displayed in the terminal (typically `http://localhost:5173` or `http://localhost:5174`), click **Register** to create an account, and start tracking your placements.

---

## 7. Testing, Validation & Known Limitations

### Major Workflows Tested
* **Authentication Flow:** Verified user registration, password hashing, login token generation, and protected route access.
* **Application CRUD Flow:** Tested creating a new application, viewing it on the Dashboard and History tab, searching/filtering by status, updating status, and deleting records.
* **Feedback & Q&A Flow:** Verified saving self-review feedback (*What Went Wrong*, *What To Improve*, *General Notes*), adding categorized questions, generating answers via **Ask AI**, editing answers, and confirming persistence after a full page refresh (`F5`).

### Bugs Identified and Fixed
* **Backend startup script mismatch:** Fixed an issue where the backend terminal ran `vite` instead of `node server.js`, causing port `5173` conflicts and failed authentication requests.
* **ES Module vs. CommonJS conflict:** Resolved `ReferenceError: require is not defined in ES module scope` caused by `"type": "module"` in `backend/package.json`.

### API & Database Validation
* Validated JSON request/response payloads across `/api/auth`, `/api/applications`, and `/api/ai/answer`.
* Confirmed Mongoose schema validation and per-user MongoDB data isolation using JWT Bearer tokens.

### Known Limitations
* **Optional AI Key:** Without `GEMINI_API_KEY` configured in `backend/.env`, **Ask AI** returns a built-in structured interview guide rather than a live LLM response.
* **No Automated Test Suite:** Verification was performed manually end-to-end across the UI, API responses, and MongoDB; automated unit/integration tests (e.g., Jest/Supertest) are not yet included.
* **Local Execution:** The app is currently configured for local development (`localhost:5000` / `localhost:5173–5174`) rather than a live deployed production URL.

---

## 8. Screenshots or a Short Demonstration

* **Application Architecture Diagram:** Shown in Section 4 (`./screenshots/architecture.png`).
* **Demo Video:** *(Upload your demonstration video to GitHub or add the link here.)*

---

## 9. AI Development Experience — How I Used Code0

During the development of **Placement Tracker**, **Code0** served as an AI coding collaborator that helped streamline planning, speed up implementation, and troubleshoot real-time configuration errors. Instead of spending hours writing repetitive boilerplate or getting stuck on environment mismatches, I used Code0 to break down feature requirements clearly, structure the full-stack authentication and CRUD logic, and verify best practices for Git and documentation.

---

## 10. Specific Tasks Where Code0 Was Used

1. **Planning & Requirement Breakdown:** Translated the project goals into a structured upgrade plan covering authentication, extended Mongoose schemas (`User`, `Application`, embedded `questionsAsked`), feedback tracking, and AI Q&A integration.
2. **Backend Authentication & Protected Routes:** Helped design the `bcryptjs` password hashing flow, `jsonwebtoken` verification middleware, and per-user data isolation on all `/api/applications` routes.
3. **Frontend Component & UI Structuring:** Assisted in organizing the tabbed React layout (Login/Register toggle, Dashboard stats, New Application form, searchable History list, and Company Detail View with Feedback and Ask AI cards).
4. **Debugging Runtime & Configuration Errors:** Diagnosed why authentication requests failed (the backend terminal was running `vite` instead of `node server.js`) and helped resolve the Node.js ES module vs. CommonJS conflict (`"type": "module"` in `backend/package.json`).
5. **Git Safety & Documentation:** Verified `.gitignore` exclusions (`node_modules/`, `.env`, `dist/`), fixed the Git remote URL configuration, and structured this project README to meet submission guidelines.