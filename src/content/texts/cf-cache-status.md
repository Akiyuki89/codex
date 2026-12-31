> [!definicao]
>
> **cf-cache-status** é um cabeçalho que a Cloudflare põe na resposta para contar **o que o cache fez** com aquele pedido. É a primeira coisa a olhar quando algo parece velho ou lento.

> [!analogia] O carimbo da padaria
>
> Na embalagem do pão vem um carimbo: "**fornada de hoje**", "**assado agora**", "**de ontem, conferido**" ou "**sob encomenda**". Você não precisa entrar na cozinha para saber a história daquele pão.

```animacao
carimbo-do-pao-cloudflare
```

## Olhando em um site de verdade

O comando `curl -sI` pede só os cabeçalhos. Aqui, em um arquivo do site da própria Cloudflare:

```bash
curl -sI https://www.cloudflare.com/favicon.ico | grep -i cf-cache-status
```

No navegador, aperte F12, abra a aba **Rede**, clique em um arquivo e procure o mesmo nome em **Cabeçalhos de resposta**.

## Todas as palavras

| Valor | O que aconteceu | De onde veio |
| --- | --- | --- |
| `HIT` | Havia cópia dentro do prazo | Borda |
| `MISS` | Podia ter cópia, mas não tinha | Origem |
| `EXPIRED` | A cópia venceu e foi trocada | Origem |
| `REVALIDATED` | A cópia venceu; a origem disse que ela ainda vale | Borda |
| `UPDATING` | A cópia venceu; foi entregue enquanto a nova vem | Borda |
| `STALE` | A cópia venceu e a origem não respondeu | Borda |
| `BYPASS` | Podia guardar, mas a resposta ou a configuração impediu | Origem |
| `DYNAMIC` | O endereço não é candidato a cache | Origem |
| `NONE/UNKNOWN` | Quem respondeu foi a Cloudflare, antes do cache | Borda |

O `NONE/UNKNOWN` aparece quando uma regra bloqueia, quando há redirecionamento na borda ou quando um [Worker](/conceitos/o-que-e-um-worker) cria a resposta sozinho.

## Um cache em vinte linhas

Para as palavras fazerem sentido, este programa imita o miolo da decisão. É um **brinquedo**: o cache real tem muito mais regras.

```js cache.js
import http from "node:http";
const copias = new Map();

http.createServer(async (pedido, resposta) => {
  const manda = (status, copia, idade) => {
    resposta.setHeader("cf-cache-status", status);
    if (idade !== undefined) resposta.setHeader("age", idade);
    resposta.end(copia.corpo);
  };
  const buscar = async () => {
    const r = await fetch("http://127.0.0.1:4532" + pedido.url);
    const cc = r.headers.get("cache-control") ?? "max-age=7200";
    return { corpo: await r.text(), cc, dura: Number(cc.match(/max-age=(\d+)/)?.[1] ?? 0), em: Date.now() };
  };

  if (!/\.(css|js|png|jpg)$/.test(pedido.url)) return manda("DYNAMIC", await buscar());

  const antiga = copias.get(pedido.url);
  const idade = antiga && Math.floor((Date.now() - antiga.em) / 1000);
  if (antiga && idade < antiga.dura) return manda("HIT", antiga, idade);

  const nova = await buscar();
  if (/no-store|private/.test(nova.cc)) return manda("BYPASS", nova);
  copias.set(pedido.url, nova);
  manda(antiga ? "EXPIRED" : "MISS", nova);
}).listen(4531, "127.0.0.1");
```

A origem de teste manda guardar o `logo.png` por **2 segundos** e marca o `nota.png` como `private`:

```text seis pedidos ao cache de brinquedo
1. /logo.png          cf-cache-status: MISS
2. de novo            cf-cache-status: HIT age: 0
3. um segundo depois  cf-cache-status: HIT age: 1
4. depois de vencer   cf-cache-status: EXPIRED
5. /nota.png          cf-cache-status: BYPASS
6. /produtos          cf-cache-status: DYNAMIC
```

## O cabeçalho Age

**Age** é a idade da cópia, em segundos. Ele vem nas respostas `HIT`, `STALE` e `UPDATING`. Um `Age` que cresce a cada pedido prova que a cópia está sendo usada. Um `Age` que volta a zero quer dizer que ela foi renovada, limpa ou expulsa.

## Ruim ou normal?

```ramos
O que fazer com cada resposta
Você esperava uma cópia e viu...
MISS só na primeira vez -> normal, a segunda deve dar HIT
MISS sempre -> o endereço muda a cada pedido, ou há poucas visitas
DYNAMIC em uma página -> normal, HTML não entra sozinho
DYNAMIC em uma imagem -> endereço sem extensão, ou regra mandando pular
BYPASS -> leia o Cache-Control e o Set-Cookie da origem
```

O passo a passo completo está em [achar por que o cache não pega](/conceitos/por-que-o-cache-nao-pega).

> [!nao] Testar uma vez só
>
> O primeiro pedido de cada cidade dá `MISS` mesmo com tudo certo. Peça **duas vezes** o mesmo endereço antes de concluir qualquer coisa.

> [!atencao] O final do cf-ray
>
> As três letras depois do traço no cabeçalho `cf-ray` são o código da cidade que atendeu. Dois `MISS` seguidos podem ter vindo de cidades diferentes, cada uma com a sua guarda.
