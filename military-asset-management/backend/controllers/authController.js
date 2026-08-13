import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/db.js";

export async function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const user = await prisma.user.findUnique({
    where: { username },
    include: { base: true }
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const payload = {
    userId: user.id,
    username: user.username,
    role: user.role,
    baseId: user.baseId
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "8h" });

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      baseId: user.baseId,
      base: user.base?.name ?? null
    }
  });
}
