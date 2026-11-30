# CareerTrack

CareerTrack is a full-stack web application designed to help students and job seekers organize their job applications, manage important deadlines, and track their career progress in one place.

Developed for CSDS 221 — Full Stack Web Development at Case Western Reserve University.

## Live Application

**Live Website:** [CareerTrack](https://careertrack-jtl9.onrender.com)

**API Health Check:** [Server Status](https://careertrack-jtl9.onrender.com/api/health)

CareerTrack is publicly accessible and does not require account registration.

## Features

### Dashboard
- Overview of total applications, submitted applications, interviews, and offers.
- Interactive application status chart.
- Recent applications and upcoming reminders.

### Application Management
- Add, view, edit, and delete job applications.
- Track company names, job titles, locations, employment types, and application statuses.
- Store application deadlines, interview dates, follow-up dates, job posting links, and notes.
- Search, filter, and sort applications.

### Deadlines and Reminders
- Track upcoming and overdue application deadlines.
- Manage interview dates and scheduled follow-ups.
- Automatically generate follow-up suggestions after 14 days without a response.
- Prioritize reminders based on urgency.

### Career Analytics
- Calculate interview and offer rates.
- Visualize monthly application activity.
- Automatically update analytics when applications change.

### Personal Workspaces
- Automatically create an anonymous workspace for each new visitor.
- Maintain workspace data using browser cookies and MongoDB.
- No account registration required.

## Technology Stack

| Component          | Technology              |
|--------------------|-------------------------|
| Frontend           | HTML5, CSS3, JavaScript |
| UI Framework       | Bootstrap 5             |
| Icons              | Bootstrap Icons         |
| Data Visualization | Chart.js                |
| Backend            | Node.js, Express.js     |
| Database           | MongoDB Atlas           |
| Database Modeling  | Mongoose                |
| Testing            | Node.js Test Runner     |
| Version Control    | Git and GitHub          |
| Cloud Hosting      | Render                  |

## Project Structure

```text
CareerTrack/
├── middleware/
│   └── workspace.js
├── models/
│   └── Application.js
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   └── index.html
├── routes/
│   └── applications.js
├── tests/
│   ├── analytics.test.js
│   └── deadlines.test.js
├── utils/
│   ├── analytics.js
│   └── deadlines.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Local Installation

### Prerequisites
- Node.js 22
- npm
- MongoDB Atlas account and connection string

### Setup
1. Clone the repository and navigate to the project directory.

2. Install dependencies:
   ```bash
   npm ci
   ```

3. Create a `.env` file using `.env.example` as a template:
   ```env
   PORT=3000
   MONGODB_URI=your_mongodb_connection_string
   ```
   Ensure your current IP address is authorized in the MongoDB Atlas IP Access List.

4. Start the application:
   ```bash
   npm start
   ```

5. Open `http://localhost:3000` in your browser.
For development with automatic server restarts, run:
```bash
npm run dev
```

## API Endpoints

| Method |           Endpoint            |              Description               |
|--------|-------------------------------|----------------------------------------|
| GET    | `/api/health`                 | Check server and database connectivity |
| GET    | `/api/applications`           | Retrieve all workspace applications    |
| GET    | `/api/applications/analytics` | Retrieve career analytics              |
| GET    | `/api/applications/deadlines` | Retrieve deadlines and reminders       |
| GET    | `/api/applications/:id`       | Retrieve a specific application        |
| POST   | `/api/applications`           | Create an application                  |
| PUT    | `/api/applications/:id`       | Update an application                  |
| DELETE | `/api/applications/:id`       | Delete an application                  |

## Testing
Run the automated tests using:
```bash
npm test
```

The project includes 21 automated tests covering analytics calculations, date handling, deadline detection, reminder prioritization, and automatic follow-up suggestions.

All 21 automated tests passed successfully.

## Privacy and Security
CareerTrack uses randomly generated workspace identifiers stored in HTTP-only cookies. Database operations are restricted to the current workspace. Database credentials are stored in environment variables and excluded from version control.

Workspaces are browser-based and do not require authentication. Clearing browser cookies may result in losing access to an existing workspace.

## Deployment
CareerTrack is deployed on Render as a single Express web service, with MongoDB Atlas providing persistent cloud database storage.

- **Hosting Platform:** Render
- **Deployment Region:** Ohio (US East)
- **Production Database:** MongoDB Atlas
- **Build Command:** `npm ci`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Automatic Deployment:** Enabled through GitHub
- **Environment Variables:** `MONGODB_URI` and `NODE_ENV`

The application uses Render's free hosting plan. The initial request may take longer if the service has been inactive. Production testing has verified application functionality, database persistence, responsive design, and workspace isolation.

## License

ISC
