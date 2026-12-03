import express from "express";
import mongoose from "mongoose";
import observationsRouter from "./routes/observations-routes.js";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { PHENOPHASES } from "./repositories/observations-repository.js";
import { listObservations } from "./services/observations-service.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.set("view engine", "ejs");
app.set(
  "views",
  path.join(path.dirname(fileURLToPath(import.meta.url)), "views"),
);
app.use(express.static("public"));
app.use("/observations", observationsRouter);

const trees = [
  {
    treeId: "ACRU-01",
    species: "Red Maple",
    latinName: "Acer Rubrum",
    site: "Locust Opening Rd.",
  },
  {
    treeId: "ACRU-03",
    species: "Red Maple",
    latinName: "Acer Rubrum",
    site: "Causeway Rd.",
  },
  {
    treeId: "QURU-01",
    species: "Red Oak",
    latinName: "Quercus Rubra",
    site: "Locust Opening Rd.",
  },
  {
    treeId: "QURU-03",
    species: "Red Oak",
    latinName: "Quercus Rubra",
    site: "Prospect Hill Rd.",
  },
  {
    treeId: "BEPA-05",
    species: "Paper Birch",
    latinName: "Betula Papyrifera",
    site: null,
  },
  {
    treeId: "BEPA-07",
    species: "Paper Birch",
    latinName: "Betula Papyrifera",
    site: null,
  },
  {
    treeId: "FAGR-01",
    species: "Beech",
    latinName: "Fagus Grandifolia",
    site: "Locust Opening Rd.",
  },
  {
    treeId: "FAGR-04",
    species: "Beech",
    latinName: "Fagus Grandifolia",
    site: "Prospect Hill Rd.",
  },
];

app.get("/", (req, res) => {
  res.json({ message: "Harvard Forest Phenology Tracker", version: "1.0" });
});

app.get("/status", (req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
  });
});

app.get("/trees", (req, res) => {
  res.json(trees);
});

app.get("/trees/:treeId", (req, res) => {
  const tree = trees.find((item) => item.treeId === req.params.treeId);

  if (!tree) {
    return res.status(404).json({ error: "Tree not found" });
  }

  res.json(tree);
});

app.get("/dashboard", async (req, res) => {
  const result = await listObservations();

  if (!result.ok) {
    return res.status(result.error.status).json({
      error: result.error.message,
    });
  }

  res.render("dashboard", {
    trees,
    phenophases: PHENOPHASES,
    observations: result.value,
  });
});

const start = async () => {
  await mongoose.connect(
    process.env.MONGODB_URI ||
      "mongodb://dev:devpassword@mongo:27017/devdb?authSource=admin",
  );

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
};

start().catch(console.error);
