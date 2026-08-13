import prisma from "../config/db.js";
import { assertBaseAccess } from "../middlewares/authMiddleware.js";

function dateRange(startDate, endDate, field) {
  if (!startDate && !endDate) return {};
  return {
    [field]: {
      ...(startDate ? { gte: new Date(startDate) } : {}),
      ...(endDate ? { lte: new Date(`${endDate}T23:59:59.999`) } : {})
    }
  };
}

export async function getInventory(req, res) {
  const {
    baseId,
    equipmentTypeId,
    startDate,
    endDate
  } = req.query;

  const requestedBase = baseId ? Number(baseId) : null;
  const requestedEquipment = equipmentTypeId ? Number(equipmentTypeId) : null;

  if (requestedBase && !assertBaseAccess(req.user, requestedBase)) {
    return res.status(403).json({ message: "You cannot access this base" });
  }

  const baseFilter = requestedBase
    ? { baseId: requestedBase }
    : req.user.role === "ADMIN"
      ? {}
      : { baseId: req.user.baseId };

  const equipmentFilter = requestedEquipment
    ? { equipmentTypeId: requestedEquipment }
    : {};

  const [assets, purchases, transfersIn, transfersOut, assignments, expenditures, equipmentTypes, bases] =
    await Promise.all([
      prisma.asset.findMany({
        where: { ...baseFilter, ...equipmentFilter },
        include: { base: true, equipmentType: true }
      }),

      prisma.purchase.findMany({
        where: { ...baseFilter, ...equipmentFilter, ...dateRange(startDate, endDate, "purchasedAt") }
      }),

      prisma.transfer.findMany({
        where: {
          ...equipmentFilter,
          ...(baseFilter.baseId ? { toBaseId: baseFilter.baseId } : requestedBase ? { toBaseId: requestedBase } : {}),
          ...dateRange(startDate, endDate, "transferredAt")
        }
      }),

      prisma.transfer.findMany({
        where: {
          ...equipmentFilter,
          ...(baseFilter.baseId ? { fromBaseId: baseFilter.baseId } : requestedBase ? { fromBaseId: requestedBase } : {}),
          ...dateRange(startDate, endDate, "transferredAt")
        }
      }),

      prisma.assignment.findMany({
        where: {
          ...baseFilter,
          ...equipmentFilter,
          ...dateRange(startDate, endDate, "assignedAt")
        }
      }),

      prisma.expenditure.findMany({
        where: {
          ...baseFilter,
          ...equipmentFilter,
          ...dateRange(startDate, endDate, "expendedAt")
        }
      }),

      prisma.equipmentType.findMany({ orderBy: { name: "asc" } }),
      prisma.base.findMany({ orderBy: { name: "asc" } })
    ]);

  const purchasesTotal = purchases.reduce((sum, row) => sum + row.quantity, 0);
  const transfersInTotal = transfersIn.reduce((sum, row) => sum + row.quantity, 0);
  const transfersOutTotal = transfersOut.reduce((sum, row) => sum + row.quantity, 0);
  const assignedTotal = assignments.reduce((sum, row) => sum + row.quantity, 0);
  const expendedTotal = expenditures.reduce((sum, row) => sum + row.quantity, 0);

  const netMovement = purchasesTotal + transfersInTotal - transfersOutTotal;
  const closing = assets.reduce((sum, row) => sum + row.quantity, 0);
  const opening = closing - netMovement + assignedTotal + expendedTotal;

  res.json({
    summary: {
      opening,
      purchases: purchasesTotal,
      transfersIn: transfersInTotal,
      transfersOut: transfersOutTotal,
      netMovement,
      assigned: assignedTotal,
      expended: expendedTotal,
      closing
    },
    assets,
    equipmentTypes,
    bases: req.user.role === "ADMIN"
      ? bases
      : bases.filter(base => base.id === req.user.baseId)
  });
}
