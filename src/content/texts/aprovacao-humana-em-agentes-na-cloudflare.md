> [!definicao]
>
> **Aprovação humana** (*human in the loop*) é uma parada obrigatória: antes de uma ação importante, o agente **prepara** o que vai fazer e espera um "sim" de uma pessoa. O modelo pode errar ou ser enganado. O botão garante que o erro não vire dinheiro devolvido ou e-mail enviado.

> [!analogia] O estagiário e o talão de cheques
>
> O estagiário pesquisa, faz a conta e **preenche o cheque**. Quem assina é a chefe. Ela lê o valor e o nome antes. O estagiário não tem caneta para assinar, por melhor que seja. E um cheque preenchido na gaveta há um mês é rasgado, e não assinado.

```animacao
talao-de-cheques-cloudflare
```

## Classifique as ferramentas

| Tipo | Exemplo | Regra |
| --- | --- | --- |
| Lê | Ver um pedido | Livre, dentro do que a pessoa pode ver |
| Muda e dá para desfazer | Pôr uma etiqueta | Livre, com registro |
| Muda e **não** dá para desfazer | Reembolso, e-mail, apagar | Aprovação |
| Nunca | Mudar permissão, ler senhas | Não vire ferramenta |

A classificação fica **no código**. Não a deixe na instrução do modelo: instrução é conselho, e código é parede.

## O pedido que espera

```js index.js
import { Agent, routeAgentRequest } from "agents";

const FERRAMENTAS = {
  ver_pedido: { aprovar: false, fazer: ({ numero }) => `pedido ${numero}: R$ 120, entregue` },
  reembolsar: {
    aprovar: true,
    valido: ({ numero, valor }) => Number.isInteger(numero) && valor > 0 && valor <= 500,
    mostrar: ({ numero, valor }) => `Devolver R$ ${valor} do pedido ${numero}`,
    fazer: ({ numero, valor }) => `R$ ${valor} devolvidos do pedido ${numero}`,
  },
};

export class Atendente extends Agent {
  onStart() {
    this.sql`CREATE TABLE IF NOT EXISTS pendentes (id TEXT PRIMARY KEY, nome TEXT, dados TEXT, vence INTEGER, decisao TEXT)`;
  }

  // chamada quando o modelo pede uma ferramenta
  async usar(nome, dados) {
    const f = Object.hasOwn(FERRAMENTAS, nome) ? FERRAMENTAS[nome] : null;
    if (!f || (f.valido && !f.valido(dados))) return { recusado: "ferramenta ou dados inválidos" };
    if (!f.aprovar) return { feito: f.fazer(dados) };
    const id = `p${this.sql`SELECT COUNT(*) AS n FROM pendentes`[0].n + 1}`;
    this.sql`INSERT INTO pendentes (id, nome, dados, vence) VALUES (${id}, ${nome}, ${JSON.stringify(dados)}, ${Date.now() + 2000})`;
    return { esperando: id, mostrar: f.mostrar(dados) };
  }

  // chamada pelo botão, com o nome de quem está logado
  async decidir(id, sim, por) {
    const [p] = this.sql`UPDATE pendentes SET decisao = ${`${sim ? "sim" : "não"}, por ${por}`}
      WHERE id = ${id} AND decisao IS NULL AND vence > ${Date.now()} RETURNING *`;
    if (!p) return { erro: "não existe, já foi decidido ou venceu" };
    return sim ? { feito: FERRAMENTAS[p.nome].fazer(JSON.parse(p.dados)) } : { cancelado: id };
  }

  async onRequest(request) {
    const c = await request.json();
    return Response.json(c.decidir ? await this.decidir(c.decidir, c.sim, "marta") : await this.usar(c.ferramenta, c.dados));
  }
}

export default {
  fetch: async (request, env) => (await routeAgentRequest(request, env)) ?? new Response("não achei\n", { status: 404 }),
};
```

```text sem modelo: os pedidos de ferramenta foram escritos à mão
{"feito":"pedido 87: R$ 120, entregue"}
{"esperando":"p1","mostrar":"Devolver R$ 120 do pedido 87"}
{"feito":"R$ 120 devolvidos do pedido 87"}
{"erro":"não existe, já foi decidido ou venceu"}
{"recusado":"ferramenta ou dados inválidos"}
{"esperando":"p2","mostrar":"Devolver R$ 50 do pedido 88"}
{"erro":"não existe, já foi decidido ou venceu"}
```

Leia as linhas na ordem. O segundo clique em "sim" não devolveu o dinheiro duas vezes. O valor absurdo nem virou pedido. E o que ficou esperando além do prazo (2 segundos aqui) morreu.

## O que a pessoa precisa ver

A tela mostra o texto de `mostrar`, montado **pelo seu código com os dados guardados**. Nunca mostre só o resumo escrito pelo modelo: ele pode dizer "R$ 12" e ter pedido R$ 120.

Dois botões do mesmo tamanho, "Devolver R$ 120" e "Não devolver". "OK" não conta como resposta.

## Esperas longas

Para esperar dias, use um [Workflow](/conceitos/esperar-evento-no-workflows). O Agents SDK traz isso pronto, com o nome de `waitForApproval`, em cima do `waitForEvent`.

```ramos
Precisa de aprovação?
Imagine a ação feita por engano mil vezes
Ninguém notaria -> não precisa
Dá trabalho, mas se conserta -> registre e avise
Custa dinheiro ou confiança -> aprovação
Não dá nem para imaginar -> não é ferramenta de agente
```

> [!nao] Aprovar tudo é o mesmo que não aprovar
>
> Se aparecem cem pedidos por dia, a pessoa clica em "sim" sem ler. Deixe passar o pequeno e seguro (reembolso até R$ 30, com teto diário) e guarde a atenção humana para o resto.

> [!atencao] Quem aprova não é quem pede
>
> O cliente que conversa com o agente não pode aprovar o próprio reembolso. A rota de decisão precisa de **outro login**, atrás do [Access](/conceitos/cloudflare-access), por exemplo. Guarde quem decidiu, quando e com quais dados.
