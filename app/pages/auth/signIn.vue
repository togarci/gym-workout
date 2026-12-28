<template>
  <main class="min-h-screen w-full px-5 gap-20 flex flex-col items-center justify-center">
    <div class="flex flex-col overflow-hidden rounded-4xl items-center gap-5">
      <NuxtImg
        class="size-60"
        src="/logo.png"
        width="240"
        height="240"
        format="webp"
        preload
        alt="Gym Workout"
      />
    </div>

    <FormSignIn />
  </main>
</template>
