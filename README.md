# Hospital Management (Frontend Only)

Clean, modern **Hospital Management System** demo built with:

- React + Vite
- Tailwind CSS
- React Router
- Local data store (browser `localStorage`) with automatic seed data

## Features

- **Dashboard**: total patients, doctors, appointments + upcoming list
- **Patients**: add, edit, delete, view details (including medical history)
- **Doctors**: add, edit, delete (specialty + available days)
- **Appointments**: create, edit, delete (patient, doctor, date, status)
- **Validation**: basic required fields + age/phone checks
- **Responsive UI**: sidebar on desktop, drawer on mobile

## Setup

### 1) Install

```bash
cd client
npm install
```

### 2) Run

```bash
npm run dev
```

Open the URL printed in the terminal (e.g. `http://localhost:5173` or `http://127.0.0.1:5173`).

**If the browser shows "Connection failed" or "Unable to connect":**
- Make sure the dev server is still running in the terminal (don’t close it).
- Try opening the URL yourself: **http://127.0.0.1:5173** or **http://localhost:5173**.
- If you use a VPN or strict firewall, temporarily turn the VPN off or allow the app through the firewall.

## Notes

- Data is stored in your browser under `localStorage` key `hms_db_v1`.
- To reset to the sample seed data, clear site data in your browser or delete that key from DevTools.

