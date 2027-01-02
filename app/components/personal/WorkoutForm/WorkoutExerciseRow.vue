<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
import type { SelectOption } from '~/types/ui';
import type { EditableWorkoutExercise, ExerciseRowErrors } from '~/types/workout-form';

export type { EditableWorkoutExercise, ExerciseRowErrors };

const props = withDefaults(
  defineProps<{
    index: number;
    total: number;
    exerciseOptions: SelectOption[];
    errors?: ExerciseRowErrors;
    defaultExpanded?: boolean;
  }>(),
  {
    defaultExpanded: true,
  }
);

const emits = defineEmits<{
  (e: 'remove'): void;
  (e: 'moveUp'): void;
  (e: 'moveDown'): void;
}>();

const item = defineModel<EditableWorkoutExercise>({ required: true });

const isExpanded = ref(props.defaultExpanded);

const selectedExerciseName = computed(() => {
  const option = props.exerciseOptions.find((opt) => opt.value === item.value.exerciseId);
  return option?.label || item.value.fallbackName || 'Novo exercício';
});

const hasErrors = computed(() =>
  Boolean(props.errors && Object.values(props.errors).some(Boolean))
);

watch(hasErrors, (invalid) => {
  if (invalid) {
    isExpanded.value = true;
  }
});

function onExpandEnter(el: Element, done: () => void) {
  const element = el as HTMLElement;
  element.style.height = '0';
  element.style.opacity = '0';
  element.style.transform = 'translateY(-6px)';
  element.style.overflow = 'hidden';
  void element.offsetHeight;
  element.style.transition =
    'height 280ms var(--ease-spring), opacity 240ms var(--ease-spring), transform 280ms var(--ease-spring)';
  element.style.height = `${element.scrollHeight}px`;
  element.style.opacity = '1';
  element.style.transform = 'translateY(0)';

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    element.removeEventListener('transitionend', onTransitionEnd);
    done();
  };
  const onTransitionEnd = (event: TransitionEvent) => {
    if (event.target === element && event.propertyName === 'height') finish();
  };
  element.addEventListener('transitionend', onTransitionEnd);
  setTimeout(finish, 320);
}

function onExpandAfterEnter(el: Element) {
  const element = el as HTMLElement;
  element.style.height = '';
  element.style.opacity = '';
  element.style.transform = '';
  element.style.overflow = '';
  element.style.transition = '';
}

function onExpandLeave(el: Element, done: () => void) {
  const element = el as HTMLElement;
  element.style.height = `${element.scrollHeight}px`;
  element.style.overflow = 'hidden';
  void element.offsetHeight;
  element.style.transition =
    'height 220ms var(--ease-spring), opacity 180ms ease, transform 220ms var(--ease-spring)';
  element.style.height = '0';
  element.style.opacity = '0';
  element.style.transform = 'translateY(-4px)';

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    element.removeEventListener('transitionend', onTransitionEnd);
    done();
  };
  const onTransitionEnd = (event: TransitionEvent) => {
    if (event.target === element && event.propertyName === 'height') finish();
  };
  element.addEventListener('transitionend', onTransitionEnd);
  setTimeout(finish, 260);
}
</script>

<template>
  <div
    data-testId="workout-exercise-row"
    class="rounded-[20px] glass-card p-3.5 sm:p-4 flex flex-col gap-3"
  >
    <div class="flex items-center justify-between gap-2">
      <button
        type="button"
        data-testId="toggle-exercise-expand"
        :aria-expanded="isExpanded"
        class="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
        @click="isExpanded = !isExpanded"
      >
        <div
          class="size-7 shrink-0 rounded-full glass-pill flex items-center justify-center"
        >
          <span class="text-xs font-bold tabular-nums text-primary">
            {{ index + 1 }}
          </span>
        </div>

        <div
          class="shrink-0 flex items-center justify-center transition-transform duration-200 ease-[var(--ease-spring)]"
          :class="{ 'rotate-180': isExpanded }"
        >
          <ChevronDownSVG className="size-5 fill-text-secondary" />
        </div>

        <span
          data-testId="workout-exercise-title"
          class="text-sm sm:text-base font-medium text-text-primary truncate group-hover:text-primary transition-colors"
        >
          {{ selectedExerciseName }}
        </span>
      </button>

      <div class="flex items-center gap-1.5 shrink-0">
        <ReorderButtons
          :canMoveUp="index > 0"
          :canMoveDown="index < total - 1"
          upAriaLabel="Mover exercício para cima"
          downAriaLabel="Mover exercício para baixo"
          upTestId="move-exercise-up-button"
          downTestId="move-exercise-down-button"
          @move-up="emits('moveUp')"
          @move-down="emits('moveDown')"
        />
        <button
          type="button"
          aria-label="Remover exercício"
          data-testId="remove-exercise-button"
          class="size-8 rounded-full glass-pill hover:border-error/60 hover:bg-error/15 flex items-center justify-center transition-all duration-200 active:scale-90 cursor-pointer"
          @click="emits('remove')"
        >
          <TrashSVG className="size-4 fill-error" />
        </button>
      </div>
    </div>

    <Transition
      :css="false"
      @enter="onExpandEnter"
      @after-enter="onExpandAfterEnter"
      @leave="onExpandLeave"
    >
      <div
        v-if="isExpanded"
        data-testId="workout-exercise-content"
        class="flex flex-col gap-3 pt-1"
      >
        <Select
          v-model="item.exerciseId"
          :name="`workout-exercise-${index}`"
          label="Exercício"
          placeholder="Selecione um exercício"
          searchable
          search-placeholder="Buscar exercício ou grupo muscular..."
          :options="exerciseOptions"
          :error="errors?.exerciseId"
        />

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            v-model="item.sets"
            type="number"
            :name="`workout-exercise-sets-${index}`"
            label="Séries"
            placeholder="Ex: 3"
            :error="errors?.sets"
          />
          <Input
            v-model="item.reps"
            type="text"
            :name="`workout-exercise-reps-${index}`"
            label="Repetições"
            placeholder="Ex: 8-12"
            :error="errors?.reps"
          />
          <Input
            v-model="item.restTime"
            type="number"
            :name="`workout-exercise-rest-${index}`"
            label="Descanso (s)"
            placeholder="Ex: 60"
            :error="errors?.restTime"
          />
        </div>

        <Input
          v-model="item.observation"
          type="text"
          :name="`workout-exercise-obs-${index}`"
          label="Observação"
          placeholder="Ex: Drop-set na última série (opcional)"
        />
      </div>
    </Transition>
  </div>
</template>
