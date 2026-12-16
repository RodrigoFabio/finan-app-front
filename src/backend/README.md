# Backend (integrado ao frontend)

Esta pasta é o backend do projeto, rodando dentro do próprio Next.js. As
telas chamam **server actions** (`*.actions.ts`), que identificam o usuário
pela sessão, validam a entrada e delegam aos services. O banco é PostgreSQL
via Prisma.

```
tela (client component)
  └─ <modulo>.actions.ts    'use server' — sessão + validação zod
       └─ <modulo>.service.ts     regra de negócio
            └─ <modulo>.repository.ts   Prisma
```

## Estrutura

```
src/backend/
  modules/
    auth/            cadastro, login, refresh e logout
    transactions/    acesso e regras comuns da tabela `transactions`
    despesas/        transações do tipo 1 (usa transactions)
    receitas/        transações do tipo 2 (usa transactions)
    parcelamentos/   plano + geração das parcelas (parcelamentos.schedule.ts)
    assinaturas/     definição de cobranças recorrentes
    relatorios/      resumo e listagem por período (usa transactions)
    dashboard/       agregados da visão geral
  shared/
    categories.ts    TransactionType e categorias de despesa/receita
    dates.ts         datas sem horário ('YYYY-MM-DD')
    errors.ts        erros de domínio
    schemas.ts       schemas zod reutilizados
    validation.ts    parseInput (zod -> ValidationError)
    types.ts         tipos comuns
    env.ts           variáveis de ambiente validadas      (só servidor)
    database.ts      client Prisma                         (só servidor)
    hash.ts          bcrypt                                (só servidor)
    token.ts         JWT                                   (só servidor)
    session.ts       usuário da requisição (cookie)        (só servidor)
  prisma/
    schema.prisma    modelo de dados — fonte de verdade das tabelas
```

## Convenções

- **`*.actions.ts`** — única porta de entrada para as telas. Toda action
  (exceto as de auth) começa com `requireUserId()`: o id do usuário vem do
  access token no cookie, nunca de um parâmetro do cliente. Sem sessão
  válida, a action limpa os cookies e redireciona para `/login`.
- **`*.service.ts`** — regra de negócio. Recebe `userId` como primeiro
  argumento em todos os métodos.
- **`*.repository.ts`** — acesso a dados e conversão das linhas do Prisma
  para os DTOs (`Decimal` vira `number`, datas viram string). Não filtra por
  usuário em `findById`/`update`/`delete`: quem garante o dono do registro é
  o `getById` do service, chamado antes de qualquer alteração.
- **`*.schema.ts`** — schemas zod dos DTOs, aplicados nas actions.
- **`*.types.ts`** — entidades e DTOs.
- **Imports a partir de client components:** apenas `*.actions.ts` e, com
  `import type`, `*.types.ts`. Os barrels `index.ts` dos módulos exportam
  código de servidor e são para uso dentro do backend.

## Regras de negócio

### Auth
- E-mail único; cadastro duplicado é recusado.
- Senha com bcrypt (custo 12), mínimo de 8 caracteres.
- Login com e-mail desconhecido ou senha errada devolve a mesma mensagem.
- Cadastro e login emitem access token (15 min) e refresh token (7 dias); o
  refresh token é gravado no banco.
- `refresh` faz rotação: o token usado é apagado e um novo par é emitido.
- `logout` apaga o refresh token informado.

### Transações (despesas e receitas)
- `type`: 1 = despesa, 2 = receita. A categoria precisa pertencer ao
  conjunto do tipo, na criação e na edição.
- Só o dono enxerga ou altera uma transação; a de outro usuário responde
  "não encontrado". Uma despesa também não é encontrada pelo módulo de
  receitas, e vice-versa.
- Listagem paginada (página 1, 20 itens, máximo 100), mais recentes primeiro,
  com filtros por período e categoria.

### Parcelamentos
- Sempre despesa; a categoria é validada contra as categorias de despesa.
- Criar gera todas as parcelas de uma vez, uma por mês a partir de
  `startDate`. Se o dia não existe no mês, usa o último dia dele.
- O valor é dividido em centavos e a sobra vai para a última parcela.
- Editar só é permitido com status ativo e regera todas as parcelas.
- Cancelar só é permitido com status ativo: apaga as parcelas com data
  futura (a de hoje fica) e marca como cancelado.
- Excluir mantém as parcelas já lançadas como despesas avulsas.
- O status `completed` existe mas nada o atribui ainda.

### Assinaturas
- `type` é a frequência (1 = mensal, 2 = anual, 3 = semanal), não
  despesa/receita. `billingDay` vai de 1 a 28.
- Guardam apenas a definição: nada gera transações a partir delas ainda.

### Relatórios
- O período (data inicial e final) é obrigatório.
- Resumo: receitas, despesas e saldo (receitas − despesas) do período.

### Dashboard
- Receitas, despesas e saldo do mês corrente (fuso de São Paulo).
- Parcelamentos: soma do valor total dos planos ativos.

## Banco de dados e ambiente

`DATABASE_URL`, `JWT_SECRET` e `JWT_REFRESH_SECRET` ficam no `.env.local`
(ver `.env.local.example`); o `prisma.config.ts` na raiz carrega esse arquivo
para o Prisma CLI.

```bash
npm run db:up        # sobe o Postgres local (docker-compose.yml)
npm run db:push      # cria/sincroniza as tabelas a partir do schema
npm run db:generate  # regenera o Prisma Client (roda também no postinstall)
```
