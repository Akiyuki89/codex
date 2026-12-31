> [!definicao]
>
> ***Retry*** é tentar de novo depois de uma falha. ***Backoff*** é esperar **cada vez mais** entre as tentativas. ***Jitter*** é sortear essa espera, para que mil clientes não voltem juntos.

> [!analogia] Ligar para a pizzaria no domingo
>
> Deu ocupado. Quem liga de novo **no mesmo segundo**, e de novo, só ajuda a manter a linha ocupada. O esperto espera um minuto, depois dois, depois cinco. E se o bairro inteiro combinar de ligar às 20h05 em ponto? Ocupado para todos, outra vez.

```animacao
linha-ocupada-arq
```

## O código

```js retry.mjs
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));

export async function comRetry(acao, { vezes = 4, base = 100, teto = 2000, sorteio = Math.random } = {}) {
  for (let n = 1; ; n++) {
    try { return await acao(n); }
    catch (erro) {
      if (!erro.passageiro || n === vezes) throw erro; // permanente ou acabou a paciência
      const maximo = Math.min(teto, base * 2 ** (n - 1));
      const espera = Math.round(sorteio() * maximo);
      console.log(`  tentativa ${n} falhou (${erro.message}); espero ${espera} ms, de no máximo ${maximo}`);
      await dorme(espera);
    }
  }
}
```

Testando com um serviço que falha duas vezes e com um que nunca vai aceitar:

```js testa.mjs
import { comRetry } from "./retry.mjs";
const falha = (message, passageiro) => Object.assign(new Error(message), { passageiro });
let k = 0; const sorteio = () => [0.6, 0.9, 0.4][k++ % 3]; // fixo, para a saída ser sempre igual

console.log("serviço reiniciando:");
console.log("  deu certo:", await comRetry(async (n) => { if (n < 3) throw falha("503", true); return "R$ 12"; }, { sorteio }));

console.log("CEP inválido:");
await comRetry(async () => { throw falha("400", false); }, { sorteio }).catch((e) => console.log("  desisto na hora:", e.message));
```

O resultado:

```text saída
serviço reiniciando:
  tentativa 1 falhou (503); espero 60 ms, de no máximo 100
  tentativa 2 falhou (503); espero 180 ms, de no máximo 200
  deu certo: R$ 12
CEP inválido:
  desisto na hora: 400
```

O segundo caso é tão importante quanto o primeiro: um **400** não melhora com o tempo. Repetir só gasta a força de todos.

## Por que sortear

Mil clientes perdem a conexão no mesmo instante. Quantos chegam juntos, no décimo de segundo mais cheio de cada rodada?

```js sorteio.mjs
let s = 7; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
function picos(espera) {
  const relogio = Array(1000).fill(0); // a hora de cada cliente
  return [1, 2, 3, 4, 5].map((n) => {
    const baldes = {};
    relogio.forEach((_, c) => {
      relogio[c] += espera(200 * 2 ** (n - 1));
      const b = Math.floor(relogio[c] / 100); baldes[b] = (baldes[b] ?? 0) + 1;
    });
    return String(Math.max(...Object.values(baldes))).padStart(5);
  }).join("");
}
console.log("tentativa:       1    2    3    4    5");
console.log("sem sorteio:", picos((m) => m));
console.log("com sorteio:", picos((m) => rnd() * m));
```

O resultado:

```text saída
tentativa:       1    2    3    4    5
sem sorteio:  1000 1000 1000 1000 1000
com sorteio:   544  269  127   74   44
```

Sem sorteio, os mil batem à porta de mãos dadas, **todas** as vezes. Com sorteio, cada rodada chega mais espalhada que a anterior, e o serviço tem chance de levantar.

## Repetir ou não?

| Resposta | Repete? |
| --- | --- |
| 503, 502, conexão recusada | Sim |
| 429 (pedidos demais) | Sim, respeitando o `Retry-After` |
| 500 | Talvez uma vez |
| 400, 401, 403, 404, 422 | Não |
| Sem resposta, em uma leitura | Sim |
| Sem resposta, em uma cobrança | Só com [chave de idempotência](/conceitos/idempotencia) |

> [!sim] Ponha um teto em tudo
>
> Teto na espera, teto no número de vezes e teto no tempo total. A pessoa do outro lado não vai esperar um minuto pela sua persistência.

> [!nao] Laço com `while (true)`
>
> Sem pausa e sem fim, um cliente vira um ataque ao próprio serviço.

> [!atencao] Um andar só
>
> Se o site, o carrinho e o frete repetem três vezes cada um, um clique vira 27 chamadas. Escolha **um** lugar da cadeia para repetir: veja [Orçamento de retentativas](/conceitos/orcamento-de-retentativas).
