<script lang="ts" setup>
useHead({
  title: 'Cadastro de Personal | Gym Workout',
  meta: [
    { name: 'description', content: 'Crie sua conta de personal trainer no Gym Workout.' },
  ],
});
</script>

<template>
  <main class="min-h-screen w-full px-3 sm:px-5 py-10 flex flex-col items-center justify-center">
    <ThemeToggle />

    <div
      class="glass-surface rounded-[32px] w-full max-w-desktop px-4 py-8 sm:px-10 sm:py-12 flex flex-col items-center gap-8"
    >
      <div class="flex flex-col items-center gap-4">
        <div
          class="p-2 rounded-[32px] glass-pill overflow-hidden shadow-[var(--glass-primary-glow)]"
        >
          <NuxtImg
            class="size-36 sm:size-40 rounded-[24px] object-cover"
            src="/logo.png"
            width="240"
            height="240"
            format="webp"
            preload
            alt="Gym Workout"
          />
        </div>
      </div>

      <FormSignUp />
    </div>
  </main>
</template>
