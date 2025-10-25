import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  const numberOfUsers = 10;
  const numberOfPostsPerUser = 3;
  const numberOfCommentsPerPost = 2;

  console.log('🌱 Starting database seeding...');
  console.log(`📊 Plan: ${numberOfUsers} users, ~${numberOfUsers * numberOfPostsPerUser} posts, ~${numberOfUsers * numberOfPostsPerUser * numberOfCommentsPerPost} comments\n`);

  console.log('🗑️  Clearing existing data...');
  await prisma.comment.deleteMany({});
  await prisma.post.deleteMany({});
  await prisma.user.deleteMany({});
  console.log('✅ Database cleared\n');

  console.log(`👥 Creating ${numberOfUsers} users...`);
  const users = [];
  for (let i = 0; i < numberOfUsers; i++) {
    const user = await prisma.user.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
      },
    });
    users.push(user);
    console.log(`  ✅ User ${i + 1}: ${user.name} (${user.email})`);
  }
  console.log(`\n🎉 Created ${users.length} users!\n`);

  console.log(`📝 Creating posts...`);
  const posts = [];
  for (const user of users) {
    const userPostCount = faker.number.int({ min: 1, max: numberOfPostsPerUser });
    for (let i = 0; i < userPostCount; i++) {
      const post = await prisma.post.create({
        data: {
          title: faker.lorem.sentence(),
          content: faker.lorem.paragraphs(faker.number.int({ min: 1, max: 3 })),
          published: faker.datatype.boolean(),
          authorId: user.id,
        },
      });
      posts.push(post);
      console.log(`  ✅ Post: "${post.title.substring(0, 50)}..." by ${user.name}`);
    }
  }
  console.log(`\n🎉 Created ${posts.length} posts!\n`);

  console.log(`💬 Creating comments...`);
  const comments = [];
  for (const post of posts) {
    const commentCount = faker.number.int({ min: 0, max: numberOfCommentsPerPost });
    for (let i = 0; i < commentCount; i++) {
      const randomUser = users[faker.number.int({ min: 0, max: users.length - 1 })];
      const comment = await prisma.comment.create({
        data: {
          text: faker.lorem.sentence(),
          authorId: randomUser.id,
          postId: post.id,
        },
      });
      comments.push(comment);
      console.log(`  ✅ Comment by ${randomUser.name} on post "${post.title.substring(0, 30)}..."`);
    }
  }
  console.log(`\n🎉 Created ${comments.length} comments!\n`);

  console.log('\n' + '='.repeat(50));
  console.log('🎊 SEEDING COMPLETED SUCCESSFULLY!');
  console.log('='.repeat(50));
  console.log(`📊 Summary:`);
  console.log(`   👥 Users:    ${users.length}`);
  console.log(`   📝 Posts:    ${posts.length}`);
  console.log(`   💬 Comments: ${comments.length}`);
  console.log('='.repeat(50) + '\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
