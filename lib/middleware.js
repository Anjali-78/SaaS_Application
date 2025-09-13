import { verifyToken } from "./auth";

export async function requireAuth(req, res) {
  try {
    const user = await verifyToken(req);
    req.user = user;
    return user;
  } catch (e) {
    res.status(401).json({ error: e.message || "Unauthorized" });
    return null;
  }
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    if (req.user.role !== role) {
      return res.status(403).json({ error: `Role ${role} required` });
    }
    
    next();
  };
}

export function requireAdmin(req, res, next) {
  return requireRole("ADMIN")(req, res, next);
}

export function requireMember(req, res, next) {
  return requireRole("MEMBER")(req, res, next);
}

export function requireAnyRole(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  
  if (!["ADMIN", "MEMBER"].includes(req.user.role)) {
    return res.status(403).json({ error: "Invalid role" });
  }
  
  next();
}
