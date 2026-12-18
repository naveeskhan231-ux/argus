# ARGUS front end

React 18, Vite 5 and Tailwind CSS 3.

    npm install
    npm run dev      # http://localhost:5173
    npm run build    # production files in dist/

Camera access needs HTTPS or localhost. For phones on the local Wi-Fi, use a trusted certificate (for example mkcert) and add it to vite.config.js.

Roles and screens: Fan (Register), Gate staff (Gate), Security (Control room), Administrator (Matches, Dashboard, Incidents, Control room), everyone (Verify).

Match rules (src/ui.js): status comes from the clock (Upcoming, Gates open, Live, Finished, Cancelled). Registration closes before kick-off, each block has a seat limit, and gates open only inside the match window. The server must enforce all of these again and reserve seats atomically.

The screens use in-memory demo data. src/api.js lists the FastAPI endpoints to connect. Replace them module by module: Register, Gate, Control room, Incidents, Verify.
