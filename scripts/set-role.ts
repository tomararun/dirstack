import { PrismaClient } from "@prisma/client";

// Grants or removes admin rights for an existing account.
//
//   npm run make-admin -- someone@example.com
//   npm run make-admin -- someone@example.com --remove
//
// Run against production by setting DATABASE_URL to the production database.
// The change applies to the person's next page load; they stay signed in.

const prisma = new PrismaClient();

async function main() {
  const args = process.argv.slice(2);
  const remove = args.includes("--remove");
  const email = args.find((arg) => !arg.startsWith("--"))?.trim().toLowerCase();

  if (!email) {
    console.error("Usage: npm run make-admin -- <email> [--remove]");
    process.exit(1);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`No account with the email ${email}. Sign up on the site first.`);
    process.exit(1);
  }

  if (remove && user.role === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: "ADMIN" } });
    if (admins <= 1) {
      console.error(`${email} is the only admin; make someone else an admin first.`);
      process.exit(1);
    }
  }

  const role = remove ? "USER" : "ADMIN";
  await prisma.user.update({ where: { id: user.id }, data: { role } });
  console.log(`${email} is now ${role === "ADMIN" ? "an admin" : "a regular user"}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
