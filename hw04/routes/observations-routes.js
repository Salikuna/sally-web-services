import { Router } from "express";
import * as controller from "../controllers/observations-controller.js";

const router = Router();

router.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

router.get("/", controller.list);
router.post("/", controller.create);
router.put("/:id/confirm", controller.confirm);
router.put("/:id", controller.update);
router.delete("/:id", controller.remove);

export default router;
