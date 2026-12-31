> [!definicao]
>
> Uma consulta é **coberta** quando o índice tem **todos** os campos do filtro e da resposta. O banco nem abre as fichas.

> [!analogia] Telefone na própria lista
>
> Se a agenda mostra nome **e telefone**, você liga na hora. Se mostra só o nome e "ver ficha 312", você levanta e vai ao arquivo. Uma vez, tudo bem. Trezentas vezes, cansa.

```animacao
telefone-na-lista-mongodb
```

## Uma consulta coberta

```js mongosh
db.pessoas.insertMany(Array.from({ length: 5000 }, (_, i) => ({
  nome: `Pessoa ${i}`, cidade: ["Santos", "Recife"][i % 2], fone: `9${i}`, bio: "texto ".repeat(200)
}))).acknowledged
db.pessoas.createIndex({ cidade: 1, nome: 1, fone: 1 })

const medir = (filtro, campos) => {
  const e = db.pessoas.find(filtro, campos).explain("executionStats").executionStats
  return `devolveu ${e.nReturned}, abriu ${e.totalDocsExamined} fichas`
}
medir({ cidade: "Santos" }, { _id: 0, nome: 1, fone: 1 })
medir({ cidade: "Santos" }, { nome: 1, fone: 1 })
medir({ cidade: "Santos" }, { _id: 0, nome: 1, bio: 1 })
```

O resultado:

```text resposta
devolveu 2500, abriu 0 fichas
devolveu 2500, abriu 2500 fichas
devolveu 2500, abriu 2500 fichas
```

- **Zero** fichas abertas: tudo veio do índice.
- Esqueceu o `_id: 0`: abriu 2.500 fichas só por causa dele.
- Pediu `bio`, que não está no índice: idem.

## As condições

| Precisa | Por quê |
| --- | --- |
| Todos os campos do filtro no índice | Para decidir sem a ficha |
| Todos os campos da resposta no índice | Para responder sem a ficha |
| `_id: 0`, ou `_id` no índice | Ele vem por padrão |
| Nenhum campo pedido ser lista | O índice guarda os itens soltos |

## Onde vale a pena

- Sugestões enquanto a pessoa digita: só o nome.
- Conferir se algo existe.
- Contagens e listas muito acessadas, com fichas grandes.

Com fichas pequenas e poucos resultados, a diferença some.

## Engordar o índice só para cobrir?

```ramos
Quantos campos faltam?
Um campo curto, em uma tela muito usada -> Pode valer
Vários campos, ou um texto longo -> Não, o índice vira uma cópia
O campo muda toda hora -> Não, cada mudança mexe no índice
```

> [!nao] Projeção não é cobertura
>
> `{ nome: 1 }` diminui o que **viaja** pela rede. Mas, se o banco precisou abrir a ficha, o trabalho no disco foi o mesmo. Só o `totalDocsExamined: 0` confirma.

> [!atencao] Contar pode ser coberto
>
> `countDocuments({ cidade: "Santos" })`, com índice em `cidade`, conta as entradas da lista sem abrir as fichas.
