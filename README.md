# Beauty Driver

Agenda online para uma prestadora de serviços de estética que atende em salões
parceiros. A fornecedora (papel **ADMIN**) define os serviços oferecidos e os
dias/horários em que atende; cada **salão** cadastrado só pode agendar
clientes dentro desses horários, sem conflitos.

## Funcionalidades

- **Admin (fornecedora)**
  - Cadastro de serviços (nome, duração, preço)
  - Agenda semanal recorrente (dias e horários de atendimento) + exceções
    pontuais (bloquear um dia/horário ou abrir horário extra)
  - Cadastro direto de salões parceiros, com comissão (%) por salão
  - Visão geral de todos os agendamentos, com filtros e cancelamento
  - Relatórios de comissão por salão/período, com registro de pagamentos

- **Salão**
  - Login próprio (criado pela fornecedora)
  - Novo agendamento: escolhe serviço + data e vê os horários realmente
    disponíveis (já descontando o que outros salões reservaram)
  - Lista dos próprios agendamentos, com cancelamento
  - Relatório de comissão devida/paga

- Notificação por e-mail (opcional) em novo agendamento e cancelamento.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Server Actions)
- TypeScript + Tailwind CSS
- [`node:sqlite`](https://nodejs.org/api/sqlite.html) (SQLite nativo do
  Node.js — sem dependências binárias externas)
- [Auth.js / NextAuth v5](https://authjs.dev) (login por e-mail/senha)
- Nodemailer (notificações por e-mail, opcional)

## Rodando localmente

```bash
npm install
cp .env.example .env.local   # gere AUTH_SECRET com: openssl rand -base64 32
npm run seed                 # cria admin, salão de demonstração, serviços e agenda padrão
npm run dev
```

Acesse http://localhost:3000. Credenciais criadas pelo seed:

| Papel | E-mail                        | Senha      |
| ----- | ----------------------------- | ---------- |
| Admin | admin@beautydriver.com        | admin123   |
| Salão | salao.demo@beautydriver.com   | salao123   |

O banco SQLite é criado em `data/app.db` (ignorado pelo git).

## Variáveis de ambiente

Veja `.env.example`. `AUTH_SECRET` é obrigatório. As variáveis `SMTP_*` são
opcionais — sem elas, as notificações de agendamento são apenas registradas
no console do servidor em vez de enviadas por e-mail.

## Estrutura

```
src/
  app/
    admin/        páginas do painel da fornecedora
    salon/        páginas do painel do salão
    login/        tela de login
    api/auth/     rota do NextAuth
  lib/
    repositories/ acesso a dados (SQLite) por entidade
    actions/      Server Actions (mutações, com validação e checagem de papel)
    schema.sql    schema do banco
    time.ts       aritmética de horários e cálculo de disponibilidade
  auth.ts / auth.config.ts   configuração do NextAuth (dividida para manter
    o middleware compatível com edge runtime)
  middleware.ts   protege as rotas /admin e /salon por papel
scripts/seed.ts   dados de demonstração
```
