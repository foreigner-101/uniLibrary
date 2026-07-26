const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('Admin@12345', 12);
  const studentPassword = await bcrypt.hash('Student@12345', 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@unilibrary.dev' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'superadmin@unilibrary.dev',
      passwordHash: adminPassword,
      role: 'SUPER_ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'student@unilibrary.dev' },
    update: {},
    create: {
      name: 'Test Student',
      email: 'student@unilibrary.dev',
      passwordHash: studentPassword,
      role: 'STUDENT',
    },
  });

  const university = await prisma.university.upsert({
    where: { slug: 'university-of-example' },
    update: {},
    create: { name: 'University of Example', slug: 'university-of-example', country: 'Ghana' },
  });

  const faculty = await prisma.faculty.upsert({
    where: { universityId_slug: { universityId: university.id, slug: 'engineering' } },
    update: {},
    create: { name: 'Faculty of Engineering', slug: 'engineering', universityId: university.id },
  });

  const programme = await prisma.programme.upsert({
    where: { facultyId_slug: { facultyId: faculty.id, slug: 'computer-engineering' } },
    update: {},
    create: { name: 'Computer Engineering', slug: 'computer-engineering', facultyId: faculty.id },
  });

  const level = await prisma.level.upsert({
    where: { programmeId_name: { programmeId: programme.id, name: '300' } },
    update: {},
    create: { name: '300', programmeId: programme.id },
  });

  const semester = await prisma.semester.upsert({
    where: { levelId_name: { levelId: level.id, name: 'First Semester' } },
    update: {},
    create: { name: 'First Semester', levelId: level.id },
  });

  const course = await prisma.course.upsert({
    where: { semesterId_code: { semesterId: semester.id, code: 'CENG301' } },
    update: {},
    create: { code: 'CENG301', name: 'Data Structures & Algorithms', semesterId: semester.id },
  });

  await prisma.resource.create({
    data: {
      title: 'Introduction to Algorithms',
      author: 'Cormen, Leiserson, Rivest, Stein',
      type: 'book',
      externalLink: 'https://example.com/resources/clrs',
      courseId: course.id,
      addedById: superAdmin.id,
    },
  });

  // eslint-disable-next-line no-console
  console.log('Seed complete.');
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
