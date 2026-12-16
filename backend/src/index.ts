
import express from "express";
import cors from "cors";
import pool from "./db";
import authRouter from "./routes/auth";
import studiesRouter from "./routes/studies";
import applicationsRouter from "./routes/applications";
import schedulesRouter from "./routes/schedules";
import activitiesRouter from "./routes/activities";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/studies", studiesRouter);
app.use("/api/applications", applicationsRouter);
app.use("/api/schedules", schedulesRouter);
app.use("/api/activities", activitiesRouter);

app.get("/", (req, res) => {
  res.send("Study Platform API Server is running!");
});

app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT VERSION() AS version, DATABASE() AS databaseName"
    );

    res.json({
      success: true,
      database: result[0].databaseName,
      version: result[0].version,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false });
  }
});

// 회원가입 및 로그인 API
app.use("/api/auth", authRouter);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
