import { Router } from "express";
import { createTransfer, listTransfers } from "../controllers/transferController.js";

const router = Router();
router.get("/", listTransfers);
router.post("/", createTransfer);
export default router;
