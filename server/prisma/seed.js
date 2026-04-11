const bcrypt = require("bcryptjs");
const prisma = require("../prisma");

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@botflow.local";
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const password = process.env.SEED_ADMIN_PASSWORD || "Password123!";
    await prisma.user.create({
      data: {
        name: "Administrator",
        email: adminEmail,
        password: bcrypt.hashSync(password, 10),
        role: "ADMIN",
      },
    });
    console.log(`Created admin user: ${adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
