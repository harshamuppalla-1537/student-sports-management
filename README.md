# Student Sports Management System (Separate Frontend + Backend)

## Folder structure
```text
student-sports-management/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── backend/
│   ├── server.js
│   ├── package.json
│   └── data/
│       └── store.json
└── README.md
```

## Requirements
Install Node.js LTS from https://nodejs.org/ and use VS Code.

## Run the project
1. Extract this ZIP.
2. Open the extracted `student-sports-management` folder in VS Code.
3. Open Terminal → New Terminal.
4. Move into the backend folder:
   ```bash
   cd backend
   ```
5. Install Express:
   ```bash
   npm install
   ```
6. Start the backend:
   ```bash
   npm start
   ```
7. Open http://localhost:3000 in your browser.

Keep the terminal running while using the website. Press Ctrl+C to stop the server.

## How it works
- `frontend/index.html` provides the page structure.
- `frontend/style.css` provides the design.
- `frontend/app.js` calls backend APIs using `fetch()`.
- `backend/server.js` runs the Express server and API endpoints.
- `backend/data/store.json` stores demo records.

## Included features
- Dashboard statistics
- Add and delete athletes
- Create and delete teams
- Create and delete sports events
- Register athletes for events
- JSON-file persistence

This is a beginner/demo project. It does not include authentication or production-grade database security.
