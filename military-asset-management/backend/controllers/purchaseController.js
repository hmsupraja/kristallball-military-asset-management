import prisma from "../config/db.js";
import { assertBaseAccess } from "../middlewares/authMiddleware.js";
import { audit } from "../services/auditService.js";

export async function createPurchase(req, res) {
  const { baseId, equipmentTypeId, quantity, purchasedAt } = req.body;
  const base = Number(baseId);
  const equipment = Number(equipmentTypeId);
  const qty = Number(quantity);

  if (!base || !equipment || !Number.isInteger(qty) || qty <= 0) {
    return res.status(400).json({ message: "Valid base, equipment type and positive integer quantity are required" });
  }

  if (!assertBaseAccess(req.user, base)) {
    return res.status(403).json({ message: "You cannot create a purchase for this base" });
  }

  const result = await prisma.$transaction(async (tx) => {
    const purchase = await tx.purchase.create({
      data: {
        baseId: base,
        equipmentTypeId: equipment,
        quantity: qty,
        purchasedAt: purchasedAt ? new Date(purchasedAt) : new Date()
      }
    });

    await tx.asset.upsert({
      where: { baseId_equipmentTypeId: { baseId: base, equipmentTypeId: equipment } },
      update: { quantity: { increment: qty } },
      create: { baseId: base, equipmentTypeId: equipment, quantity: qty }
    });

    await tx.auditLog.create({
      data: {
        userId: req.user.userId,
        action: "CREATE",
        entity: "Purchase",
        entityId: purchase.id,
        details: { baseId: base, equipmentTypeId: equipment, quantity: qty }
      }
    });

    return purchase;
  });

  res.status(201).json(result);
}

export async function listPurchases(req, res) {
  const where = req.user.role === "ADMIN" ? {} : { baseId: req.user.baseId };
  const purchases = await prisma.purchase.findMany({
    where,
    include: { base: true, equipmentType: true },
    orderBy: { purchasedAt: "desc" }
  });
  res.json(purchases);
}
