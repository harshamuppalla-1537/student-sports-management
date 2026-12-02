
const express = require("express");
const path = require("path");
const { supabase } = require("./supabase");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Serve login page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "login.html"));
});

// Serve frontend files
app.use(express.static(path.join(__dirname, "..", "frontend")));

// Authentication middleware
async function requireAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Please login first"
            });
        }

        const token = authHeader.split(" ")[1];

        const { data, error } = await supabase.auth.getUser(token);

        if (error || !data.user) {
            return res.status(401).json({
                error: "Invalid or expired login session"
            });
        }

        req.user = data.user;
        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        return res.status(401).json({
            error: "Authentication failed"
        });
    }
}

// Protect all API routes
app.use("/api", requireAuth);

// Format database records
const formatters = {
    athletes: (a) => ({
        id: a.id,
        name: a.name,
        studentId: a.student_id,
        department: a.department || "",
        year: a.year || "",
        sport: a.sport,
        team: a.team || ""
    }),

    teams: (t) => ({
        id: t.id,
        name: t.name,
        sport: t.sport,
        coach: t.coach || ""
    }),

    events: (e) => ({
        id: e.id,
        name: e.name,
        sport: e.sport,
        date: e.date,
        venue: e.venue || "",
        status: e.status || "Upcoming"
    }),

    registrations: (r) => ({
        id: r.id,
        athleteId: r.athlete_id,
        eventId: r.event_id,
        registeredAt: r.registered_at
    })
};

// Dashboard
app.get("/api/dashboard", async (req, res) => {
    try {
        const [a, t, e, r] = await Promise.all([
            supabase.from("athletes").select("*"),
            supabase.from("teams").select("*"),
            supabase.from("events").select("*"),
            supabase.from("registrations").select("*")
        ]);

        for (const result of [a, t, e, r]) {
            if (result.error) throw result.error;
        }

        const events = e.data.map(formatters.events);

        res.json({
            athletes: a.data.length,
            teams: t.data.length,
            events: e.data.length,
            registrations: r.data.length,
            upcomingEvents: events
                .filter(event => event.status !== "Completed")
                .slice(0, 5)
        });

    } catch (error) {
        console.error("Dashboard error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Get all records
for (const resource of Object.keys(formatters)) {
    app.get(`/api/${resource}`, async (req, res) => {
        try {
            const { data, error } = await supabase
                .from(resource)
                .select("*")
                .order("id", { ascending: true });

            if (error) throw error;

            res.json(data.map(formatters[resource]));

        } catch (error) {
            console.error(`Get ${resource} error:`, error.message);
            res.status(500).json({ error: error.message });
        }
    });
}

// Create athlete
app.post("/api/athletes", async (req, res) => {
    try {
        const { name, studentId, department, year, sport, team } = req.body;

        if (!name || !studentId || !sport) {
            return res.status(400).json({
                error: "Name, student ID and sport are required."
            });
        }

        const { data, error } = await supabase
            .from("athletes")
            .insert([{
                name,
                student_id: studentId,
                department: department || "",
                year: year || "",
                sport,
                team: team || ""
            }])
            .select()
            .single();

        if (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    error: "That student ID is already registered."
                });
            }
            throw error;
        }

        res.status(201).json(formatters.athletes(data));

    } catch (error) {
        console.error("Create athlete error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Create team
app.post("/api/teams", async (req, res) => {
    try {
        const { name, sport, coach } = req.body;

        if (!name || !sport) {
            return res.status(400).json({
                error: "Team name and sport are required."
            });
        }

        const { data, error } = await supabase
            .from("teams")
            .insert([{ name, sport, coach: coach || "" }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json(formatters.teams(data));

    } catch (error) {
        console.error("Create team error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Create event
app.post("/api/events", async (req, res) => {
    try {
        const { name, sport, date, venue, status } = req.body;

        if (!name || !sport || !date) {
            return res.status(400).json({
                error: "Event name, sport and date are required."
            });
        }

        const { data, error } = await supabase
            .from("events")
            .insert([{
                name,
                sport,
                date,
                venue: venue || "",
                status: status || "Upcoming"
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json(formatters.events(data));

    } catch (error) {
        console.error("Create event error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Register athlete for event
app.post("/api/registrations", async (req, res) => {
    try {
        const { athleteId, eventId } = req.body;

        if (!athleteId || !eventId) {
            return res.status(400).json({
                error: "Choose a valid athlete and event."
            });
        }

        const [athlete, event] = await Promise.all([
            supabase.from("athletes")
                .select("id")
                .eq("id", athleteId)
                .maybeSingle(),

            supabase.from("events")
                .select("id")
                .eq("id", eventId)
                .maybeSingle()
        ]);

        if (athlete.error) throw athlete.error;
        if (event.error) throw event.error;

        if (!athlete.data || !event.data) {
            return res.status(400).json({
                error: "Choose a valid athlete and event."
            });
        }

        const { data, error } = await supabase
            .from("registrations")
            .insert([{
                athlete_id: athlete.data.id,
                event_id: event.data.id
            }])
            .select()
            .single();

        if (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    error: "This athlete is already registered for this event."
                });
            }
            throw error;
        }

        res.status(201).json(formatters.registrations(data));

    } catch (error) {
        console.error("Registration error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Delete records
app.delete("/api/:resource/:id", async (req, res) => {
    try {
        const { resource, id } = req.params;

        if (!Object.keys(formatters).includes(resource)) {
            return res.status(404).json({
                error: "Resource not found."
            });
        }

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                error: "Invalid record ID."
            });
        }

        const { data, error } = await supabase
            .from(resource)
            .delete()
            .eq("id", Number(id))
            .select("id");

        if (error) throw error;

        if (!data || data.length === 0) {
            return res.status(404).json({
                error: "Record not found."
            });
        }

        res.json({
            message: "Deleted successfully."
        });

    } catch (error) {
        console.error("Delete error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Start server - ONLY ONE app.listen()
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Sports Management System running on port ${PORT}`);
});
