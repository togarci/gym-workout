import { disconnectPrisma } from '~~/server/utils/prisma';

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('close', async () => {
    await disconnectPrisma();
  });
});
