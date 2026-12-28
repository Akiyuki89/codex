> [!definicao]
>
> Toda consulta é rápida com dez linhas. Estes são os hábitos que a mantêm rápida com **dez milhões**.

> [!analogia] Mudança de casa
>
> Levar a casa **uma colher por viagem** funciona, e leva um ano. Levar também o que você ia jogar fora enche o caminhão. O segredo da mudança é o do SQL: **menos viagens** e **só o que interessa**.

```animacao
mudanca-de-casa
```

## Menos viagens

> [!nao] Uma consulta por item
>
> Buscar 100 pedidos e, dentro de um laço, buscar o cliente de cada um: **101** idas ao banco.

> [!sim] Uma consulta para todos
>
> Um `JOIN`, ou `WHERE id IN (...)` com a lista: **uma** ida.

Esse é o famoso problema das [consultas N+1](/conceitos/consultas-n-mais-1), o campeão de lentidão em sistemas de verdade.

## Menos carga

- **Colunas** — liste as que vai usar, em vez de `*`.
- **Linhas** — filtre no banco, e ponha sempre um `LIMIT` em listas.
- **Cedo** — o que puder ir no `WHERE` não deixe para o `HAVING`.

## Caminho livre para o índice

- Deixe a coluna **sozinha** na comparação: `dia >= '2026-01-01'`, e não `extract(year FROM dia) = 2026`.
- Compare tipos **iguais**.
- Índice nas colunas de `JOIN` e nas de `WHERE` mais usadas.

## Gravações em lote

| Mil linhas | Idas ao banco |
| --- | --- |
| Mil `INSERT`, um por vez | 1.000 |
| Um `INSERT` com mil linhas | 1 |
| [COPY](/conceitos/copy-no-postgresql), para milhões | 1, e mais rápido ainda |

## Meça, não adivinhe

**A ordem certa**

```fluxo
Descobrir qual consulta pesa
Ver o plano com EXPLAIN ANALYZE
Mudar uma coisa
Medir de novo
```

Mudou três coisas de uma vez e melhorou? Você não sabe qual delas ajudou, nem qual atrapalhou.

## Antes de subir para produção

- [ ] Testei com uma quantidade de linhas parecida com a real
- [ ] Vi o plano, e não há leitura da tabela inteira para devolver poucas linhas
- [ ] A lista tem `LIMIT` e uma ordem que não empata
- [ ] Não há consulta dentro de laço no código
- [ ] Os valores vão por parâmetro
- [ ] Quem ler daqui a um ano vai entender

> [!atencao] Clareza primeiro
>
> Trocar `IN` por `EXISTS` “porque é mais rápido” quase nunca muda algo nos bancos atuais. O que muda é ler **menos dados**. Escreva claro, meça, e só complique com um número na mão.
