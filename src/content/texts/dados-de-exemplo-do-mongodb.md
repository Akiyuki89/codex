> [!definicao]
>
> **Dados de exemplo** são fichas inventadas, em boa quantidade, para você treinar buscas, índices e relatórios sem risco.

> [!analogia] Cozinha de mentira
>
> O curso de cozinha tem tomates de sobra para cortar errado. Ninguém aprende a picar no jantar do casamento. Treino pede **muito material e nenhum medo**.

```animacao
cozinha-de-mentira-mongodb
```

## Jeito 1: o botão do Atlas

No [Atlas](/conceitos/banco-gratis-no-atlas), o menu do cluster tem a opção de carregar os *sample datasets*. O mais usado nos tutoriais é o `sample_mflix`, com filmes, comentários e pessoas. Cuidado com o espaço: o conjunto completo ocupa boa parte dos 0,5 GB do plano grátis.

## Jeito 2: gerar no terminal

Este laço cria 1.000 vendas:

```js mongosh
const cidades = ["Santos", "Recife", "Belém"]
const produtos = ["Caneca", "Boné", "Mochila"]
let semente = 7
const sorteia = n => { semente = (semente * 16807) % 2147483647; return semente % n }
const vendas = []
for (let i = 1; i <= 1000; i++) {
  vendas.push({
    _id: i,
    cidade: cidades[sorteia(3)],
    produto: produtos[sorteia(3)],
    valor: 10 + sorteia(190),
    dia: new Date(2026, 0, 1 + sorteia(365))
  })
}
db.vendas.insertMany(vendas).acknowledged
```

E já dá para perguntar:

```js mongosh
db.vendas.countDocuments()
db.vendas.countDocuments({ cidade: "Recife", valor: { $gt: 150 } })
db.vendas.find({}, { _id: 0, dia: 0 }).sort({ valor: -1 }).limit(3)
```

O resultado:

```text resposta
1000
82
[
  { cidade: 'Recife', produto: 'Boné', valor: 199 },
  { cidade: 'Santos', produto: 'Mochila', valor: 199 },
  { cidade: 'Santos', produto: 'Caneca', valor: 199 }
]
```

A função `sorteia` usa uma **semente**: um número de partida. Com a mesma semente, saem sempre os mesmos "sorteios". Assim, o seu resultado de hoje é igual ao de amanhã, e dá para comparar.

## Jeito 3: um arquivo pronto

Muitos sites oferecem dados abertos em JSON ou CSV, como os portais de dados do governo. Baixe e use o [mongoimport](/conceitos/mongoimport-e-mongoexport).

## Quanto criar?

| Para treinar | Quantidade |
| --- | --- |
| Buscas e alterações | Umas 10 fichas, que você confere no olho |
| Agregação e relatórios | Umas 1.000 |
| Índices e desempenho | 100 mil ou mais |

Com 10 fichas, tudo é rápido, e um índice errado passa despercebido. Para nomes e endereços que parecem reais, use uma [biblioteca de dados falsos](/conceitos/dados-falsos-no-mongodb).

> [!nao] Copiar a produção para treinar
>
> Nome, telefone e CPF de clientes no seu notebook são um vazamento esperando acontecer, e um problema com a [LGPD](/conceitos/lgpd-no-mongodb). Gere dados falsos.

> [!atencao] `insertMany` em pedaços
>
> Para um milhão de fichas, guarde de 10 mil em 10 mil. Juntar tudo em uma lista só enche a memória do terminal.
