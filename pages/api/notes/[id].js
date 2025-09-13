import prisma from "../../../lib/db";
import { requireAuth } from "../../../lib/middleware";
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

  const { id } = req.query;
  const noteId = parseInt(id);

  if (isNaN(noteId)) {
    return res.status(400).json({ error: "Invalid note ID" });
  }

  try {
    // Find note and ensure it belongs to the user's tenant
    const note = await prisma.note.findFirst({
      where: { 
        id: noteId,
        tenantId: user.tenantId 
      },
      include: {
        user: {
          select: { id: true, email: true, role: true }
        }
      }
    });

    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }

    if (req.method === "GET") {
      return res.status(200).json(note);
    }

    if (req.method === "PUT") {
      const { title, content } = req.body;

      if (!content) {
        return res.status(400).json({ error: "Content is required" });
      }

      const updatedNote = await prisma.note.update({
        where: { id: noteId },
        data: {
          title: title || null,
          content,
          updatedAt: new Date()
        },
        include: {
          user: {
            select: { id: true, email: true, role: true }
          }
        }
      });

      return res.status(200).json(updatedNote);
    }

    if (req.method === "DELETE") {
      await prisma.note.delete({
        where: { id: noteId }
      });

      return res.status(200).json({ success: true });
    }

    res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("Note API error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
