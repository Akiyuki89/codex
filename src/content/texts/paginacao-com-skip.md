> [!definicao]
>
> Na **paginação com `skip`**, a página 5 é "pule 80 e traga 20". O banco **lê** as 80 e joga fora.

> [!analogia] Livro sem número de página
>
> "Vá para a página 300." Sem números, você precisa **folhear 299** antes. Para a página 3, tudo bem. Para a 300, cansa.

```animacao
livro-sem-numero-mongodb
```

## O jeito comum

```js mongosh
db.posts.insertMany(Array.from({ length: 20000 }, (_, i) => ({ _id: i + 1, titulo: `post ${i + 1}` }))).acknowledged
const pagina = (n, tamanho = 5) => db.posts.find().sort({ _id: -1 }).skip((n - 1) * tamanho).limit(tamanho)
pagina(1).toArray().map(p => p._id)
pagina(2).toArray().map(p => p._id)
```

O resultado:

```text resposta
[ 20000, 19999, 19998, 19997, 19996 ]
[ 19995, 19994, 19993, 19992, 19991 ]
```

## O que o banco leu

```js mongosh
const leu = n => pagina(n).explain("executionStats").executionStats.totalKeysExamined
leu(1)
leu(100)
leu(4000)
```

O resultado:

```text resposta
5
500
20000
```

As três páginas mostram 5 fichas. A última obrigou o banco a passar por **20 mil**.

## O outro problema: a lista anda

**A pessoa está na página 1 e alguém publica**

```fluxo
Você vê os posts 100, 99, 98, 97 e 96
Nasce o post 101
Você pede a página 2, que pula 5
Agora os 5 primeiros são 101 a 97
O post 96 aparece de novo
```

Se alguém **apaga** um, acontece o contrário: um post some e você nunca o vê.

## Quando ainda serve

| Situação | `skip` serve? |
| --- | --- |
| Lista de até alguns milhares | Sim |
| Painel interno com "ir para a página 7" | Sim |
| Feed que rola sem fim | Não |
| Exportar tudo em pedaços | Não |
| API pública | Não: alguém vai pedir a página um milhão |

Se for usar, ponha um **teto**: nada de página acima de 100.

> [!nao] `skip` sem `sort`
>
> Sem ordem definida, duas páginas podem trazer as mesmas fichas. E o desempate conta: ordene por data **e** `_id`.

> [!atencao] "Página 3 de 4.812"
>
> Para mostrar o total, o banco conta tudo, em cada página. Muita tela vive bem só com "Próxima". Peça 21 itens para mostrar 20: se veio o 21º, existe próxima página.
