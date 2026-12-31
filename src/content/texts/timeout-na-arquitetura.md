> [!definicao]
>
> **Prazo**, ou *timeout*, é o tempo máximo que você aceita esperar por uma resposta. Passou disso, você desiste, solta a vaga e decide o que fazer.

> [!analogia] O micro-ondas
>
> Você põe a pipoca e marca **três minutos**. Ele para sozinho. Imagine um sem relógio, que só desliga quando a pipoca "avisar que está pronta". No dia em que ela não avisar, a cozinha pega fogo.

```animacao
micro-ondas-arq
```

## Uma chamada com prazo

```js prazo.mjs
import http from "node:http";

const lento = http.createServer((_, r) => setTimeout(() => r.end("R$ 12"), 5000));
await new Promise((ok) => lento.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${lento.address().port}/frete`;

const inicio = performance.now();
try {
  const r = await fetch(url, { signal: AbortSignal.timeout(300) }); // o relógio
  console.log("frete:", await r.text());
} catch (e) {
  console.log(`${e.name} depois de ~${Math.round((performance.now() - inicio) / 100) * 100} ms`);
  console.log("uso o frete fixo do bairro: R$ 15");
}
lento.closeAllConnections(); lento.close();
```

O resultado:

```text saída
TimeoutError depois de ~300 ms
uso o frete fixo do bairro: R$ 15
```

O serviço levaria 5 segundos. Quem compra esperou menos de meio e viu um preço.

## Que número usar?

Não chute. Meça quanto o serviço demora em um dia comum e olhe o **p99**: o tempo que 99 em cada 100 chamadas não passam.

```js escolher.mjs
// tempos medidos em um dia comum, em ms (100 chamadas)
const tempos = [...Array(90).fill(40), ...Array(8).fill(90), 180, 2600].sort((a, b) => a - b);
const p = (x) => tempos[Math.ceil((x / 100) * tempos.length) - 1];
const media = tempos.reduce((a, b) => a + b) / tempos.length;
console.log({ media: Math.round(media), p50: p(50), p99: p(99), pior: p(100) });
console.log("um bom começo:", p(99) * 2, "ms");
```

O resultado:

```text saída
{ media: 71, p50: 40, p99: 180, pior: 2600 }
um bom começo: 360 ms
```

A média engana, porque um único caso de 2,6 segundos a puxa para cima. O p99 com uma folga cobre quase todo mundo e corta só o absurdo.

## Bonecas russas

Quando A chama B, que chama C, os prazos precisam **caber um no outro**:

| Quem espera | Certo | Errado |
| --- | --- | --- |
| Navegador | 3 s | 2 s |
| Site | 2 s | 5 s |
| Frete | 1 s | 10 s |

Na coluna errada, a pessoa já foi embora aos 2 segundos, e o frete continua trabalhando por mais oito, para **ninguém**.

O jeito mais caprichado é mandar junto o tempo que resta:

```js resta.mjs
const comecou = 0, total = 2000;
const resta = (agora) => total - (agora - comecou);

for (const [passo, agora] of [["login", 0], ["estoque", 700], ["frete", 1500], ["cupom", 1980]]) {
  const r = resta(agora);
  console.log(passo.padEnd(8), r < 50 ? "nem começo: não dá tempo" : `prazo desta chamada: ${r} ms`);
}
```

O resultado:

```text saída
login    prazo desta chamada: 2000 ms
estoque  prazo desta chamada: 1300 ms
frete    prazo desta chamada: 500 ms
cupom    nem começo: não dá tempo
```

O gRPC faz isso sozinho, com o nome de *deadline*. Em HTTP, use um cabeçalho combinado entre as equipes.

## Dois relógios

```ramos
O que está demorando?
Abrir a conexão -> Prazo curto, por volta de 1 s: ou o servidor está lá, ou não está
Receber a resposta -> Prazo pelo p99 daquela operação
```

> [!sim] Um prazo por operação
>
> Consultar um preço e gerar um relatório não merecem o mesmo relógio.

> [!nao] Confiar no padrão da biblioteca
>
> Muitas vêm **sem limite** ou com minutos de espera. Procure o valor e escreva o seu.

> [!atencao] Prazo não desfaz
>
> Você parou de esperar, mas o outro lado pode ter terminado o trabalho. Antes de repetir uma escrita, garanta a [idempotência](/conceitos/idempotencia).
