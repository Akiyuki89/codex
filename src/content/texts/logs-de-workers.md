> [!definicao]
>
> Um **log** é uma linha que o seu código escreve para contar o que fez. Num Worker, você usa `console.log`, e a Cloudflare **guarda e indexa** as linhas numa tela de busca. É o que você abre quando alguém diz "ontem à noite deu erro".

> [!analogia] O diário do capitão
>
> O navio não tem testemunhas no meio do oceano. Por isso o capitão anota: hora, posição, vento, decisão. Quando algo dá errado, o diário conta a história. Um diário com "tudo normal" todo dia não ajuda ninguém.

```animacao
diario-do-capitao-cloudflare
```

## Ligar

```json wrangler.jsonc
{
  "name": "frete",
  "main": "index.js",
  "compatibility_date": "2026-12-15",
  "observability": { "enabled": true, "head_sampling_rate": 1 }
}
```

O número `1` guarda tudo. Com `0.1`, guarda um pedido a cada dez, escolhido na chegada. Depois do próximo deploy, abra o Worker no painel e entre em **Observability** ou **Logs**.

## Frase ou objeto

`console.log("erro no cep 01000 do pedido 77")` é bom para ler e ruim para procurar. Escreva um **objeto**: cada campo vira um filtro.

```js index.js
const tabela = { "01": 12.5, "20": 18.9 };

export default {
  async fetch(pedido) {
    const cep = new URL(pedido.url).searchParams.get("cep") ?? "";
    const id = pedido.headers.get("x-pedido-id") ?? crypto.randomUUID();
    const anota = (nivel, evento, dados = {}) =>
      console[nivel]({ evento, id, regiao: cep.slice(0, 2), ...dados });

    anota("log", "frete.pedido");
    const preco = tabela[cep.slice(0, 2)];
    if (!preco) {
      anota("error", "frete.sem_tabela");
      return Response.json({ erro: "Não entregamos aí", id }, { status: 422 });
    }
    anota("log", "frete.ok", { preco });
    return Response.json({ preco });
  },
};
```

Repare no `id`. Ele aparece em todas as linhas do mesmo pedido **e na resposta de erro**. A cliente manda o código, você cola na busca e acha a história dela.

## Procurar

Desde 2026, o `wrangler dev` guarda os logs num banco local, e o **Local Explorer** (o endereço do servidor local com `/cdn-cgi/local/explorer`) mostra tudo no navegador. Aqui, consultei o mesmo banco com SQL, depois de quatro pedidos:

```text simulação local: todas as linhas
nivel  evento            id  regiao
info   frete.pedido      p1  01
info   frete.ok          p1  01
info   frete.pedido      p2  20
info   frete.ok          p2  20
info   frete.pedido      p3  99
error  frete.sem_tabela  p3  99
info   frete.pedido      p4  01
info   frete.ok          p4  01
```

Só os erros:

```text simulação local: filtro por nível
nivel  evento            id  regiao
error  frete.sem_tabela  p3  99
```

E a história completa do pedido `p3`:

```text simulação local: filtro pelo código do pedido
nivel  evento            id  regiao
info   frete.pedido      p3  99
error  frete.sem_tabela  p3  99
```

No painel da Cloudflare é a mesma ideia, com filtros na tela em vez de SQL.

## O que registrar

| Registre | Não registre |
| --- | --- |
| nome do evento | senha, token, chave |
| código do pedido | número de cartão |
| resultado e motivo | CPF, e-mail, endereço |
| quanto demorou o serviço de fora | o corpo inteiro do pedido |

> [!nao] Log é cópia
>
> Dado pessoal no log vira dado pessoal guardado, com os deveres da lei. Troque o e-mail por um código interno. E cuidado com endereços: `?token=...` aparece no log de cada pedido.

## Quanto custa e quanto dura

Em dezembro de 2026, os logs de Workers entravam na conta única da **Cloudflare Observability**, junto com traces e logs de outros produtos:

| | Grátis | Pago |
| --- | --- | --- |
| Entrada | 0,5 GB por dia | 50 GB por mês, depois US$ 0,25 por GB |
| Guardar | 7 dias | 10 GB por mês, depois US$ 0,10 por GB |

Passou do limite grátis, novos logs são **descartados** até as 21h de Brasília, quando o dia vira em UTC. Uma linha pode ter até 256 KB.

Precisa guardar por mais de sete dias? Mande para outro lugar, com [OpenTelemetry](/conceitos/opentelemetry-na-cloudflare) ou [Logpush](/conceitos/logpush).

> [!atencao] Escreva para quem vai procurar
>
> Um evento com nome, um código por pedido e nada de segredo. O resto a busca resolve.
