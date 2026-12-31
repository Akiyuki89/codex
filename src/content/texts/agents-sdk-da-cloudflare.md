> [!definicao]
>
> Um **agente** é um programa que usa um modelo de IA para decidir o próximo passo e **ferramentas** para agir: consultar um pedido, marcar um lembrete. O **Agents SDK** cuida do que há em volta do modelo: a **memória**, a conversa em tempo real, a agenda. Por baixo, cada agente é um [Durable Object](/conceitos/durable-objects).

> [!analogia] O gerente da conta
>
> No banco comum, cada dia você explica tudo a um atendente novo. Com gerente próprio, ele sabe o seu nome, lembra do empréstimo e **liga na data combinada**. Ele tem uma ficha sua na gaveta. E não atende o seu vizinho com a sua ficha aberta.

```animacao
gerente-da-conta-cloudflare
```

## Um agente que lembra

Este usa o pacote `agents` de verdade, no computador. No lugar do modelo há uma **imitação** que só reconhece três frases, para o resultado ser sempre igual:

```js index.js
import { Agent, routeAgentRequest } from "agents";

export class Gerente extends Agent {
  initialState = { nome: null, trocas: 0 };

  onStart() {
    this.sql`CREATE TABLE IF NOT EXISTS falas (id INTEGER PRIMARY KEY, quem TEXT, texto TEXT)`;
  }

  ferramentas = {
    guardar_nome: ({ nome }) => { this.setState({ ...this.state, nome }); return `ok, ${nome}`; },
    ver_pedido: ({ numero }) => `pedido ${numero}: saiu para entrega`,
    lembrar: async ({ segundos, texto }) => { await this.schedule(segundos, "avisar", { texto }); return "lembrete marcado"; },
  };

  async onRequest(request) {
    const { texto } = await request.json();
    this.sql`INSERT INTO falas (quem, texto) VALUES ('pessoa', ${texto})`;
    const historico = this.sql`SELECT quem, texto FROM falas ORDER BY id DESC LIMIT 20`.reverse();

    const decisao = await this.env.AI.run("modelo", { historico, estado: this.state, ferramentas: Object.keys(this.ferramentas) });
    const usar = Object.hasOwn(this.ferramentas, decisao.ferramenta ?? "") && this.ferramentas[decisao.ferramenta];
    const resposta = usar ? await usar(decisao.dados) : decisao.texto;

    this.sql`INSERT INTO falas (quem, texto) VALUES ('agente', ${resposta})`;
    this.setState({ ...this.state, trocas: this.state.trocas + 1 });
    return new Response(`${resposta}\n`);
  }

  avisar({ texto }) {
    console.log(`[${this.name}] lembrete: ${texto}`);
  }
}

export default {
  fetch: async (request, env) => (await routeAgentRequest(request, env)) ?? new Response("não achei\n", { status: 404 }),
};
```

```text duas pessoas, dois agentes; o endereço é /agents/gerente/NOME
ana: oi
   oi! quem é você?
ana: eu sou a Ana
   ok, Ana
ana: cade o pedido 87
   pedido 87: saiu para entrega
ana: me lembre depois
   lembrete marcado
ana: oi
   oi de novo, Ana! já trocamos 4 mensagens
bia: oi
   oi! quem é você?
[ana] lembrete: ligar para o fornecedor
```

O agente da Bia nunca ouviu falar da Ana. E o lembrete tocou **sem ninguém chamar**.

Com um modelo de verdade, a chamada leva `messages` e `tools`, com a descrição de cada ferramenta, e a decisão volta em `tool_calls`. O resto do código fica como está.

## As peças

| Peça | Para quê |
| --- | --- |
| `this.state` e `setState` | Um resumo pequeno, que chega na hora a quem está conectado |
| `this.sql` | Histórico e dados maiores |
| `this.schedule` | Segundos, uma data ou um horário repetido |
| `routeAgentRequest` | Leva `/agents/classe/nome` ao agente certo |
| `useAgent`, no React | Liga a tela ao agente por WebSocket |

## Quem executa é você

O modelo **não roda nada**. Ele devolve "use a ferramenta X com estes dados", e o seu código decide se faz. Aqui entram duas defesas: o `Object.hasOwn`, que só aceita nomes da lista, e a conferência dos dados dentro de cada ferramenta.

```ramos
Preciso de um agente?
Conte as decisões
Uma pergunta e uma resposta -> não: uma chamada ao modelo
Passos fixos, sempre na mesma ordem -> não: um Workflow
O próximo passo depende do que apareceu -> sim
Precisa lembrar da pessoa e voltar depois -> sim
```

## Teto para tudo

Um agente que chama ferramentas em sequência pode entrar em **laço**. Ponha um número máximo de voltas por pedido, um limite de gasto no [AI Gateway](/conceitos/ai-gateway-da-cloudflare) e um registro do que foi feito.

> [!nao] O pacote muda rápido
>
> Usei a versão 0.39 do `agents`, de dezembro de 2026. A documentação atual mostra também motores prontos (*harnesses*), que cuidam do laço entre modelo e ferramentas; vários são experimentais. A classe `Agent` do exemplo é a base e continua valendo.

> [!atencao] O nome do agente não é uma senha
>
> Quem abrir `/agents/gerente/ana` fala com o agente da Ana. Confira o login no Worker **antes** do `routeAgentRequest`, e monte o nome a partir da conta de quem entrou, nunca do endereço.
