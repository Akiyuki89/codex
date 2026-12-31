> [!definicao]
>
> A força do Durable Object é ser **um só**. A fraqueza também. Um só atende em fila, mora num lugar só e não conhece os outros. Este artigo mostra os quatro desenhos que dão errado e o que pôr no lugar.

> [!analogia] O único caixa do estádio
>
> Para **vender o último ingresso**, um caixa só é perfeito: não há briga. Para **informar o horário do jogo** a 40 mil pessoas, é um desastre. Ninguém precisa de um caixa para isso: um cartaz na parede resolve. Antes de abrir o guichê, pergunte se é decisão ou é cartaz.

```animacao
unico-caixa-do-estadio-cloudflare
```

## O gargalo, em números

Cada pedido ocupa o objeto enquanto o código roda. O resto espera:

```js fila.mjs
const esperaMedia = (chegamPorSegundo, msPorPedido, segundos = 10) => {
  let livreEm = 0, soma = 0, n = chegamPorSegundo * segundos;
  for (let i = 0; i < n; i++) {
    const chegou = (i * 1000) / chegamPorSegundo;
    const comecou = Math.max(chegou, livreEm);
    livreEm = comecou + msPorPedido;
    soma += livreEm - chegou;
  }
  return soma / n;
};
console.log("pedidos/s  trabalho  espera média em 10 s");
for (const [c, ms] of [[100, 5], [190, 5], [250, 5], [1000, 1], [1000, 2]])
  console.log(String(c).padStart(6), "   ", `${ms} ms`.padEnd(8), esperaMedia(c, ms).toFixed(0).padStart(6), "ms");
```

```text um modelo de fila, e não uma medição da Cloudflare
pedidos/s  trabalho  espera média em 10 s
   100     5 ms          5 ms
   190     5 ms          5 ms
   250     5 ms       1255 ms
  1000     1 ms          1 ms
  1000     2 ms       5002 ms
```

Enquanto cabe, tudo parece ótimo. Passou um pouco do limite, a fila **cresce sem parar**. A documentação fala em mil pedidos por segundo como teto de referência, sem promessa.

## Desenho 1: o objeto global

```js trecho do que evitar
const config = await env.CONFIG.getByName("global").ler();     // toda visita passa aqui
```

| Em vez disso | Use |
| --- | --- |
| Configuração lida por todos | [KV](/conceitos/workers-kv) ou cache |
| Catálogo de produtos | [D1](/conceitos/d1-sql-na-borda) com cache |
| Total de visitas | [Analytics Engine](/conceitos/analytics-engine) |

O objeto ainda pode ser **quem escreve** a configuração. Ele grava, publica no KV, e as visitas leem de lá.

## Desenho 2: perguntar a todos

"Quais salas têm mais de dez pessoas?" Com 50 mil salas, seriam 50 mil objetos acordados e cobrados. Os objetos não formam uma tabela.

A saída é cada sala **avisar** quando muda, e um D1 guardar o resumo:

**O índice fora dos objetos**

```fluxo
A sala muda de 9 para 10 pessoas
O objeto grava o seu estado
O objeto manda um aviso para uma fila
O consumidor atualiza a linha da sala no D1
A tela de busca consulta só o D1
```

## Desenho 3: um objeto por linha

O extremo contrário. Um objeto para cada mensagem do chat cria milhões de bancinhos, e mostrar uma conversa vira mil chamadas. Coisas que mudam **juntas** ficam no **mesmo** objeto.

## Desenho 4: longe de todo mundo

O objeto nasce perto de quem chamou primeiro e não se muda. Se você cria todos num script do seu computador, todos nascem perto de você. Deixe que a primeira pessoa crie, ou dê uma dica:

```js trecho
const sala = env.SALAS.getByName(nome, { locationHint: "sam" });   // América do Sul
```

A dica só vale na primeira chamada de cada objeto.

## O teste das três perguntas

```ramos
Isto pede um Durable Object?
Responda na ordem
Duas pessoas podem mudar a mesma coisa ao mesmo tempo? Não -> D1 ou KV
Um atraso de um minuto faz mal? Não -> KV
Dá para dividir por sala, pedido ou pessoa? Não -> repense o desenho
Sim para as três -> use, com um objeto por pedaço
```

## Quando ele diz overloaded

| Erro | O que fazer |
| --- | --- |
| `overloaded` | **Não tente de novo na hora**: só aumenta a fila. Responda 503 e reveja o desenho |
| `retryable` | Pode tentar de novo, com espera |
| Objeto reiniciado no meio | Tente de novo, com uma chave que evite repetir o efeito |

Depois de um erro, descarte o ramal e chame `getByName` outra vez.

> [!nao] O banco comum também resolve disputa
>
> Um `UPDATE ... WHERE estoque > 0` no [D1](/conceitos/d1-sql-na-borda) já impede vender duas vezes o último item. O objeto passa a valer quando há **conversa**: conexões abertas, prazos, muitas mudanças por segundo na mesma coisa.

> [!atencao] Meça com carga, e não com um clique
>
> Todo desenho funciona com você sozinho. Antes de publicar, rode algumas centenas de pedidos juntos no computador e veja o tempo do **mais lento**. O [projeto dos ingressos](/conceitos/ingressos-desempenho) faz isso passo a passo.
