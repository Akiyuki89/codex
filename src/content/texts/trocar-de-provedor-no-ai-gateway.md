> [!definicao]
>
> Empresas de IA mudam preço, aposentam modelos e saem do ar. Se o nome do modelo está espalhado pelo código, cada mudança é um conserto. Com o AI Gateway, o código chama **um apelido**, como `custom/atendimento`, e a lista de modelos por trás dele muda **no painel**.

> [!analogia] O ramal da manutenção
>
> Na parede da fábrica está escrito: "manutenção, ramal 9". Ninguém decora o celular do Zé. Se ele está de férias, o ramal **toca no da Lúcia**. Se a empresa troca de prestadora, o ramal continua 9. O aviso na parede nunca foi trocado.

```animacao
ramal-da-manutencao-cloudflare
```

## Três jeitos de não depender de um só

| Recurso | O que faz |
| --- | --- |
| **Apelido de modelo** (*model alias*) | Um nome seu para uma lista de modelos, em ordem |
| **Vários provedores** (*multi-provider routing*) | O **mesmo** modelo, servido por empresas diferentes |
| **Rotas dinâmicas** | Condições: "plano grátis vai para o modelo barato" |

O segundo vem ligado nos gateways criados a partir de 9 de dezembro de 2026. Nos antigos, liga-se no painel.

## O código

```js trecho
const r = await env.AI.run("custom/atendimento", { messages, max_tokens: 200 }, { gateway: { id: "loja" } });
```

Modelos da Cloudflare começam com `@cf/`. Os de fora têm a forma `empresa/modelo`. O apelido começa com `custom/`.

## A lista em ação

Uma **imitação** do que acontece quando o primeiro cai:

```js reserva.mjs
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const provedores = {
  "empresa-a/grande": async () => { throw Object.assign(new Error("fora do ar"), { status: 503 }); },
  "empresa-b/medio": async () => { await espera(400); return "Oi! (medio)"; },
  "@cf/pequeno": async () => "Oi! (pequeno)",
};
async function chamar(lista, prazo = 200) {
  for (const nome of lista) {
    try {
      const r = await Promise.race([provedores[nome](), espera(prazo).then(() => { throw new Error("demorou demais"); })]);
      return `${nome} respondeu: ${r}`;
    } catch (e) {
      if (e.status === 400) throw e;                          // pergunta errada: outro modelo não conserta
      console.log(`${nome}: ${e.message}, passo para o próximo`);
    }
  }
  throw new Error("nenhum respondeu");
}
console.log(await chamar(["empresa-a/grande", "empresa-b/medio", "@cf/pequeno"]));
```

```text dois falham, e o terceiro atende
empresa-a/grande: fora do ar, passo para o próximo
empresa-b/medio: demorou demais, passo para o próximo
@cf/pequeno respondeu: Oi! (pequeno)
```

Repare na linha do erro 400. Se a pergunta está errada, tentar em outro só gasta tempo. O reserva é para **falha do outro lado**.

## Quem guarda as chaves

| Jeito | Como funciona | Quando |
| --- | --- | --- |
| **Unified Billing** | Você compra créditos na Cloudflare, com taxa de 5%, e não tem conta em cada empresa | Começar, comparar modelos |
| **BYOK** (traga a sua chave) | A chave da empresa fica guardada no gateway | Você já tem contrato e desconto |
| Chave no pedido | O código manda a chave a cada vez | Evite |

Nos dois primeiros, o seu Worker **não conhece** a chave. Trocar uma chave vazada não pede novo deploy.

## O que não troca sozinho

Dois modelos entendem a mesma instrução de jeitos diferentes. Antes de pôr um na lista de reserva:

1. Rode os seus [exemplos de avaliação](/conceitos/escolher-modelo-no-workers-ai) nele.
2. Confira se ele aceita o mesmo tamanho de conversa.
3. Se você usa ferramentas ou JSON, teste **isso**, e não só a conversa.
4. Leia o que aquela empresa faz com os dados.

```ramos
O principal caiu. E agora?
Decida antes, com calma
O reserva acerta quase igual -> troca automática
O reserva é pior, mas serve -> troca, e avise "respostas mais curtas agora"
Nenhum outro serve -> diga que voltará, e ponha numa fila
```

> [!nao] Os números de dezembro de 2026
>
> A taxa de 5% é sobre a compra de créditos; o preço por token é o da empresa, sem acréscimo, segundo a página. O Unified Billing aceita 200 pedidos por minuto por conta.

> [!atencao] Teste a reserva de propósito
>
> Uma vez por mês, tire o primeiro da lista por dez minutos, num gateway de teste. Reserva que nunca foi usada costuma estar com a **chave vencida**. Vale para modelo, e vale para [servidor](/conceitos/failover-na-cloudflare).
