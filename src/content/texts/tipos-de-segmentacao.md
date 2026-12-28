> [!definicao]
>
> **Segmentação** é escolher **quem vê o anúncio, onde e em que momento**. Ela serve para gastar com quem tem chance real de se interessar.

> [!analogia] O vendedor de guarda-chuva
>
> Ele pode procurar “homens de 30 a 45 anos que gostam de chuva”. Ou pode ficar **na saída do metrô quando começa a pingar**. A segunda ideia não sabe o nome de ninguém, e vende tudo. Às vezes o **momento** diz mais do que a pessoa. Outras vezes, ele lembra que a dona Célia perdeu o dela ontem. Aí a **história** ganha dos dois.

```animacao
vendedor-de-guarda-chuva-trafego
```

## Os cinco tipos

| Tipo | Pergunta | Exemplo da Grão Cedo |
| --- | --- | --- |
| **Contexto** | O que a pessoa está vendo ou buscando agora? | Busca por “coador de pano” |
| **Perfil** | Quem é, onde mora, que língua fala? | Adultos na área de entrega |
| **Interesse** | Do que costuma gostar? | Cozinha e café especial |
| **Relação** | O que já fez com a gente? | Visitou o kit e não comprou |
| **Técnico** | Com que aparelho, sistema, conexão? | Aplicativo só para Android |

Os da linha **relação** usam os seus próprios dados. São os mais precisos e também os menores. Eles têm artigos só deles: [jornada](/conceitos/segmentacao-por-comportamento-e-jornada), [valor](/conceitos/segmentacao-rfm) e [listas](/conceitos/publicos-personalizados-e-semelhantes).

## Cruzar filtros encolhe rápido

```js cruzar.mjs
let pessoas = 1_000_000
const filtros = [
  ['mora na área de entrega', 0.4],
  ['tem de 25 a 45 anos', 0.45],
  ['gosta de café', 0.3],
  ['usa Android novo', 0.35],
  ['comprou on-line no mês', 0.25],
]
for (const [nome, parte] of filtros) {
  pessoas = Math.round(pessoas * parte)
  console.log(nome.padEnd(24), pessoas.toLocaleString('pt-BR').padStart(8))
}
```

```bash
node cruzar.mjs
```

```text
mora na área de entrega   400.000
tem de 25 a 45 anos       180.000
gosta de café              54.000
usa Android novo           18.900
comprou on-line no mês      4.725
```

*Números de exemplo.* Cinco filtros razoáveis, e um milhão virou uma vila. Com pouca gente, a [frequência](/conceitos/metricas-de-anuncios) dispara, o leilão encarece e o sistema não aprende.

Repare também **qual** filtro doeu mais. “Usa Android novo” cortou dois terços. Ele importa mesmo para vender coador?

## Amplo ou estreito?

As plataformas sociais hoje trabalham bem com público **amplo**: você dá o objetivo e bons [eventos de conversão](/conceitos/eventos-de-conversao), e o sistema procura. O interesse que você marcou vira, em vários casos, **sugestão**, e não cerca.

| Situação | Comece com |
| --- | --- |
| Produto comum, conversões chegando | Amplo, com idade e local certos |
| Produto muito específico | Contexto ou lista própria |
| Venda para empresas | Cargo e setor, em [plataformas profissionais](/conceitos/linkedin-ads) |
| Verba pequena | Busca com intenção clara |

Limites que **precisam** ser firmes, como idade legal e área de entrega, ficam nas configurações obrigatórias da campanha, e não nas sugestões.

## A mensagem também segmenta

“Café em grão para quem mói em casa” afasta quem quer cápsula, sem nenhum filtro. No público amplo, o **criativo** faz boa parte da seleção.

## Vale separar um público?

```ramos
A mensagem, a oferta ou o lance seriam diferentes?
Sim, e há gente suficiente: separe.
Sim, mas é pouca gente: junte com o mais parecido.
Não: é o mesmo público, com nome novo.
```

## Quando usar

> [!sim] Exclusões, sempre
>
> Quem já comprou sai da campanha de primeira compra. Costuma render mais do que qualquer filtro de interesse.

> [!nao] Um conjunto para cada detalhe
>
> Dez públicos de cem reais aprendem menos do que dois de quinhentos.

## O erro mais comum

Segmentar pelo **cliente que você imagina**. A loja jurava vender para jovens baristas. O banco mostrou que metade era presente de Dia das Mães. Olhe os pedidos antes de montar o público.

> [!atencao] Poder não é dever
>
> Alguns filtros são ilegais, proibidos ou cruéis, mesmo quando dão resultado. A fronteira está em [segmentação responsável](/conceitos/segmentacao-responsavel).
