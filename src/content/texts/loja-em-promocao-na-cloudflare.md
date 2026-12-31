> [!definicao]
>
> Numa promoção, o tráfego vem **todo no mesmo minuto**. Esta receita separa o que é olhar (vitrine, foto, preço) do que é comprar (carrinho, pagamento). O primeiro sai do cache. O segundo recebe proteção e uma conta de estoque que não erra.

> [!analogia] A véspera de Natal no açougue
>
> O dono não contrata dez açougueiros para um dia. Ele põe os preços **na parede**, distribui **senha** e deixa os pedidos de sempre já embalados. A faca continua sendo uma só, e a fila anda. Quem tenta atender todos ao mesmo tempo entrega o peru errado.

```animacao
vespera-de-natal-cloudflare
```

## A conta que mostra o caminho

Um **modelo** com números inventados, mas de proporção comum. Cada página de vitrine pesa no servidor, e a compra pesa mais:

```js pico.mjs
const porMinuto = { vitrine: 60_000, carrinho: 3_000, compra: 600 };
const ms = { vitrine: 80, carrinho: 120, compra: 400 };
const nucleos = 16;

function carga(acerto) {
  const trabalho =
    porMinuto.vitrine * (1 - acerto) * ms.vitrine +
    porMinuto.carrinho * ms.carrinho +
    porMinuto.compra * ms.compra;
  return (trabalho / (nucleos * 60_000)) * 100;
}
for (const acerto of [0, 0.8, 0.98]) {
  const c = carga(acerto);
  console.log(`cache ${String(acerto * 100).padStart(2)}%  ->  servidor a ${c.toFixed(0)}%${c > 100 ? "  CAI" : ""}`);
}
```

```text o mesmo servidor, três cenários
cache  0%  ->  servidor a 563%  CAI
cache 80%  ->  servidor a 163%  CAI
cache 98%  ->  servidor a 73%
```

O mesmo servidor sai de "cai" e fica de pé sem trocar de tamanho. Por isso a preparação começa pela vitrine.

## Uma semana antes

- **Fotos** pequenas e com [cache longo](/conceitos/tempo-na-borda-e-no-navegador). Veja [fotos com R2 e Images](/conceitos/fotos-com-r2-e-images).
- **Páginas de produto** no cache por um minuto. O preço muda à meia-noite? Agende a limpeza.
- **Estoque na tela** vem de uma chamada separada, com cache de 5 segundos: "poucas unidades", em vez do número exato.
- [Tiered Cache](/conceitos/tiered-cache) ligado, para menos pontos da rede perguntarem à origem.
- [Limite de pedidos](/conceitos/limite-de-pedidos-na-cloudflare) no carrinho e no cupom.
- [Turnstile](/conceitos/turnstile) antes de finalizar, contra robô que compra tudo.

## O estoque que não fica negativo

Vender o que não existe gera reclamação, estorno e até processo. O jeito ingênuo **lê** o estoque, decide e depois **grava**. Entre os dois, outra pessoa leu o mesmo número. O jeito certo pede ao banco para diminuir **só se ainda houver**:

```js index.js
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

export default {
  async fetch(pedido, env) {
    const { pathname } = new URL(pedido.url);

    if (pathname === "/ingenuo") {
      const { n } = await env.DB.prepare("SELECT n FROM estoque WHERE id = 1").first();
      await espera(5); // conferir preço, montar pedido...
      if (n <= 0) return new Response("esgotado", { status: 409 });
      await env.DB.prepare("UPDATE estoque SET n = n - 1 WHERE id = 1").run();
      return new Response("vendido");
    }

    if (pathname === "/certo") {
      const r = await env.DB.prepare("UPDATE estoque SET n = n - 1 WHERE id = 1 AND n > 0").run();
      return r.meta.changes === 1 ? new Response("vendido") : new Response("esgotado", { status: 409 });
    }

    if (pathname === "/zera") await env.DB.prepare("UPDATE estoque SET n = 30").run();
    return Response.json(await env.DB.prepare("SELECT n FROM estoque").first());
  },
};
```

Trinta geladeiras, duzentos compradores no mesmo instante:

```text simulação local com D1
ingenuo  vendidos: 200 | estoque no fim: -170
certo    vendidos: 30 | estoque no fim: 0
```

O ingênuo vendeu geladeira que não existe. A condição `AND n > 0` dentro do próprio `UPDATE` faz o banco decidir, um por vez.

> Reservar por dez minutos, cobrar e devolver se não pagar é o passo seguinte. O [projeto dos ingressos](/conceitos/ingressos-na-borda) faz isso inteiro.

## Quando nem assim cabe

A [sala de espera](/conceitos/sala-de-espera) da Cloudflare pedia plano Business em dezembro de 2026. Ponha-a na **página da oferta**, e não no site todo. No plano menor, uma página estática com contagem regressiva já segura quem ficaria apertando "recarregar".

## Na véspera e na hora

**O roteiro da noite**

```fluxo
Congele: nenhum deploy desde a tarde
Ensaie voltar a versão anterior
Avisos ligados: erro 5xx, gasto e saúde da origem
Duas pessoas acordadas, com papéis definidos
Depois: anote o que doeu, ainda na mesma semana
```

> [!nao] Não faça teste de carga de surpresa
>
> Testar com milhares de pedidos por segundo parece ataque, e a proteção vai reagir. Teste numa cópia sua, aos poucos, e veja antes o que a Cloudflare e o seu provedor permitem.

## O pagamento é de outra empresa

O site do meio de pagamento também recebe o Brasil inteiro naquele minuto. Tenha uma resposta pronta: guardar o pedido e avisar "estamos confirmando", com uma [fila](/conceitos/cloudflare-queues) que tenta de novo.

> [!atencao] Preço na parede, senha na porta
>
> Vitrine no cache, compra protegida, estoque decidido no banco. E ninguém publica nada na véspera.
