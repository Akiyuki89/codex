> [!definicao]
>
> Em uma **coleção agrupada** (*clustered*), as fichas são guardadas já em ordem de `_id`. Não existe um índice separado para ele: a coleção **é** o índice.

> [!analogia] Dicionário e livro com índice
>
> No livro, você olha o índice no fim, acha a página e **vai até lá**: dois passos. No dicionário, as palavras já estão em ordem. Você abre na letra certa e a definição está ali.

```animacao
dicionario-ou-livro-mongodb
```

## Criar

```js mongosh
db.createCollection("pedidos", {
  clusteredIndex: { key: { _id: 1 }, unique: true, name: "por_id" }
}).ok
db.pedidos.getIndexes()
```

O resultado:

```text resposta
[
  {
    v: 2,
    key: { _id: 1 },
    name: 'por_id',
    unique: true,
    clustered: true
  }
]
```

Repare no `clustered: true`. A chave é sempre o `_id`.

## A busca

```js mongosh
db.pedidos.insertMany(Array.from({ length: 1000 }, (_, i) => ({ _id: i + 1, valor: i }))).acknowledged
db.pedidos.find({ _id: { $gte: 100, $lt: 110 } }).explain("executionStats").executionStats.executionStages.stage
```

O resultado:

```text resposta
CLUSTERED_IXSCAN
```

`CLUSTERED_IXSCAN` diz: "fui direto ao pedaço certo". Na coleção comum, seriam duas etapas: olhar o índice e depois [buscar a ficha](/conceitos/ixscan-e-collscan).

## O que se ganha

| | Comum | Agrupada |
| --- | --- | --- |
| Achar por `_id` | Índice, depois a ficha | Direto |
| Faixa de `_id` | Várias idas ao disco | Fichas vizinhas |
| Espaço | Fichas + índice do `_id` | Só as fichas |
| Outros índices | Menores | Maiores, porque carregam o `_id` |

## Um bom uso

Fichas que nascem em ordem e são lidas por faixa: registros por hora, mensagens, eventos. Um `_id` que comece pela data deixa o dia inteiro em um lugar só.

Você também pode pedir que elas **expirem**: com `expireAfterSeconds` na criação e uma data no `_id`, as velhas somem, sem um índice TTL separado.

```ramos
A maioria das buscas é por _id ou por faixa de _id?
Sim, e o _id cresce com o tempo -> Agrupada pode ajudar
Não, busco por outros campos -> Coleção comum
Não sei -> Coleção comum; meça antes de mudar
```

> [!nao] `_id` grande em coleção agrupada
>
> Cada um dos outros índices guarda uma cópia do `_id` para apontar a ficha. Um `_id` de 100 letras engorda todos eles. Use um valor curto.

> [!atencao] Não dá para mudar depois
>
> A escolha é feita ao criar. Para transformar uma coleção comum, você cria outra e [copia as fichas](/conceitos/merge-e-out).
