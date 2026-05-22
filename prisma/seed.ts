import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";
import { defaultTemplate } from "../src/lib/templates/default-template";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("ChangeMe123!", 10);

  await prisma.template.upsert({
    where: { slug: defaultTemplate.slug },
    update: {
      name: defaultTemplate.name,
      clientName: defaultTemplate.clientName,
      targetAudience: defaultTemplate.targetAudience,
      mainKeyword: defaultTemplate.mainKeyword,
      targetH1: defaultTemplate.targetH1,
      instructionsMd: defaultTemplate.instructionsMd,
      validationConfig: defaultTemplate.validationConfig as never
    },
    create: {
      slug: defaultTemplate.slug,
      name: defaultTemplate.name,
      clientName: defaultTemplate.clientName,
      targetAudience: defaultTemplate.targetAudience,
      mainKeyword: defaultTemplate.mainKeyword,
      targetH1: defaultTemplate.targetH1,
      instructionsMd: defaultTemplate.instructionsMd,
      validationConfig: defaultTemplate.validationConfig as never
    }
  });

  const users = [
    { email: "admin@uxaudit.local", name: "Admin User", role: Role.ADMIN },
    { email: "writer@uxaudit.local", name: "Writer User", role: Role.WRITER },
    { email: "reviewer@uxaudit.local", name: "Reviewer User", role: Role.REVIEWER }
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        role: user.role,
        passwordHash
      },
      create: {
        email: user.email,
        name: user.name,
        role: user.role,
        passwordHash
      }
    });
  }

  await prisma.platformSetting.upsert({
    where: { key: "zerogpt" },
    update: {
      valueJson: {
        warningThreshold: 55,
        enabled: true
      }
    },
    create: {
      key: "zerogpt",
      valueJson: {
        warningThreshold: 55,
        enabled: true
      }
    }
  });

  const existing = await prisma.providerApiKey.findUnique({
    where: { provider: "ZEROGPT" }
  });

  if (!existing) {
    await prisma.providerApiKey.create({
      data: {
        provider: "ZEROGPT",
        encryptedKey: "",
        last4: ""
      }
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
