> [!definicao]
>
> O **AI Gateway** fica **no meio do caminho** entre o seu programa e os modelos, sejam da Cloudflare ou de outras empresas. Tudo o que passa por ele pode ser **contado, registrado, guardado e limitado**. O recurso básico é grátis em todos os planos.

> [!analogia] O almoxarifado da empresa
>
> Antes, cada setor comprava caneta por conta própria, e ninguém sabia o total. Agora tudo sai pelo almoxarife. Ele anota quem pediu, **entrega o que já tem na prateleira** e avisa: "o seu setor já gastou a cota do mês". O fornecedor continua o mesmo.

```animacao
almoxarifado-cloudflare
```

## Ligar

Com o binding, é um terceiro argumento:

```js trecho
const r = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", { messages }, {
  gateway: { id: "default", cacheTtl: 3600, metadata: { cliente: "42", tela: "ajuda" } },
});
```

De fora da Cloudflare, troca-se o endereço da API. No painel, em dezembro de 2026, fica em **AI** → **AI Gateway**.

## O que ele mostra

| Pergunta | Onde |
| --- | --- |
| Quanto gastei hoje, e com qual modelo? | Painel de análises |
| Que pergunta gerou esta resposta estranha? | Registros |
| Quem está usando mais? | Pelo `metadata` que você mandou |
| Quantas falharam? | Análises, por código de erro |

O `metadata` é o que transforma "gastei US$ 80" em "o cliente 42 gastou US$ 60". Mande um **número interno**, e não o e-mail.

## O cache, por dentro

Ele guarda a resposta de um pedido **idêntico**. Uma letra diferente é outro pedido. Este modelo pequeno mostra a ideia:

```js gateway.mjs
import { createHash } from "node:crypto";
const guardadas = new Map(), registro = [];
let cota = 4;

async function modelo(corpo) { return `resposta para "${corpo.pergunta}"`; }          // o caro

async function gateway(corpo, { ttl = 0, cliente }) {
  const chave = createHash("sha256").update(JSON.stringify(corpo)).digest("hex");
  const tem = guardadas.get(chave);
  let estado = "MISS", resposta;
  if (tem && tem.ate > Date.now()) { estado = "HIT"; resposta = tem.resposta; }
  else if (cota-- <= 0) { estado = "429"; }
  else { resposta = await modelo(corpo); if (ttl) guardadas.set(chave, { resposta, ate: Date.now() + ttl * 1000 }); }
  registro.push({ cliente, estado });
  console.log(estado.padEnd(4), corpo.pergunta);
}
const f = { ttl: 3600 };
await gateway({ pergunta: "qual o horário?" }, { ...f, cliente: "a" });
await gateway({ pergunta: "qual o horário?" }, { ...f, cliente: "b" });
await gateway({ pergunta: "Qual o horário?" }, { ...f, cliente: "b" });
await gateway({ pergunta: "onde fica a loja?" }, { ...f, cliente: "b" });
await gateway({ pergunta: "tem caneca verde?" }, { ...f, cliente: "b" });
await gateway({ pergunta: "e amarela?" }, { ...f, cliente: "b" });
await gateway({ pergunta: "qual o horário?" }, { ...f, cliente: "a" });
console.log("uso do cliente b:", registro.filter((r) => r.cliente === "b").length, "pedidos");
```

```text uma imitação: cache exato e teto de quatro chamadas
MISS qual o horário?
HIT  qual o horário?
MISS Qual o horário?
MISS onde fica a loja?
MISS tem caneca verde?
429  e amarela?
HIT  qual o horário?
uso do cliente b: 5 pedidos
```

O `Q` maiúsculo foi suficiente para não aproveitar a cópia. Por isso o cache rende em **perguntas prontas**, com botões, e quase nada em conversa livre. O teto barrou "e amarela?", e a última, que estava guardada, passou mesmo assim.

No serviço de verdade, o cabeçalho `cf-aig-cache-status` diz `HIT` ou `MISS`. O cache vem **desligado**.

## Limites

| Tipo | Barra com | Serve para |
| --- | --- | --- |
| Por quantidade | 429 | Um programa em laço |
| Por dinheiro, nas *Policies* | 429 | Orçamento por equipe, cliente ou modelo |
| Por permissão, nas *Policies* | 403 | "O estágio não usa o modelo caro" |

As *Policies* substituíram os antigos *spend limits*. Um detalhe perigoso: ao publicar a **primeira** política, tudo o que não combina com nenhuma passa a ser **bloqueado**. Crie antes uma que libera o uso normal.

O limite por dinheiro soma depois que a resposta termina. Uma rajada pode passar um pouco do teto.

## Os registros guardam conversas

```ramos
O que eu guardo?
Pense no que as pessoas digitam ali
Perguntas sobre o horário da loja -> guarde, ajuda a melhorar
Dados de saúde, documentos, senhas -> não guarde o conteúdo, só os números
Não sei -> trate como o segundo caso
```

Há também um filtro de dados sensíveis (DLP) e uma conferência de conteúdo (*Guardrails*), assunto de [proteger uma aplicação de IA](/conceitos/proteger-aplicacao-de-ia-na-cloudflare).

## Preço

Em **dezembro de 2026**, painel, cache e limite são grátis. Os registros seguem a tabela do [Workers Logs](/conceitos/logs-de-workers) para quem criou o primeiro gateway a partir de 24 de setembro de 2026. São 10 gateways por conta no plano grátis e 20 no pago.

> [!nao] Cache de resposta não é cache de prompt
>
> Aqui, guarda-se a **resposta pronta**. O *prompt caching* é outra coisa: o modelo reaproveita o começo repetido da pergunta e cobra menos por ele. Os dois podem andar juntos.

> [!atencao] Um gateway por ambiente
>
> Separe `loja-teste` de `loja-producao`. Os gráficos ficam limpos, e um teste descontrolado não consome o orçamento de quem está comprando.
