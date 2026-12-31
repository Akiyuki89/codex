> [!definicao]
>
> O **API Shield** é um conjunto de proteções para **APIs**, as portas que programas usam para conversar com o seu sistema. Em dezembro de 2026 ele é um **adicional pago do Enterprise**. Vale conhecer as ideias, porque quase todas podem ser feitas por você no código.

> [!analogia] As portas do hospital antigo
>
> Um prédio de cinquenta anos tem portas que ninguém lembra: a do antigo laboratório, a da obra de 1998. Antes de comprar fechaduras, a direção **percorre o prédio com uma planta** e anota cada porta. Só depois decide quem passa em qual.

```animacao
portas-do-hospital-cloudflare
```

## Por que API é diferente de página

| | Página | API |
| --- | --- | --- |
| Quem chama | Um navegador | Aplicativo, parceiro, outro servidor |
| Desafio na tela funciona? | Sim | Não |
| O ataque parece | Pedido estranho | Pedido **bem formado**, só que com o dado de outra pessoa |

O maior risco costuma ser alguém trocar `/pedidos/501` por `/pedidos/502` e ver a compra alheia. Nenhum filtro genérico percebe isso com certeza. O artigo [OWASP para APIs](/conceitos/owasp-para-apis) lista os erros mais comuns.

## O que vem no pacote

| Recurso | Pergunta que responde |
| --- | --- |
| **API Discovery** | Que rotas existem, inclusive as esquecidas? |
| **Schema validation** | O pedido tem o formato combinado? |
| **JWT validation** | O crachá digital é verdadeiro e está no prazo? |
| **mTLS** | O aparelho tem o nosso certificado? |
| **Volumetric abuse** | Este cliente está pedindo demais para esta rota? |
| **Sequence mitigation** | Ele seguiu a ordem normal das telas? |
| **BOLA detection** | Alguém está passeando por números de outros? |

## O que você tem sem o Enterprise

```ramos
O que faço no meu plano?
Cada ideia tem uma versão ao seu alcance
Inventário de rotas -> gere a lista a partir do código e dos logs
Formato do pedido -> valide no servidor ou num Worker
JWT -> confira no servidor ou num Worker
mTLS -> disponível em todos os planos, com a autoridade da Cloudflare
Ritmo -> uma regra de limite na rota mais cara
```

## Um inventário feito em casa

A lista de rotas **vistas nos logs** comparada com a lista **documentada** revela as portas esquecidas. Os números viram `{id}` para agrupar:

```js inventario.mjs
const documentadas = new Set(["GET /api/pedidos/{id}", "POST /api/pedidos", "GET /api/produtos"]);
const logs = [
  "GET /api/pedidos/501", "GET /api/pedidos/502", "POST /api/pedidos",
  "GET /api/produtos", "GET /api/v0/clientes/77", "GET /api/v0/clientes/78", "GET /api/teste",
];
const vistas = {};
for (const linha of logs) {
  const rota = linha.replace(/\/\d+(?=\/|$)/g, "/{id}");
  vistas[rota] = (vistas[rota] ?? 0) + 1;
}
for (const [rota, n] of Object.entries(vistas)) {
  console.log(String(n).padStart(2), rota.padEnd(28), documentadas.has(rota) ? "ok" : "ESQUECIDA");
}
```

O resultado:

```text saída
 2 GET /api/pedidos/{id}        ok
 1 POST /api/pedidos            ok
 1 GET /api/produtos            ok
 2 GET /api/v0/clientes/{id}    ESQUECIDA
 1 GET /api/teste               ESQUECIDA
```

`/api/v0/clientes` é uma versão antiga que ninguém desligou. É por portas assim que muitos vazamentos acontecem.

## Conferindo o crachá na borda

Um **JWT** é um texto assinado que diz quem é o cliente. O API Shield recusa o que tem assinatura errada ou prazo vencido **antes** de chegar a você. A lógica, reduzida:

```js cracha.mjs
import { createHmac, timingSafeEqual } from "node:crypto";
const chave = "segredo-de-exemplo";
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const assina = (t) => createHmac("sha256", chave).update(t).digest("base64url");
const cria = (dados) => { const t = `${b64({ alg: "HS256" })}.${b64(dados)}`; return `${t}.${assina(t)}`; };

function confere(jwt, agora) {
  const [cab, dados, assinatura] = jwt.split(".");
  const certa = assina(`${cab}.${dados}`);
  if (certa.length !== assinatura.length || !timingSafeEqual(Buffer.from(certa), Buffer.from(assinatura))) return "401 assinatura errada";
  if (JSON.parse(Buffer.from(dados, "base64url")).exp < agora) return "401 vencido";
  return "segue para a API";
}
const bom = cria({ sub: "ana", exp: 2000 });
const [c, , s] = bom.split(".");
console.log("válido:    ", confere(bom, 1000));
console.log("vencido:   ", confere(bom, 3000));
console.log("adulterado:", confere(`${c}.${b64({ sub: "beto", exp: 2000 })}.${s}`, 1000));
```

O resultado:

```text saída
válido:     segue para a API
vencido:    401 vencido
adulterado: 401 assinatura errada
```

Em produção, use uma biblioteca pronta em vez deste modelo.

> [!nao] A borda não conhece o dono do pedido
>
> Mesmo com tudo ligado, só o **seu código** sabe que o pedido 502 é da Beatriz. Em cada consulta, filtre pelo cliente que está logado.

> [!atencao] Proteção sem lista não protege
>
> Se uma rota não está no inventário, nenhuma regra fala dela. Comece bloqueando o que é desconhecido: "se está em `/api/` e não é uma destas rotas, recuse".
