# Rota Lucro

Aplicação web para motoristas de aplicativo controlarem ganhos, despesas com combustível e lucro líquido de forma simples.

O sistema registra os resultados de cada dia e apresenta um resumo mensal com faturamento, quilômetros percorridos, gastos e lucro.

## Funcionalidades

- Cálculo automático do custo de combustível
- Cálculo do lucro líquido diário
- Registro, edição e exclusão de lançamentos, com opção de desfazer a exclusão
- Separação entre Uber e 99, inclusive no mesmo dia: um valor para cada app e um só total de km
- Comparação do faturamento, do lucro, do lucro por km e por hora de cada app
- Horas trabalhadas e lucro por hora
- Lucro do mês comparado com o mesmo período do mês anterior
- Histórico diário com filtro por mês
- Resumo mensal de faturamento e despesas
- Total de quilômetros e dias trabalhados (vários lançamentos na mesma data contam como um dia)
- Relatório com lucro por dia, médias diárias e valores por quilômetro
- Tema claro ou escuro, conforme o aparelho
- Autenticação e sincronização com Supabase
- Armazenamento local quando o Supabase não está configurado
- Interface responsiva para celular e computador

## Como o cálculo funciona

O custo do combustível é calculado com a seguinte fórmula:

```text
(quilômetros percorridos / média de km por litro) × preço da gasolina
```

O lucro líquido é calculado assim:

```text
valor bruto - custo do combustível
```

### Exemplo

Para uma jornada com `180 km`, média de `10 km/L`, gasolina a `R$ 5,89` e faturamento bruto de `R$ 350,00`:

```text
Custo do combustível: R$ 106,02
Lucro líquido:        R$ 243,98
```

## Tecnologias

- Next.js
- React
- TypeScript
- Tailwind CSS
- Supabase Database e Auth
- Vercel

## Executar o projeto

### Pré-requisitos

- Node.js 20.9 ou superior
- npm

Clone o repositório, acesse a pasta e instale as dependências:

```bash
npm install
npm run dev
```

A aplicação ficará disponível em [http://localhost:3000](http://localhost:3000).

### Verificações

```bash
npm test
npm run lint
npm run typecheck
```

### PowerShell no Windows

Se o PowerShell bloquear a execução do arquivo `npm.ps1`, utilize:

```powershell
npm.cmd install
npm.cmd run dev
```

Esse procedimento não altera a política de segurança do Windows.

## Configurar o Supabase

O projeto funciona sem Supabase utilizando o armazenamento local do navegador. Para habilitar login e sincronização em nuvem:

1. Crie um projeto no [Supabase](https://supabase.com).
2. Abra o **SQL Editor**.
3. Execute o arquivo [`supabase/schema.sql`](supabase/schema.sql). Ele pode ser executado de novo ao atualizar o app: cria só o que falta e mantém os lançamentos.
4. Verifique se o provedor de e-mail está habilitado em **Authentication > Providers**.
5. Crie um arquivo `.env.local` baseado no `.env.example`.

```env
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLICA
```

> O arquivo `.env.local` contém configurações particulares e não deve ser enviado ao GitHub.

Os registros salvos localmente antes do login são sincronizados com a conta após a autenticação.

## Publicar na Vercel

1. Envie o projeto para um repositório no GitHub.
2. Importe o repositório na [Vercel](https://vercel.com).
3. Adicione `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` nas variáveis de ambiente do projeto.
4. Faça o deploy.
5. No Supabase, configure a URL publicada em **Authentication > URL Configuration > Site URL**.

## Segurança dos dados

O banco utiliza Row Level Security (RLS). Cada usuário autenticado pode consultar e alterar somente os próprios lançamentos.

## Licença

Projeto desenvolvido para uso pessoal e estudos.
