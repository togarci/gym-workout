<script lang="ts" setup>
import { ref } from 'vue';
import type { PersonalNavKey } from '~/types/navigation';

export type { PersonalNavKey };

const { activeItem = 'students' } = defineProps<{
  userName?: string;
  activeItem?: PersonalNavKey;
}>();

const emits = defineEmits<{
  logout: [];
  select: [key: PersonalNavKey];
}>();

const isMobileMenuOpen = ref(false);

const navItems: { key: PersonalNavKey; label: string }[] = [
  { key: 'students', label: 'Meus Alunos' },
  { key: 'workouts', label: 'Treinos' },
  { key: 'exercises', label: 'Exercícios' },
];

function handleSelect(key: PersonalNavKey) {
  emits('select', key);
  isMobileMenuOpen.value = false;
}
</script>

<template>
  <div class="md:hidden flex w-full max-w-desktop justify-start items-center">
    <button
      type="button"
      aria-label="Abrir menu"
      data-testId="toggle-mobile-sidebar"
      class="cursor-pointer size-12 rounded-full glass-floating hover:border-primary/50 flex items-center justify-center transition-all duration-200 ease-[var(--ease-spring)] hover:scale-105 active:scale-95"
      @click="isMobileMenuOpen = !isMobileMenuOpen"
    >
      <MenuSVG className="size-5 fill-text-primary" />
    </button>
  </div>

  <div
    v-show="isMobileMenuOpen"
    data-testId="mobile-sidebar-overlay"
    class="fixed inset-0 bg-[var(--glass-backdrop-scrim)] backdrop-blur-md z-40 md:hidden transition-opacity"
    @click="isMobileMenuOpen = false"
  />

  <aside
    data-testId="personal-sidebar"
    class="fixed top-0 left-0 h-full flex items-center p-4 sm:p-5 z-50 transition-transform duration-300 ease-[var(--ease-spring)] md:translate-x-0"
    :class="{
      'translate-x-0': isMobileMenuOpen,
      '-translate-x-full': !isMobileMenuOpen,
    }"
  >
    <nav
      aria-label="Navegação do Personal"
      class="glass-dock rounded-[28px] p-2.5 flex flex-col items-center gap-3"
    >
      <Tooltip
        text="Fechar menu"
        class="md:hidden"
      >
        <button
          type="button"
          aria-label="Fechar menu"
          data-testId="close-mobile-sidebar"
          class="p-3 rounded-2xl glass-pill hover:border-primary/50 flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 active:scale-95"
          @click="isMobileMenuOpen = false"
        >
          <CloseSVG className="size-5 fill-text-primary" />
        </button>
      </Tooltip>

      <ThemeToggle
        :isFixed="false"
        tooltipPosition="right"
        variant="dock"
      />

      <div class="w-7 h-px bg-border/80 my-0.5" />

      <Tooltip
        v-for="item in navItems"
        :key="item.key"
        :text="item.label"
      >
        <button
          type="button"
          :aria-label="item.label"
          :data-testId="`nav-item-${item.key}`"
          class="p-3 rounded-2xl flex items-center justify-center cursor-pointer transition-all duration-200 ease-[var(--ease-spring)] hover:scale-110 active:scale-95"
          :class="{
            'bg-primary text-background glass-primary-sheen': activeItem === item.key,
            'glass-pill text-text-primary hover:bg-[var(--glass-bg-card-hover)] hover:border-primary/50':
              activeItem !== item.key,
          }"
          @click="handleSelect(item.key)"
        >
          <UsersSVG
            v-if="item.key === 'students'"
            :className="activeItem === item.key ? 'size-5 fill-background' : 'size-5 fill-text-primary'"
          />
          <FitSVG
            v-else-if="item.key === 'workouts'"
            :className="activeItem === item.key ? 'size-5 fill-background' : 'size-5 fill-text-primary'"
          />
          <ExerciseSVG
            v-else
            :className="activeItem === item.key ? 'size-5 fill-background' : 'size-5 fill-text-primary'"
          />
        </button>
      </Tooltip>

      <div class="w-7 h-px bg-border/80 my-0.5" />

      <Tooltip text="Sair">
        <button
          type="button"
          aria-label="Sair"
          data-testId="sidebar-logout-button"
          class="p-3 rounded-2xl glass-pill hover:border-error/60 hover:bg-error/15 flex items-center justify-center cursor-pointer transition-all duration-200 ease-[var(--ease-spring)] hover:scale-110 active:scale-95"
          @click="emits('logout')"
        >
          <LogoutSVG className="size-5 fill-text-primary" />
        </button>
      </Tooltip>
    </nav>
  </aside>
</template>
