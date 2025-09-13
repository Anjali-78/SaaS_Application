import jwt from "jsonwebtoken";
import prisma from "./db";

const SECRET = process.env.JWT_SECRET || "changeme";

export function signToken(user) {
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email, 
      role: user.role, 
      tenantId: user.tenantId,
      tenantSlug: user.tenant?.slug 
    },
    SECRET,
    { expiresIn: "24h" }
  );
}

export async function verifyToken(req) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    throw new Error("No token provided");
  }
  
  const token = auth.split(" ")[1];
  if (!token) {
    throw new Error("No token provided");
  }
  
  try {
    const payload = jwt.verify(token, SECRET);
    const user = await prisma.user.findUnique({ 
      where: { id: payload.id },
      include: { tenant: true }
    });
    
    if (!user) {
      throw new Error("User not found");
    }
    
    return user;
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      throw new Error("Invalid token");
    } else if (error.name === 'TokenExpiredError') {
      throw new Error("Token expired");
    }
    throw error;
  }
}
