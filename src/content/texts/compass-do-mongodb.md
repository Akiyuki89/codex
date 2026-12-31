> [!definicao]
>
> **Compass** é o programa oficial, com janelas e botões, para ver e mexer nos dados do MongoDB.

> [!analogia] Aquário
>
> No terminal, você pergunta "quantos peixes há?" e alguém responde. No aquário, você **encosta o nariz no vidro** e vê. Para descobrir se um peixe está estranho, olhar ajuda muito.

```animacao
aquario-mongodb
```

## Primeiros passos

1. Baixe no site oficial. No Windows, ele pode vir junto com o servidor.
2. Clique em **Add new connection**.
3. Cole a [string de conexão](/conceitos/string-de-conexao-do-mongodb). Para o banco do seu computador: `mongodb://localhost:27017`.
4. Clique em **Save & Connect**.

À esquerda aparecem os bancos. Clique em um, depois em uma coleção.

## O que cada aba faz

| Aba | Para quê |
| --- | --- |
| Documents | Ver, filtrar, editar e apagar fichas |
| Aggregations | Montar um [pipeline](/conceitos/pipeline-de-agregacao) vendo cada etapa |
| Schema | Um retrato dos campos: tipos e valores mais comuns |
| Indexes | Ver, criar e esconder [índices](/conceitos/indice-no-mongodb) |
| Validation | Regras de [formato](/conceitos/validacao-com-json-schema-no-mongodb) |

## Filtrar

O campo de filtro aceita o mesmo texto do `find`:

```js filtro
{ preco: { $lt: 100 }, categoria: "cozinha" }
```

O botão de opções abre ordenação, projeção e limite. Uma consulta boa pode virar código: há um botão para **exportar** em várias linguagens.

## Descobrir uma consulta lenta

Escreva o filtro e clique em **Explain**. Ele desenha o caminho que o banco usou e mostra dois números importantes: quantas fichas **olhou** e quantas **devolveu**. Olhou 100 mil para devolver 3? Falta um [índice](/conceitos/explain-no-mongodb).

## Terminal ou janelas?

| Situação | Melhor |
| --- | --- |
| Conhecer um banco novo | Compass |
| Corrigir uma ficha com atenção | Compass |
| Repetir a mesma tarefa todo dia | `mongosh` com um arquivo |
| Trabalhar em um servidor sem tela | `mongosh` |

> [!nao] Editar a produção como se fosse planilha
>
> Um clique no lápis muda o dado **de verdade**, sem revisão e sem desfazer. Para produção, conecte com um [usuário que só lê](/conceitos/usuarios-e-papeis-no-mongodb).

> [!atencao] O retrato usa amostra
>
> A aba Schema olha um pedaço da coleção, e não tudo. Se um campo raro não aparece, ele ainda pode existir.
