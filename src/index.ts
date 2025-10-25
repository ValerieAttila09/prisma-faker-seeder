import { PrismaClient } from '@prisma/client';
import { withAccelerate } from '@prisma/extension-accelerate';

const prisma = new PrismaClient().$extends(withAccelerate());

async function main() {
  const users = await prisma.user.findMany();
  console.log('USERS : ', users.length)
  console.table(users);
  
  const posts = await prisma.post.findMany();
  console.log('\nPOSTS : ', posts.length)
  console.log(posts);
  
  const comments = await prisma.comment.findMany();
  console.log('\nCOMMENTS : ', comments.length)
  console.table(comments);

  

  // See more examples of how to use Prisma ORM: https://www.prisma.io/docs/getting-started/quickstart
}

main()
  .catch((e) => {
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });