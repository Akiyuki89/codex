> [!definicao]
>
> O **Wrangler** é o programa de terminal que cuida dos Workers. Ele roda o projeto no seu computador, publica, mostra os registros e cria bancos e armazenamentos. Você digita `npx wrangler` e o nome da tarefa.

> [!analogia] O painel do elevador de carga
>
> Um elevador comum tem botões de andar. O de carga tem um painel: subir, descer, segurar a porta, chamar ajuda. Quem trabalha ali **aprende seis botões** e resolve o dia. Os outros existem para quando precisar.

```animacao
painel-do-elevador-cloudflare
```

## Instalar no projeto

```text no terminal
npm install --save-dev wrangler
npx wrangler --version
```

```text a versão usada nestes artigos
4.177.0
```

Instalado **no projeto**, todo mundo da equipe usa a mesma versão, anotada no `package.json`. Instalado no computador inteiro, cada pessoa tem uma, e o "aqui funciona" começa.

## Os comandos do dia a dia

| Comando | Faz | Precisa de conta |
| --- | --- | --- |
| `wrangler dev` | Roda no seu computador | Não |
| `wrangler deploy --dry-run` | Monta o pacote e **não envia** | Não |
| `wrangler types` | Gera os tipos do TypeScript | Não |
| `wrangler login` | Entra na sua conta pelo navegador | Sim |
| `wrangler deploy` | Publica | Sim |
| `wrangler tail` | Mostra os registros ao vivo | Sim |
| `wrangler secret put NOME` | Guarda um segredo | Sim |
| `wrangler rollback` | Volta para a versão anterior | Sim |

Cada produto tem a sua família: `wrangler kv`, `wrangler d1`, `wrangler r2`, `wrangler queues`. Ponha `--help` no fim de qualquer um para ver as opções.

## O ensaio que não publica

Este Worker usa um pacote de fora do projeto, e o Wrangler junta tudo num arquivo só:

```js index.js
import { Hono } from "hono";
const app = new Hono();
app.get("/", (c) => c.text(`Olá, ${c.env.LOJA}`));
export default app;
```

```json wrangler.jsonc
{
  "name": "loja",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "vars": { "LOJA": "Papelaria Central" }
}
```

```text montar sem enviar
Total Upload: 46.90 KiB / gzip: 11.90 KiB
Your Worker has access to the following bindings:
Binding                             Resource
env.LOJA ("Papelaria Central")      Environment Variable

--dry-run: exiting now.
```

Ele mostra o **tamanho** do pacote e a lista do que o Worker vai poder usar. Rode isso antes de publicar e também na conferência automática do seu repositório: um erro de configuração aparece aqui, sem afetar ninguém.

## Entrar na conta

`wrangler login` abre o navegador, você aprova, e a permissão fica guardada no computador. Em um robô de publicação não há navegador. Lá se usa um [token de API](/conceitos/tokens-de-api-da-cloudflare) na variável `CLOUDFLARE_API_TOKEN`, guardada nos segredos do robô.

## Wrangler ou `cf`?

Em 2026 surgiu o **Cloudflare CLI**, o comando `cf`. Pela documentação de dezembro de 2026:

| | Wrangler | `cf` |
| --- | --- | --- |
| Cuida de | Workers e o que se liga a eles | **Toda** a Cloudflare: DNS, regras, Workers |
| Configuração | `wrangler.jsonc` | `cloudflare.config.ts`, com tipos |
| Rodar | `wrangler dev` | `cf dev` |
| Publicar | `wrangler deploy` | `cf deploy` |
| Recomendado para | Projetos que já usam | Projetos **novos** |

```ramos
Qual eu uso?
Olhe a pasta do projeto
Já existe wrangler.jsonc ou wrangler.toml -> fique no Wrangler
Começando do zero, com um framework de site -> cf init
Quero mexer em DNS pelo terminal -> cf, sem tocar no projeto
Quero mudar um projeto antigo -> cf migrate, numa branch separada
```

Nesta trilha os exemplos usam o Wrangler, porque é o que você encontra na maioria dos projetos. As ideias são as mesmas nos dois.

> [!nao] Telemetria
>
> O Wrangler envia estatísticas anônimas de uso. Para desligar, rode `npx wrangler telemetry disable` ou defina `WRANGLER_SEND_METRICS=false`. Foi assim que rodamos aqui.

> [!atencao] Confira a conta antes do deploy
>
> Quem trabalha para vários clientes publica no lugar errado mais cedo ou mais tarde. `npx wrangler whoami` mostra a conta em uso. Coloque também o `account_id` no `wrangler.jsonc`: o número não é secreto e impede a troca.
