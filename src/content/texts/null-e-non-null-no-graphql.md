> [!definicao]
>
> Um campo `!` prometeu **nunca** ser nulo. Quando falha, ele não pode quebrar a promessa. Então o nulo **sobe** para o objeto de cima, e continua subindo até achar um campo que aceite `null`.

> [!analogia] O fusível
>
> Um curto na tomada da sala desliga o circuito da sala. Se não houver fusível ali, cai o da **casa toda**. Campos sem `!` são os fusíveis.

## Vendo o nulo subir

```animacao
o-null-que-sobe
```

Com `livro: Livro` e, dentro dele, `preco: Float!`, uma falha no preço devolve:

```json
{ "data": { "categorias": ["Romance"], "livro": null } }
```

O livro inteiro sumiu, com o título que tinha dado certo. Mas `categorias` se salvou.

## E em listas

| Tipo da lista | Um item falha |
| --- | --- |
| `[Livro]` | Só aquele item vira `null` |
| `[Livro!]` | A **lista** vira `null` |
| `[Livro!]!` | Sobe mais um nível, e pode levar **tudo** |

Se nada no caminho aceita nulo, volta `"data": null`.

## Como escolher

| Use `!` | Deixe nulo |
| --- | --- |
| `id`, `criadoEm` | O que vem de **outro serviço** |
| Colunas `NOT NULL` da mesma linha | O que depende de **permissão** |
| Listas da própria tabela | O que é **calculado** e pode falhar |

> [!sim] Coloque fusíveis
>
> Deixe **sem** `!` os campos que ligam a outro sistema, como `recomendacoes: [Livro!]`. Se ele cair, a página continua.
