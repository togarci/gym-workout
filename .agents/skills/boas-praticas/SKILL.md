---
name: boas-praticas
description: >-
  Boas práticas e padrões arquiteturais de componentes Vue/Nuxt do projeto gym-workout.
  Use esta skill sempre que criar, editar ou refatorar componentes, formulários, modais ou páginas
  no diretório app/ (validações em schema.ts, componentes próprios para seções, empty states, skeletons e SVGs).
---

# Boas Práticas de Componentes e Formulários

Siga rigorosamente estas regras ao criar, alterar ou refatorar componentes, modais e páginas em `app/`.

## 1. Validações sempre em `schema.ts`

- Toda lógica de validação de formulário deve ficar isolada no arquivo `schema.ts` da pasta do componente (nunca inline no `.vue`).
- O arquivo `schema.ts` deve concentrar:
  - O schema de validação (ex.: Yup).
  - Os tipos do formulário e dos erros (`*FormValues`, `*FormErrors`).
  - As funções puras de validação e verificação de erro (ex.: `validate*Form(form)` e `has*FormErrors(errors)`), incluindo o tratamento de `ValidationError` e mapeamento de paths.
- O componente `.vue` deve apenas importar e invocar essas funções (por exemplo, dentro de `computed`), mantendo o `<script setup>` focado em estado de UI e interações.
- **Referência no projeto:** `app/components/personal/WorkoutForm/schema.ts`.

## 2. Empty States em componente próprio

- Não escreva blocos inline de estado vazio (mensagens de lista vazia, busca sem resultados, etc.) diretamente nos templates de páginas, listas ou modais.
- Priorize reutilizar o componente compartilhado `<EmptyState />` (`app/components/share/EmptyState/index.vue`).
- Quando o estado vazio exigir layout ou comportamento específico do domínio, crie um componente próprio (ex.: `<Nome>EmptyState.vue`) na pasta do componente ou em `app/components/share/`.

## 3. Skeletons em componente próprio

- Não coloque markup de loading/placeholder (`animate-pulse`) inline dentro de páginas, modais ou cards.
- Extraia sempre o carregamento para um componente dedicado seguindo a convenção `<NomeDoComponente>Skeleton.vue` na mesma pasta do componente (ou reutilize um skeleton compartilhado quando aplicável).
- **Referências no projeto:**
  - `app/components/share/EntityCard/EntityCardSkeleton.vue`
  - `app/components/workout/ItemWorkout/ItemWorkoutSkeleton.vue`

## 4. Todo SVG deve ser componentizado

- Nunca coloque tags `<svg>` inline diretamente em templates de páginas, modais ou componentes de UI.
- Todo ícone ou ilustração em SVG deve ser extraído para um componente dedicado em `app/components/share/SVG/` (ex.: `ChevronDownSVG.vue`, `TrashSVG.vue`, `FitSVG.vue`), aceitando `className?: string` para estilização.
- Antes de criar um novo componente SVG, verifique se o ícone já existe em `app/components/share/SVG/` para reutilizá-lo.
- Quando precisar aplicar rotação (`rotate-*`) em um componente SVG, encapsule o componente em uma `<div>` e aplique a rotação e a transição (`transition-transform`) nessa `<div>`, em vez de passá-las diretamente no `className` do SVG.
- **Referências no projeto:**
  - `app/components/share/SVG/ChevronDownSVG.vue`
  - `app/components/share/SVG/TrashSVG.vue`

## 5. Componentize seções de páginas e formulários

- Evite manter blocos extensos de `<section>` inline diretamente em páginas (`app/pages/`) ou componentes grandes.
- Extraia cada seção visual ou funcional (cabeçalhos, blocos de detalhes, listagens, painéis de ações) para um componente dedicado na pasta do domínio (ex.: `WorkoutPageHeader.vue`, `StudentWorkoutsSection.vue`) ou reutilize os componentes compartilhados (`<PageHeader />`, `<ListSection />`).
- Mantenha as páginas focadas em orquestração (roteamento, carregamento de dados, controle de estado e composição dos componentes de seção).
- **Referências no projeto:**
  - `app/components/personal/WorkoutForm/WorkoutPageHeader.vue`
  - `app/components/share/PageHeader/index.vue`
  - `app/components/share/ListSection/index.vue`

## Checklist de Verificação

Antes de finalizar alterações em componentes ou páginas:

1. Confirmar que não há lógica de parsing/validação de formulário (ex.: `ValidationError`, `validateSync`) dentro de arquivos `.vue`.
2. Confirmar que nenhum template contém blocos inline de estado vazio sem uso de `<EmptyState />` ou componente dedicado.
3. Confirmar que nenhum template contém blocos inline de `animate-pulse` fora de arquivos `*Skeleton.vue`.
4. Confirmar que nenhum template contém tags `<svg>` inline fora de `app/components/share/SVG/`.
5. Confirmar que seções extensas (`<section>`) em páginas foram extraídas para componentes dedicados ou reutilizam componentes compartilhados.
6. Executar os testes unitários dos arquivos impactados com `yarn test --run`.
