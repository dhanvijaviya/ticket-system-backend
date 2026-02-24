import bcrypt from "bcryptjs";
import { prisma } from "../src/config/db";
import {
  RoleName,
  TicketPriority,
  TicketStatus,
} from "../src/generated/prisma/client";

async function main() {
  await prisma.role.createMany({
    data: [
      { name: RoleName.MANAGER },
      { name: RoleName.SUPPORT },
      { name: RoleName.USER },
    ],
    skipDuplicates: true,
  });

  console.log("Roles seeded");

  const [managerRole, supportRole, userRole] = await Promise.all([
    prisma.role.findUnique({ where: { name: RoleName.MANAGER } }),
    prisma.role.findUnique({ where: { name: RoleName.SUPPORT } }),
    prisma.role.findUnique({ where: { name: RoleName.USER } }),
  ]);

  if (!managerRole || !supportRole || !userRole) {
    throw new Error("Required roles not found");
  }

  const [managerPassword, supportPassword, userPassword] = await Promise.all([
    bcrypt.hash("Manager@123", 10),
    bcrypt.hash("Support@123", 10),
    bcrypt.hash("User@123", 10),
  ]);

  const manager = await prisma.user.upsert({
    where: { email: "manager@company.com" },
    update: {
      name: "System Manager",
      password: managerPassword,
      roleId: managerRole.id,
    },
    create: {
      name: "System Manager",
      email: "manager@company.com",
      password: managerPassword,
      roleId: managerRole.id,
    },
  });

  const support = await prisma.user.upsert({
    where: { email: "support1@company.com" },
    update: {
      name: "Support Agent",
      password: supportPassword,
      roleId: supportRole.id,
    },
    create: {
      name: "Support Agent",
      email: "support1@company.com",
      password: supportPassword,
      roleId: supportRole.id,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user1@company.com" },
    update: {
      name: "Regular User",
      password: userPassword,
      roleId: userRole.id,
    },
    create: {
      name: "Regular User",
      email: "user1@company.com",
      password: userPassword,
      roleId: userRole.id,
    },
  });

  const ensureTicket = async (input: {
    title: string;
    description: string;
    priority: TicketPriority;
    status: TicketStatus;
    createdBy: number;
    assignedTo?: number;
  }) => {
    const existing = await prisma.ticket.findFirst({
      where: {
        title: input.title,
        createdBy: input.createdBy,
      },
    });

    if (existing) {
      return prisma.ticket.update({
        where: { id: existing.id },
        data: {
          description: input.description,
          priority: input.priority,
          status: input.status,
          assignedTo: input.assignedTo ?? null,
        },
      });
    }

    return prisma.ticket.create({ data: input });
  };

  const ticketOne = await ensureTicket({
    title: "Login page bug",
    description: "Unable to login from mobile app",
    priority: TicketPriority.HIGH,
    status: TicketStatus.IN_PROGRESS,
    createdBy: user.id,
    assignedTo: support.id,
  });

  const ticketTwo = await ensureTicket({
    title: "Feature request: export report",
    description: "Need CSV export for monthly reports",
    priority: TicketPriority.MEDIUM,
    status: TicketStatus.OPEN,
    createdBy: user.id,
  });

  const ticketThree = await ensureTicket({
    title: "UI alignment issue",
    description: "Sidebar overlaps content on small screens",
    priority: TicketPriority.LOW,
    status: TicketStatus.RESOLVED,
    createdBy: manager.id,
    assignedTo: support.id,
  });

  const ensureComment = async (
    ticketId: number,
    userId: number,
    comment: string,
  ) => {
    const existing = await prisma.ticketComment.findFirst({
      where: { ticketId, userId, comment },
    });

    if (existing) return existing;

    return prisma.ticketComment.create({
      data: { ticketId, userId, comment },
    });
  };

  await ensureComment(ticketOne.id, user.id, "Issue started after last update.");
  await ensureComment(
    ticketOne.id,
    support.id,
    "Investigating logs and reproducing.",
  );
  await ensureComment(ticketTwo.id, manager.id, "Noted, will review in next sprint.");
  await ensureComment(ticketThree.id, support.id, "Fix deployed and verified.");

  const ensureStatusLog = async (
    ticketId: number,
    oldStatus: TicketStatus,
    newStatus: TicketStatus,
    changedBy: number,
  ) => {
    const existing = await prisma.ticketStatusLog.findFirst({
      where: { ticketId, oldStatus, newStatus, changedBy },
    });

    if (existing) return existing;

    return prisma.ticketStatusLog.create({
      data: { ticketId, oldStatus, newStatus, changedBy },
    });
  };

  await ensureStatusLog(
    ticketOne.id,
    TicketStatus.OPEN,
    TicketStatus.IN_PROGRESS,
    support.id,
  );
  await ensureStatusLog(
    ticketThree.id,
    TicketStatus.OPEN,
    TicketStatus.IN_PROGRESS,
    support.id,
  );
  await ensureStatusLog(
    ticketThree.id,
    TicketStatus.IN_PROGRESS,
    TicketStatus.RESOLVED,
    manager.id,
  );

  console.log("Users seeded");
  console.log("Tickets seeded");
  console.log("Comments seeded");
  console.log("Status logs seeded");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
