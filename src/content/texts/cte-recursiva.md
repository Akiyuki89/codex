> [!definicao]
>
> Uma **CTE recursiva** usa **o próprio resultado** para continuar. É como se percorrem árvores no SQL: categorias, organogramas, comentários e respostas.

> [!analogia] A árvore genealógica
>
> Comece pela bisavó. Pergunte: “quem são os filhos dela?”. Anote. Para cada um, a **mesma pergunta**. E de novo. Quando ninguém mais tiver filhos, acabou. Você não precisou saber quantas gerações havia.

```animacao
arvore-genealogica
```

## O molde

```sql
WITH RECURSIVE equipe AS (
  -- 1. o ponto de partida
  SELECT id, nome, chefe_id, 0 AS nivel
  FROM funcionarios
  WHERE chefe_id IS NULL

  UNION ALL

  -- 2. o passo que se repete
  SELECT f.id, f.nome, f.chefe_id, e.nivel + 1
  FROM funcionarios f
  JOIN equipe e ON f.chefe_id = e.id
)
SELECT nivel, nome FROM equipe ORDER BY nivel, nome;
```

| nivel | nome |
| --- | --- |
| 0 | Rita |
| 1 | Leo |
| 1 | Nina |
| 2 | Otto |
| 2 | Paula |
| 2 | Quim |
| 2 | Sara |

## Rodada por rodada

| Rodada | Pergunta | Entra |
| --- | --- | --- |
| 0 | Quem não tem chefe? | Rita |
| 1 | Quem responde à Rita? | Leo e Nina |
| 2 | Quem responde ao Leo ou à Nina? | Otto, Paula, Quim e Sara |
| 3 | Quem responde a esses quatro? | Ninguém. **Fim** |

## Mostrar o caminho

Guarde o trajeto num texto, e a árvore aparece:

```sql
WITH RECURSIVE arvore AS (
  SELECT id, nome AS caminho FROM categorias WHERE categoria_pai_id IS NULL
  UNION ALL
  SELECT c.id, a.caminho || ' > ' || c.nome
  FROM categorias c
  JOIN arvore a ON c.categoria_pai_id = a.id
)
SELECT caminho FROM arvore ORDER BY caminho;
```

| caminho |
| --- |
| Mochilas |
| Papelaria |
| Papelaria > Cadernos |
| Papelaria > Escrita |
| Papelaria > Escrita > Canetas |

É a trilha que toda loja mostra no alto da página.

## Tudo o que está dentro de uma categoria

Produtos de “Papelaria”, incluindo subcategorias de qualquer profundidade:

```sql
WITH RECURSIVE dentro AS (
  SELECT id FROM categorias WHERE nome = 'Papelaria'
  UNION ALL
  SELECT c.id FROM categorias c JOIN dentro d ON c.categoria_pai_id = d.id
)
SELECT nome FROM produtos WHERE categoria_id IN (SELECT id FROM dentro) ORDER BY nome;
```

| nome |
| --- |
| Agenda 2027 |
| Caderno |
| Caneta azul |
| Estojo |
| Lápis |

## O laço sem fim

E se alguém gravar, por engano, que a Rita responde à Sara? A Sara responde à Nina, que responde à Rita… A consulta dá voltas para sempre. Proteções:

- **`UNION` no lugar de `UNION ALL`** — descarta linha repetida e, se só o `id` está na lista, isso já basta.
- **Um limite** — `WHERE e.nivel < 20` no passo.
- **`CYCLE id SET repetiu USING caminho`** — o recurso do padrão, no PostgreSQL 14 ou mais novo.

> [!atencao] Nem todo banco escreve igual
>
> O PostgreSQL, o MySQL 8 e o SQLite usam `WITH RECURSIVE`. O SQL Server e o Oracle escrevem só `WITH`.
