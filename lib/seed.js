import prisma from "./db.js";
import bcrypt from "bcryptjs";

async function main() {
  console.log("Clearing existing data...");
  await prisma.note.deleteMany();
  await prisma.user.deleteMany();
  await prisma.tenant.deleteMany();

  console.log("Creating tenants...");
  const password = await bcrypt.hash("password", 10);

  const acme = await prisma.tenant.create({
    data: { slug: "acme", name: "Acme", plan: "FREE" }
  });
  const globex = await prisma.tenant.create({
    data: { slug: "globex", name: "Globex", plan: "FREE" }
  });

  console.log("Creating users...");
  await prisma.user.createMany({
    data: [
      { email: "admin@acme.test", password, role: "ADMIN", tenantId: acme.id },
      { email: "user@acme.test", password, role: "MEMBER", tenantId: acme.id },
      { email: "admin@globex.test", password, role: "ADMIN", tenantId: globex.id },
      { email: "user@globex.test", password, role: "MEMBER", tenantId: globex.id }
    ]
  });

  console.log("Creating sample notes...");
  // Get the users to create sample notes
  const adminAcme = await prisma.user.findUnique({ where: { email: "admin@acme.test" } });
  const userAcme = await prisma.user.findUnique({ where: { email: "user@acme.test" } });
  const adminGlobex = await prisma.user.findUnique({ where: { email: "admin@globex.test" } });

  await prisma.note.createMany({
    data: [
      {
        title: "Welcome to Acme Notes",
        content: "This is a sample note for Acme tenant. You can create, edit, and delete notes here.",
        tenantId: acme.id,
        createdBy: adminAcme.id
      },
      {
        title: "Team Meeting Notes",
        content: "Meeting agenda:\n1. Review Q1 goals\n2. Discuss new features\n3. Plan next sprint",
        tenantId: acme.id,
        createdBy: userAcme.id
      },
      {
        title: "Globex Project Update",
        content: "Project status: On track\nNext milestone: End of month\nTeam size: 5 developers",
        tenantId: globex.id,
        createdBy: adminGlobex.id
      }
    ]
  });

  console.log("✅ Database seeded successfully!");
  console.log("📧 Test accounts created:");
  console.log("   admin@acme.test / password (Admin, Acme)");
  console.log("   user@acme.test / password (Member, Acme)");
  console.log("   admin@globex.test / password (Admin, Globex)");
  console.log("   user@globex.test / password (Member, Globex)");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
