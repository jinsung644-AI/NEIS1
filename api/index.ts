import express from "express";

const app = express();
app.use(express.json());

// NEIS API Proxy Endpoints
app.get("/api/neis/school-info", async (req, res) => {
  try {
    const apiKey = (req.query.apiKey as string) || process.env.NEIS_API_KEY || "45622b85d2994e10826b9faada13d963";
    const schoolName = (req.query.schoolName as string) || "";

    if (!schoolName) {
      return res.status(400).json({ error: "schoolName parameter is required" });
    }

    const url = `https://open.neis.go.kr/hub/schoolInfo?KEY=${encodeURIComponent(apiKey)}&Type=json&pIndex=1&pSize=50&SCHUL_NM=${encodeURIComponent(schoolName)}`;
    const response = await fetch(url);
    const data = await response.json();

    return res.json(data);
  } catch (err: any) {
    console.error("Error fetching school info from NEIS:", err);
    return res.status(500).json({ error: err.message || "Failed to fetch school info" });
  }
});

app.get("/api/neis/schedule", async (req, res) => {
  try {
    const apiKey = (req.query.apiKey as string) || process.env.NEIS_API_KEY || "45622b85d2994e10826b9faada13d963";
    const atptCode = req.query.atptCode as string;
    const schoolCode = req.query.schoolCode as string;
    const fromYmd = req.query.fromYmd as string;
    const toYmd = req.query.toYmd as string;
    const yearMonth = req.query.yearMonth as string;

    if (!atptCode || !schoolCode) {
      return res.status(400).json({ error: "atptCode and schoolCode are required" });
    }

    let queryParams = `KEY=${encodeURIComponent(apiKey)}&Type=json&pIndex=1&pSize=1000&ATPT_OFCDC_SC_CODE=${encodeURIComponent(atptCode)}&SD_SCHUL_CODE=${encodeURIComponent(schoolCode)}`;

    if (fromYmd && toYmd) {
      queryParams += `&AA_FROM_YMD=${encodeURIComponent(fromYmd)}&AA_TO_YMD=${encodeURIComponent(toYmd)}`;
    } else if (yearMonth) {
      queryParams += `&AA_YMD=${encodeURIComponent(yearMonth)}`;
    }

    const url = `https://open.neis.go.kr/hub/SchoolSchedule?${queryParams}`;
    const response = await fetch(url);
    const data = await response.json();

    return res.json(data);
  } catch (err: any) {
    console.error("Error fetching school schedule from NEIS:", err);
    return res.status(500).json({ error: err.message || "Failed to fetch school schedule" });
  }
});

app.get("/api/neis/meal", async (req, res) => {
  try {
    const apiKey = (req.query.apiKey as string) || process.env.NEIS_API_KEY || "45622b85d2994e10826b9faada13d963";
    const atptCode = req.query.atptCode as string;
    const schoolCode = req.query.schoolCode as string;
    const fromYmd = req.query.fromYmd as string;
    const toYmd = req.query.toYmd as string;
    const mealYmd = req.query.mealYmd as string;

    if (!atptCode || !schoolCode) {
      return res.status(400).json({ error: "atptCode and schoolCode are required" });
    }

    let queryParams = `KEY=${encodeURIComponent(apiKey)}&Type=json&pIndex=1&pSize=1000&ATPT_OFCDC_SC_CODE=${encodeURIComponent(atptCode)}&SD_SCHUL_CODE=${encodeURIComponent(schoolCode)}`;

    if (fromYmd && toYmd) {
      queryParams += `&MLSV_FROM_YMD=${encodeURIComponent(fromYmd)}&MLSV_TO_YMD=${encodeURIComponent(toYmd)}`;
    } else if (mealYmd) {
      queryParams += `&MLSV_YMD=${encodeURIComponent(mealYmd)}`;
    }

    const url = `https://open.neis.go.kr/hub/mealServiceDietInfo?${queryParams}`;
    const response = await fetch(url);
    const data = await response.json();

    return res.json(data);
  } catch (err: any) {
    console.error("Error fetching school meal from NEIS:", err);
    return res.status(500).json({ error: err.message || "Failed to fetch school meal" });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

export default app;
