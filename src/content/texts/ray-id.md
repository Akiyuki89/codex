> [!definicao]
>
> O **Ray ID** é um código que a Cloudflare dá a **cada pedido** que passa por ela. Ele aparece no cabeçalho `cf-ray` e no rodapé das páginas de erro. É a pista que liga a reclamação de uma pessoa ao registro exato do que aconteceu.

> [!analogia] A etiqueta da mala
>
> No balcão do aeroporto, sua mala ganha uma etiqueta com um código, e você fica com o canhoto. Sumiu? Ninguém pergunta "era azul?". Pedem o **canhoto** e acham em qual esteira ela foi parar. As três letras do aeroporto também estão lá.

```animacao
etiqueta-da-mala-cloudflare
```

## A cara do código

A documentação usa este exemplo:

```text o cabeçalho
Cf-Ray: 230b030023ae2822-SJC
        └── o código ──┘ └─ o ponto da rede
```

As três letras seguem os códigos de aeroporto: `SJC` é San José, na Califórnia. Elas contam **qual cidade da rede** atendeu. Dá para ver o cabeçalho em qualquer site que passa pela Cloudflare. Troquei o código e a cidade por marcas:

```text consulta real a cloudflare.com, com o código coberto
cf-ray: (16 letras e números)-(3 letras)
```

## Da reclamação à resposta

**O caminho de um chamado**

```fluxo
O cliente manda a foto da página de erro
Você lê o Ray ID no rodapé
No painel: Security, Events, filtro por Ray ID
O registro mostra a regra que agiu
Você ajusta a regra, ou confirma o bloqueio
```

Peça sempre **o código e o horário**. Sem o código, você procura uma mala azul num aeroporto.

## Guarde no seu servidor

A Cloudflare também manda o `cf-ray` para a **origem**. Anote no log, e os dois lados se encontram. Um servidor de teste, com pedidos que imitam os que vêm da borda:

```js servidor.mjs
import http from "node:http";

http.createServer((pedido, resposta) => {
  const ray = pedido.headers["cf-ray"]?.split("-")[0] ?? "sem-ray";
  const status = pedido.url === "/boleto" ? 500 : 200;
  console.log(`${ray} ${status} ${pedido.url}${status === 500 ? " banco sem resposta" : ""}`);
  resposta.writeHead(status, { "content-type": "text/plain; charset=utf-8" });
  resposta.end(status === 500 ? `Algo falhou. Código: ${ray}\n` : "ok\n");
}).listen(4418, "127.0.0.1");
```

```text o que a cliente vê
Algo falhou. Código: 230b030023ae2911
```

```text o que você procura no log
230b030023ae2911 500 /boleto banco sem resposta
```

A página não mostrou o motivo a quem está de fora. Mostrou um código, e o motivo ficou com você.

No Nginx, a variável é `$http_cf_ray`. Acrescente ao formato do log. Num Worker, leia `pedido.headers.get("cf-ray")`.

## Onde procurar

| Lugar | O que mostra |
| --- | --- |
| Security, Events | pedidos em que uma regra agiu |
| [Cloudflare Traces](/conceitos/traces-em-workers) | as etapas do pedido, se foi gravado |
| Log da sua origem | o que o seu programa fez |
| [Logpush](/conceitos/logpush) | todos os pedidos, com o campo `RayID` |

> [!nao] Não achou?
>
> A lista de eventos pode ser uma **amostra**, e o pedido ficou de fora. Isso não prova que a Cloudflare não agiu. Diminua o período da busca e tente outra vez. A documentação avisa também que o código **pode se repetir** em casos raros: confira o horário junto.

## O que ele não é

- Não é o endereço da pessoa, nem a senha dela. Pode ir num chamado.
- Não é prova de que o erro é da Cloudflare. Toda página que passa por ela tem um.
- Não acompanha a pessoa: cada pedido ganha outro código.

> [!atencao] Peça o canhoto
>
> Ponha o Ray ID no log da origem e na mensagem de erro. Na próxima reclamação, a busca leva um minuto.
