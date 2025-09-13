import prisma from "../../../../lib/db";
import { requireAuth, requireAdmin } from "../../../../lib/middleware";
import { handleCORS, enableCORS } from "../../../../lib/cors";

export default async function handler(req, res) {
  // Handle CORS
  if (handleCORS(req, res)) return;
  enableCORS(res);
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Authenticate user
  const user = await requireAuth(req, res);
  if (!user) return;

  // Check if user is admin
  if (user.role !== "ADMIN") {
    return res.status(403).json({ error: "Admin access required" });
  }

  const { slug } = req.query;

  try {
    // Find tenant and ensure it belongs to the user
    const tenant = await prisma.tenant.findFirst({
      where: { 
        slug,
        id: user.tenantId 
      }
    });

    if (!tenant) {
      return res.status(404).json({ error: "Tenant not found" });
    }

    // Check if already upgraded
    if (tenant.plan === "PRO") {
      return res.status(400).json({ error: "Tenant is already on Pro plan" });
    }

    // Upgrade to Pro
    const upgradedTenant = await prisma.tenant.update({
      where: { id: tenant.id },
      data: { 
        plan: "PRO",
        updatedAt: new Date()
      }
    });

    res.status(200).json({
      success: true,
      tenant: upgradedTenant,
      message: "Successfully upgraded to Pro plan"
    });

  } catch (error) {
    console.error("Upgrade error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
