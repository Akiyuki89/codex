> [!definicao]
>
> **Containers** roda **qualquer programa** que caiba numa imagem Docker: um conversor de vídeo, um sistema em Java, uma ferramenta de linha de comando. Ele não fica exposto na internet. Quem recebe o pedido é um [Worker](/conceitos/o-que-e-um-worker), e quem liga o contêiner é um [Durable Object](/conceitos/durable-objects).

> [!analogia] O caminhão da empresa de mudanças
>
> No dia a dia, você entrega de bicicleta: rápido e barato. Para levar um piano, chama o caminhão. Ele demora a chegar, cobra por hora **enquanto está ligado**, e carrega qualquer coisa. Ninguém deixa o caminhão com o motor aceso a semana inteira por causa de um piano.

```animacao
caminhao-de-mudancas-cloudflare
```

## As três peças

**O caminho de um pedido**

```fluxo
O pedido chega ao Worker
O Worker escolhe qual objeto cuida dele, pelo nome
O objeto liga o contêiner, se estiver parado
O objeto repassa o pedido para a porta 8080 de dentro
Sem uso por alguns minutos, o contêiner para
```

O serviço pede o **plano pago** do Workers.

## O programa de dentro

Qualquer linguagem serve, desde que escute numa porta. Este é um servidor mínimo:

```js servidor.js
import { createServer } from "node:http";
createServer((req, res) => {
  if (req.url === "/saude") return res.end("ok");
  res.end(`olá de dentro, ${process.env.QUEM ?? "ninguém"}\n`);
}).listen(8080);
```

```dockerfile Dockerfile
FROM node:24-alpine
COPY servidor.js .
CMD ["node", "servidor.js"]
```

Rodando o programa direto no computador, sem o contêiner em volta:

```text
olá de dentro, ana
ok
```

## O Worker e o objeto que cuida

O trecho abaixo segue o guia oficial, resumido. **Não foi executado aqui**: até no computador ele pede um Docker rodando.

```js trecho
import { DurableObject } from "cloudflare:workers";

export class Conversor extends DurableObject {
  async fetch(request) {
    const c = this.ctx.container;
    if (!c.running) c.start({ image: c.images.base, instance: "lite", enableInternet: false, env: { QUEM: "ana" } });
    await c.setInactivityTimeout(2 * 60 * 1000);              // para depois de 2 minutos sem uso
    await this.esperarPronto(c.getTcpPort(8080));
    return c.getTcpPort(8080).fetch(new Request("http://dentro/", request));
  }
  async esperarPronto(porta) {
    for (let i = 0; i < 100; i++) {
      try { if ((await porta.fetch("http://dentro/saude")).ok) return; } catch {}
      await scheduler.wait(200);
    }
    throw new Error("o contêiner não ficou pronto");
  }
}

export default {
  fetch: (request, env) => env.CONVERSOR.getByName("cliente-7").fetch(request),
};
```

```json trecho do wrangler.jsonc
{
  "containers": [{ "class_name": "Conversor", "scheduling_policy": "durable_object", "images": { "base": { "dockerfile": "./Dockerfile" } } }],
  "durable_objects": { "bindings": [{ "name": "CONVERSOR", "class_name": "Conversor" }] },
  "exports": { "Conversor": { "type": "durable-object", "storage": "sqlite" } }
}
```

Ligado não quer dizer **pronto**. Por isso existe a espera pela rota `/saude`.

## Tamanhos e preço

De **dezembro de 2026**:

| Tamanho | Processador | Memória | Disco |
| --- | --- | --- | --- |
| `lite` | 1/16 | 256 MiB | 2 GB |
| `basic` | 1/4 | 1 GiB | 4 GB |
| `standard-1` | 1/2 | 4 GiB | 8 GB |
| `standard-4` | 4 | 12 GiB | 20 GB |

Memória e disco são cobrados pelo tamanho escolhido, enquanto estiver ligado. O processador, pelo que usar. Compare um `basic` ligado o mês todo com um que trabalha duas horas por dia:

```js conta.mjs
const passa = (uso, livre) => Math.max(0, uso - livre);
function mes(horas, { cpuUsada = 0.2, vcpu = 0.25, gib = 1, disco = 4 } = {}) {
  const s = horas * 3600;
  return passa(s * gib, 25 * 3600) * 0.0000025 + passa(s * vcpu * cpuUsada, 375 * 60) * 0.00002 + passa(s * disco, 200 * 3600) * 0.00000007;
}
console.log("ligado sempre, 730 h: US$", mes(730).toFixed(2));
console.log("2 h por dia,    60 h: US$", mes(60).toFixed(2));
```

```text além dos US$ 5 do plano, sem contar Worker, objeto e saída de dados
ligado sempre, 730 h: US$ 9.21
2 h por dia,    60 h: US$ 0.33
```

A **saída de dados é cobrada** aqui, ao contrário do que acontece num Worker: para a maior parte do mundo, US$ 0,04 por GB depois de 500 GB.

## O disco zera

Quando o contêiner para, os arquivos somem. Guarde o resultado no [R2](/conceitos/r2-da-cloudflare) e o estado no Durable Object. Há uma opção de foto do disco (*snapshot*), em beta.

> [!nao] Duas políticas, uma em despedida
>
> Exemplos antigos usam `scheduling_policy: "default"` ou não dizem nada. Em dezembro de 2026, a documentação marca essa forma como **obsoleta** e recomenda `durable_object`, que ainda está em beta público. Não dá para trocar uma pela outra depois: cria-se outra aplicação.

> [!atencao] Imagem pequena liga mais rápido
>
> A primeira pessoa espera a imagem chegar e o programa subir. Use imagens base enxutas, várias etapas no Dockerfile e nada de baixar pacotes na hora de ligar.
