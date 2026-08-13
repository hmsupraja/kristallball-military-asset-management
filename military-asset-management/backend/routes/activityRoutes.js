import { Router } from "express";
import {
  createAssignment, createExpenditure, listAssignments, listExpenditures, getAuditLogs
} from "../controllers/activityController.js";

const router = Router();

router.get("/assignments", listAssignments);
router.post("/assignments", createAssignment);
router.get("/expenditures", listExpenditures);
router.post("/expenditures", createExpenditure);
router.get("/audit-logs", getAuditLogs);

export default router;
