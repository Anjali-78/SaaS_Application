import prisma from "../../../lib/db";
import { requireAuth, requireAnyRole } from "../../../lib/middleware";
import { handleCORS, enableCORS } from "../../../lib/cors";

export default async function handler(req, res) {
  // Handle CORS
  if (handleCORS(req, res)) return;
  enableCORS(res);
  // Authenticate user
  const user = await requireAuth(req, res);
  if (!user) return;

  // Check role
  if (!["ADMIN", "MEMBER"].includes(user.role)) {
    return res.status(403).json({ error: "Access denied" });
  }

  try {
    if (req.method === "GET") {
      // Get all notes for the user's tenant
      const notes = await prisma.note.findMany({
        where: { tenantId: user.tenantId },
        include: {
          user: {
            select: { id: true, email: true, role: true }
          }
        },
        orderBy: { createdAt: "desc" }
      });

      return res.status(200).json(notes);
    }

    if (req.method === "POST") {
      const { title, content } = req.body;

      if (!content) {
        return res.status(400).json({ error: "Content is required" });
      }

      // Check subscription limits for FREE plan
      if (user.tenant.plan === "FREE") {
        const noteCount = await prisma.note.count({
          where: { tenantId: user.tenantId }
        });

        if (noteCount >= 3) {
          return res.status(403).json({ 
            error: "Note limit reached. Upgrade to Pro for unlimited notes.",
            limitReached: true
          });
        }
      }

      // Create new note
      const note = await prisma.note.create({
        data: {
          title: title || null,
          content,
          tenantId: user.tenantId,
          createdBy: user.id
        },
        include: {
          user: {
            select: { id: true, email: true, role: true }
          }
        }
      });

      return res.status(201).json(note);
    }

    res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("Notes API error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
