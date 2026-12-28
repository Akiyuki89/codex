> [!definicao]
>
> A **configuração** são os ajustes do sistema: porta, banco, idioma. As **variáveis de ambiente** são os ajustes que **mudam de um lugar para outro**, como a senha do banco no seu computador e no servidor. No desenvolvimento, elas ficam num arquivo chamado `.env`.

> [!analogia] O banco do carro
>
> O carro é o mesmo, mas cada motorista ajusta o banco e os espelhos antes de sair. Ninguém troca o motor por isso. O código é o carro. O `.env` são os ajustes de quem está dirigindo agora. E antes de dar a partida, o carro confere: cinto, porta, freio.

```animacao
banco-do-carro-adonisjs
```

## Três lugares, três papéis

| Lugar | Guarda | Vai para o Git? |
| --- | --- | --- |
| `.env` | Segredos e o que muda por ambiente | Não |
| `start/env.ts` | A lista de variáveis e o tipo de cada uma | Sim |
| `config/*.ts` | Os ajustes de cada parte do sistema | Sim |

O caminho é sempre o mesmo: `.env` → `start/env.ts` confere → `config/` usa → o seu código lê de `config/`.

## Criar uma variável

A pousada usa um serviço de previsão do tempo, que pede uma chave. O Ace cria a variável nos lugares certos:

```bash
node ace env:add PREVISAO_CHAVE troque-esta-chave --type=secret
node ace env:add PREVISAO_LIMITE 50 --type=number
```

```text Saída
DONE:    update .env file
DONE:    update start/env.ts file
[ success ] Environment variable added successfully
DONE:    update .env file
DONE:    update start/env.ts file
[ success ] Environment variable added successfully
```

Ele escreveu no `.env`, no `.env.example` e em `start/env.ts`:

```ts start/env.ts
PREVISAO_CHAVE: Env.schema.secret(),
PREVISAO_LIMITE: Env.schema.number()
```

Agora um arquivo de configuração junta as duas:

```ts config/previsao.ts
import env from '#start/env'

export const previsao = {
  endereco: 'https://tempo.example.com',
  chave: env.get('PREVISAO_CHAVE'),
  limitePorHora: env.get('PREVISAO_LIMITE', 100),
}
```

```ts rascunho.ts
import { previsao } from '#config/previsao'

console.log(previsao)
console.log(typeof previsao.limitePorHora)
console.log(previsao.chave.release().length, 'letras')
```

```text Saída
{
  endereco: 'https://tempo.example.com',
  chave: [redacted],
  limitePorHora: 50
}
number
17 letras
```

O número já veio convertido. E o segredo apareceu como `[redacted]`, “apagado”: se alguém imprimir a configuração sem querer, a chave não vaza. O `release()` abre o valor de verdade, só onde ele é usado.

## O que acontece se faltar

Escreva `PREVISAO_LIMITE=muitos` no `.env` e tente ligar:

```bash
node ace list:routes
```

```text Saída (começo)
ℹ EnvValidationException: Validation failed for one or more environment variables

◉ - "PREVISAO_LIMITE" env variable must be a number (Current value: "muitos")
```

A aplicação **não liga**. É incômodo por um minuto, e ótimo: o erro aparece na partida, e não às três da manhã, na primeira pessoa que usar a previsão.

## A chave mestra

O `APP_KEY` protege cookies, sessões e dados cifrados. O projeto novo já vem com uma. Em cada ambiente, gere outra:

```bash
node ace generate:key --show
```

O `--show` só imprime. Sem ele, o comando troca a do `.env`. Se a chave vazar, qualquer um forja a sessão de outra pessoa. Troque na hora, e todos terão de entrar de novo.

## Em produção

No servidor, em geral não há `.env`. A plataforma injeta as variáveis, e elas **ganham** do arquivo. O Adonis também lê `.env.local` e `.env.test`, por exemplo, conforme o `NODE_ENV`. Para um segredo guardado em arquivo, escreva `DB_PASSWORD=file:/run/secrets/db_password`.

> [!sim] Leia de config
>
> No resto do código, importe de `config/`. Assim, um só lugar conhece o `.env`.

> [!nao] process.env direto
>
> Vem sempre texto, sem conferência e sem tipo. `process.env.LIMITE > 9` funciona por sorte.

> [!atencao] Senha no Git é senha perdida
>
> Se um segredo entrou num commit, apagar o arquivo não resolve: ele continua no histórico. Troque o segredo. Deixe no `.env.example` só os nomes e valores de mentira.
