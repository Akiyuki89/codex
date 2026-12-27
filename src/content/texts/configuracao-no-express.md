> [!definicao]
>
> **Configuração** é tudo que **muda de um ambiente para outro** sem mudar o código: a porta, o endereço do banco, os segredos. Ela chega pelas **variáveis de ambiente**, textos que o sistema entrega ao programa, lidos em `process.env`.

> [!analogia] O carro alugado
>
> O carro é o mesmo para todos. O que muda é o **ajuste**: banco, espelho, rádio. Você confere **antes de sair da vaga**, e não na estrada. E a chave não fica colada no para-brisa. O código é o carro, a configuração é o ajuste, e o segredo é a chave.

```animacao
carro-alugado-express
```

## O arquivo .env

Na sua máquina, os valores ficam num arquivo:

```properties .env
PORT=3000
DATABASE_URL=postgres://app:senha-local@localhost:5432/biblioteca
SESSAO_SEGREDO=troque-por-um-valor-sorteado-de-verdade
```

O Node lê esse arquivo sozinho. O pacote `dotenv` ficou desnecessário:

```bash
node --env-file=.env servidor.ts
```

No servidor de verdade não há arquivo: a hospedagem tem uma tela para cadastrar as variáveis. O código não percebe a diferença. Com `--env-file-if-exists`, o mesmo comando serve nos dois lugares.

## Conferir ao ligar

Tudo em `process.env` é **texto ou `undefined`**. Leia uma vez, em um arquivo, e **pare o programa** se algo estiver errado:

```ts config.ts
import { z } from 'zod'

const Ambiente = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  SESSAO_SEGREDO: z.string().min(32, 'Use ao menos 32 caracteres'),
})

const lido = Ambiente.safeParse(process.env)

if (!lido.success) {
  console.error('Configuração inválida:')
  console.error(z.prettifyError(lido.error))
  process.exit(1)
}

export const config = Object.freeze(lido.data)
```

```ts servidor.ts
import express from 'express'
import { config } from './config.ts'

const app = express()

app.get('/', (req, res) => {
  res.json({ ambiente: config.NODE_ENV })
})

app.listen(config.PORT, () => {
  console.log(`Porta ${config.PORT}, ambiente ${config.NODE_ENV}`)
})
```

Com o segredo curto e sem o endereço do banco:

```bash
SESSAO_SEGREDO=curto node servidor.ts
```

```text Resposta
Configuração inválida:
✖ Invalid input: expected string, received undefined
  → at DATABASE_URL
✖ Use ao menos 32 caracteres
  → at SESSAO_SEGREDO
```

O programa nem abriu a porta. Compare com a alternativa: ligar normalmente e falhar **no primeiro login**, com um cliente do outro lado.

```text Com o .env certo
Porta 3000, ambiente development
```

## Segredos

- **`.env` no `.gitignore`.** Deixe no projeto um `.env.exemplo`, com os nomes e sem os valores.
- **Um segredo por ambiente.** O da sua máquina não abre nada em produção.
- **Sorteie, não invente:**

```bash
node -e "console.log(crypto.randomBytes(32).toString('base64url'))"
```

> [!nao] Segredo com valor padrão
>
> `process.env.SEGREDO ?? 'segredo123'`. Um dia a variável falta em produção, ninguém percebe, e qualquer pessoa que leu o código consegue assinar um login.

Se um segredo foi parar no Git, apagar o arquivo **não resolve**: ele continua no histórico. Troque o segredo.

## O NODE_ENV

Este nome o próprio Express lê. Com `production`, ele:

- **esconde** os detalhes no [erro padrão](/conceitos/erros-no-express);
- **guarda na memória** os [templates](/conceitos/templates-no-express) já lidos.

Outras bibliotecas também mudam. Só o valor exato `production` conta: `prod` e `staging` não valem.

> [!nao] if (NODE_ENV === 'production') pelo código
>
> Cada `if` desses é um caminho que só roda onde você não testa. Prefira uma variável com nome próprio, como `ENVIAR_EMAIL=sim`.

> [!atencao] Um lugar só lê o process.env
>
> Se `process.env` aparece em dez arquivos, ninguém sabe quais variáveis existem. Com o `config.ts`, a lista completa cabe em uma tela, e os tipos vêm junto.
