> [!definicao]
>
> ***Hedging*** é mandar um segundo pedido, igual, para **outra cópia**, quando o primeiro está demorando mais que o costume. Vale a resposta que chegar primeiro; a outra é cancelada.

> [!analogia] Dois aplicativos de carro
>
> Você chama o carro. O normal são 4 minutos; já se passaram 8, e o motorista não anda no mapa. Você chama por **outro aplicativo**, entra no que chegar primeiro e cancela o que sobrou. Chamar os dois **sempre**, desde o começo, seria um desperdício.

```animacao
dois-aplicativos-arq
```

## O problema da cauda

Quase toda resposta é rápida, e uma em cem é lenta, por azar: a cópia estava limpando a memória, ou o disco engasgou. Parece pouco. Mas uma página que junta **30** pedaços:

```js cauda.mjs
for (const pedacos of [1, 10, 30, 100]) {
  const algumLento = 1 - 0.99 ** pedacos;
  console.log(`${String(pedacos).padStart(3)} pedaços: ${(algumLento * 100).toFixed(0)}% das páginas pegam pelo menos um lento`);
}
```

O resultado:

```text saída
  1 pedaços: 1% das páginas pegam pelo menos um lento
 10 pedaços: 10% das páginas pegam pelo menos um lento
 30 pedaços: 26% das páginas pegam pelo menos um lento
100 pedaços: 63% das páginas pegam pelo menos um lento
```

Com 30 pedaços, uma página em quatro é lenta. O raro virou rotina.

## Medindo o truque

```js hedge.mjs
let s = 11; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
const tempo = () => (rnd() < 0.03 ? 800 : 20 + rnd() * 20); // 3 em 100 são lentos

function mede(esperaMs) {
  const t = []; let pedidos = 0;
  for (let i = 0; i < 20000; i++) {
    const a = tempo(); pedidos++;
    if (a <= esperaMs) { t.push(a); continue; }
    pedidos++; t.push(Math.min(a, esperaMs + tempo())); // o segundo pedido sai agora
  }
  t.sort((x, y) => x - y);
  return `metade em ${t[10000].toFixed(0)} ms, p99 em ${t[19800].toFixed(0)} ms, ${((pedidos / 20000 - 1) * 100).toFixed(1)}% de pedidos a mais`;
}
console.log("sem reserva:         ", mede(Infinity));
console.log("reserva após 50 ms:  ", mede(50));
console.log("dois desde o começo: ", mede(0));
```

O resultado:

```text saída
sem reserva:          metade em 30 ms, p99 em 800 ms, 0.0% de pedidos a mais
reserva após 50 ms:   metade em 30 ms, p99 em 84 ms, 3.1% de pedidos a mais
dois desde o começo:  metade em 26 ms, p99 em 38 ms, 100.0% de pedidos a mais
```

O caso raro caiu de 800 para menos de 100 milissegundos, por uns 3% de pedidos a mais. Mandar dois sempre é um pouco mais rápido e **dobra** a conta.

## Em código

```js primeira.mjs
async function comReserva(copias, esperaMs) {
  const corte = new AbortController();
  const pede = (copia) => copia(corte.signal);
  const reserva = new Promise((ok, nao) => setTimeout(() => corte.signal.aborted ? nao(new Error("não precisou")) : pede(copias[1]).then(ok, nao), esperaMs));
  try { return await Promise.any([pede(copias[0]), reserva]); }
  finally { corte.abort(); } // avisa a que perdeu
}
const copia = (nome, ms) => (sinal) => new Promise((ok, nao) => {
  const t = setTimeout(() => ok(nome), ms);
  sinal.addEventListener("abort", () => { clearTimeout(t); nao(new Error("cancelada")); });
});
console.log("dia comum:", await comReserva([copia("cópia 1", 20), copia("cópia 2", 20)], 50));
console.log("cópia 1 engasgou:", await comReserva([copia("cópia 1", 800), copia("cópia 2", 20)], 50));
```

O resultado:

```text saída
dia comum: cópia 1
cópia 1 engasgou: cópia 2
```

## Hedging ou retry?

| | Retry | Hedging |
| --- | --- | --- |
| Quando sai o segundo | Depois do **erro** | Depois de **demorar** |
| O primeiro | Já acabou | Continua valendo |
| Resolve | Falha passageira | Lentidão rara |

```ramos
Dá para usar aqui?
Leitura, com mais de uma cópia -> Sim
Escrita com chave de idempotência -> Com cuidado
Cobrança sem chave -> Nunca
O serviço inteiro está lento -> Não: você dobraria a carga de quem já sofre
```

> [!sim] Espere o p95
>
> Mande a reserva quando passar do tempo que 95% das respostas não passam. Assim, no máximo uns 5% dos pedidos saem em dobro.

> [!nao] Sem limite
>
> Em dia ruim, **tudo** passa do p95, e todos os pedidos dobram. Use o mesmo [orçamento](/conceitos/orcamento-de-retentativas) das repetições.

> [!atencao] Arrume a causa também
>
> Hedging esconde a lentidão rara. Continue medindo o tempo de cada cópia, para achar a que engasga sempre.
