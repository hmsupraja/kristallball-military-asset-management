import prisma from "../config/db.js";
import { assertBaseAccess } from "../middlewares/authMiddleware.js";

export async function createAssignment(req, res) {
  const { baseId, equipmentTypeId, quantity, assignedTo } = req.body;
  const base = Number(baseId), equipment = Number(equipmentTypeId), qty = Number(quantity);

  if (!base || !equipment || !Number.isInteger(qty) || qty <= 0 || !assignedTo?.trim()) {
    return res.status(400).json({ message: "All fields are required and quantity must be positive" });
  }
  if (!assertBaseAccess(req.user, base)) return res.status(403).json({ message: "Base access denied" });

  const result = await prisma.$transaction(async tx => {
    const asset = await tx.asset.findUnique({ where: { baseId_equipmentTypeId: { baseId: base, equipmentTypeId: equipment } } });
    if (!asset || asset.quantity < qty) throw new Error("INSUFFICIENT_STOCK");

    const assignment = await tx.assignment.create({
      data: { baseId: base, equipmentTypeId: equipment, quantity: qty, assignedTo: assignedTo.trim() }
    });
    await tx.asset.update({
      where: { baseId_equipmentTypeId: { baseId: base, equipmentTypeId: equipment } },
      data: { quantity: { decrement: qty } }
    });
    await tx.auditLog.create({
      data: { userId: req.user.userId, action: "CREATE", entity: "Assignment", entityId: assignment.id, details: { baseId: base, equipmentTypeId: equipment, quantity: qty, assignedTo } }
    });
    return assignment;
  }).catch(e => e.message === "INSUFFICIENT_STOCK" ? null : Promise.reject(e));

  if (!result) return res.status(409).json({ message: "Insufficient stock" });
  res.status(201).json(result);
}

export async function createExpenditure(req, res) {
  const { baseId, equipmentTypeId, quantity, reason } = req.body;
  const base = Number(baseId), equipment = Number(equipmentTypeId), qty = Number(quantity);

  if (!base || !equipment || !Number.isInteger(qty) || qty <= 0) {
    return res.status(400).json({ message: "Valid base, equipment and positive quantity are required" });
  }
  if (!assertBaseAccess(req.user, base)) return res.status(403).json({ message: "Base access denied" });

  const result = await prisma.$transaction(async tx => {
    const asset = await tx.asset.findUnique({ where: { baseId_equipmentTypeId: { baseId: base, equipmentTypeId: equipment } } });
    if (!asset || asset.quantity < qty) throw new Error("INSUFFICIENT_STOCK");

    const expenditure = await tx.expenditure.create({
      data: { baseId: base, equipmentTypeId: equipment, quantity: qty, reason: reason?.trim() || null }
    });
    await tx.asset.update({
      where: { baseId_equipmentTypeId: { baseId: base, equipmentTypeId: equipment } },
      data: { quantity: { decrement: qty } }
    });
    await tx.auditLog.create({
      data: { userId: req.user.userId, action: "CREATE", entity: "Expenditure", entityId: expenditure.id, details: { baseId: base, equipmentTypeId: equipment, quantity: qty, reason } }
    });
    return expenditure;
  }).catch(e => e.message === "INSUFFICIENT_STOCK" ? null : Promise.reject(e));

  if (!result) return res.status(409).json({ message: "Insufficient stock" });
  res.status(201).json(result);
}

export async function listAssignments(req, res) {
  const where = req.user.role === "ADMIN" ? {} : { baseId: req.user.baseId };
  res.json(await prisma.assignment.findMany({ where, include: { base: true, equipmentType: true }, orderBy: { assignedAt: "desc" } }));
}

export async function listExpenditures(req, res) {
  const where = req.user.role === "ADMIN" ? {} : { baseId: req.user.baseId };
  res.json(await prisma.expenditure.findMany({ where, include: { base: true, equipmentType: true }, orderBy: { expendedAt: "desc" } }));
}

export async function getAuditLogs(req, res) {
  if (req.user.role !== "ADMIN") return res.status(403).json({ message: "Admin only" });
  res.json(await prisma.auditLog.findMany({
    include: { user: { select: { username: true, role: true } } },
    orderBy: { createdAt: "desc" },
    take: 200
  }));
}
