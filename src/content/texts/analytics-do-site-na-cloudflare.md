> [!definicao]
>
> O **Analytics** do domínio são os gráficos que a Cloudflare monta com **tudo o que passou pela rede dela** até o seu site: quantos pedidos, de quais países, quantos saíram do cache, quantos deram erro. Não precisa instalar nada na página.

> [!analogia] O contador da rodovia
>
> Aquele cabo no asfalto conta **todo eixo** que passa: carro, caminhão, ônibus vazio. Ele não sabe quem dirigia nem se a viagem valeu a pena. Serve para dizer se a estrada está cheia. O analytics da rede é esse cabo.

```animacao
contador-da-rodovia-cloudflare
```

## Três palavras que confundem

- **Pedido**: cada arquivo pedido. Foto, fonte, estilo, tudo conta.
- **Página vista**: um pedido que devolveu uma página HTML com sucesso.
- **Visita**: uma página vista de quem **chegou de fora**, vindo de outro site ou direto. Clicar por dentro não soma outra visita.

Veja a diferença num registro pequeno, inventado:

```js conta.mjs
// [página ou arquivo, tipo, de onde veio, quem]
const passou = [
  ["/", "html", "google.com", "pessoa"],
  ["/estilo.css", "css", "loja.exemplo.com.br", "pessoa"],
  ["/logo.svg", "svg", "loja.exemplo.com.br", "pessoa"],
  ["/banner.webp", "webp", "loja.exemplo.com.br", "pessoa"],
  ["/bolos", "html", "loja.exemplo.com.br", "pessoa"],
  ["/bolos.webp", "webp", "loja.exemplo.com.br", "pessoa"],
  ["/", "html", "", "robô de busca"],
  ["/robots.txt", "txt", "", "robô de busca"],
];
const paginas = passou.filter(([, tipo]) => tipo === "html");
const visitas = paginas.filter(([, , veioDe]) => veioDe !== "loja.exemplo.com.br");

console.log("pedidos       :", passou.length);
console.log("páginas vistas:", paginas.length);
console.log("visitas       :", visitas.length);
console.log("pessoas       :", new Set(visitas.map((v) => v[3])).has("pessoa") ? 1 : 0);
```

```text oito pedidos, uma pessoa
pedidos       : 8
páginas vistas: 3
visitas       : 2
pessoas       : 1
```

Uma pessoa abriu duas páginas. O gráfico de pedidos diz oito. Nenhum número está errado; cada um responde a uma pergunta.

## Por que não bate com o Google Analytics

O Google conta com um **programa que roda no navegador**. A Cloudflare conta **na rede**. Por isso:

| Situação | Cloudflare | Google Analytics |
| --- | --- | --- |
| Robô que não roda JavaScript | conta | não conta |
| Visitante com bloqueador | conta | não conta |
| Ataque barrado | conta, como ameaça | não conta |
| Registro com nuvem cinza | não vê | conta |

A Cloudflare quase sempre mostra **mais**. Para saber o que pessoas fazem na página, use o [Web Analytics](/conceitos/web-analytics-da-cloudflare), que mede no navegador.

## Onde olhar primeiro

No painel, escolha o domínio e abra **Analytics**. Em dezembro de 2026, as abas eram pedidos, visitantes, desempenho, segurança, cache, origem, DNS e regras. Todo plano vê pelo menos os últimos 30 dias.

```ramos
O que você quer saber?
O site está mais lento -> Desempenho e Origem
A conta do servidor subiu -> Cache
Tem gente reclamando de erro -> Origem, códigos 5xx
Um pico estranho de tráfego -> Segurança e Visitantes
```

O mapa de países usa o endereço IP de quem pediu. Uma VPN muda o país.

## Leia proporções

"Mil erros" assusta. Em um milhão de pedidos, são 0,1%. Em dois mil, metade do site caiu. Antes de se preocupar, divida.

Uma boa rotina de cinco minutos por semana:

1. **Cache**: a parte servida pela borda caiu? Talvez um deploy tenha mudado os cabeçalhos.
2. **Erros 5xx**: subiram em relação à semana passada?
3. **Páginas mais pedidas**: tem algum endereço que você não reconhece?
4. **Países**: o pico veio de onde você tem clientes?

> [!nao] Amostra
>
> Em volume alto, a Cloudflare calcula a partir de uma **amostra** dos dados e mostra uma estimativa. Para tendência, serve bem. Para cobrar cliente ou fechar conta, não use. O consumo cobrado fica na tela de faturamento.

## Quando não aparece nada

- Domínio recém-chegado no plano grátis pode levar **até 24 horas** para mostrar dados.
- Se a nuvem do registro está **cinza**, o tráfego não passa pela rede, e não há o que contar.
- Bloqueador de anúncios no **seu** navegador pode esconder o gráfico.

Você também pode montar um painel só seu, em **Custom dashboards**, com os gráficos que interessam.

> [!atencao] O cabo na estrada
>
> Use para tendência, proporção e susto. Para entender gente, meça no navegador.
