---
name: gym-workout-api
description: Documentação operacional das rotas reais da API do Gym Workout (autenticação por cookie HttpOnly, cadastro de personal, gestão de treinos e exercícios).
---

# Gym Workout API

## Visão Geral

O Gym Workout expõe uma API REST em `/api/*` com documentação OpenAPI disponível em `/_openapi.json` e catálogo RFC 9727 em `/.well-known/api-catalog`.

## Endpoints Públicos

- `GET /api/health` — Verifica o status operacional da API.
- `POST /api/user/register` — Cadastra uma nova conta de personal trainer (`userName`, `email`, `password`, `name?`).
- `POST /api/auth/login` — Autentica um usuário (`userName`, `password`, `personal?`) e define os cookies `HttpOnly` `accessToken` e `refreshToken`.
- `GET /api/auth/revalidate` — Renova os cookies de sessão usando o cookie `refreshToken`.
- `POST /api/auth/logout` — Encerra a sessão removendo os cookies.

## Endpoints Autenticados (Cookie `accessToken`)

- `GET /api/workout/get` — Lista os treinos do personal ou os treinos atribuídos ao aluno.
- `GET /api/workout/:id` — Detalhes de um treino autorizado.
- `POST /api/workout/register` — Cria um treino (apenas `personal`).
- `PUT /api/workout/:id` — Atualiza um treino preservando cargas registradas (apenas `personal`).
- `DELETE /api/workout/:id` — Remove um treino (apenas `personal`).
- `GET /api/exercise/get` — Lista o catálogo de exercícios (filtro opcional `?name=`).
- `POST /api/exercise/register` — Cadastra exercício (apenas `personal`).
- `PUT /api/exercise/update` — Atualiza exercício (apenas `personal`).
- `PUT /api/workout-exercise/weight` — Atualiza a carga (`weight`) de um exercício em um treino.
- `GET /api/personal/team` — Lista os alunos vinculados ao personal (apenas `personal`).
- `POST /api/user/new` — Cadastra aluno vinculado ao personal (apenas `personal`).
- `POST /api/workout-user/set` — Vincula treinos a um aluno (apenas `personal`).
- `DELETE /api/workout-user/:id` — Desvincula treino de um aluno (apenas `personal`).
