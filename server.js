const express = require("express");
const fs = require("fs");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

const DATA_FILE = __dirname + "/data.json";

function loadData() {
  if (fs.existsSync(DATA_FILE)) return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  return {};
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

app.get("/load", (req, res) => {
  try { res.json(loadData()); } 
  catch (err) { res.status(500).json({ error: "Gagal load data" }); }
});

app.post("/save", (req, res) => {
  try { saveData(req.body); res.json({ success: true }); } 
  catch (err) { res.status(500).json({ error: "Gagal save data" }); }
});

app.listen(PORT, () => console.log(`✅ Server jalan di http://localhost:${PORT}`));
