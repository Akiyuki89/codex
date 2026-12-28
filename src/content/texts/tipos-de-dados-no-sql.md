> [!definicao]
>
> O **tipo** de uma coluna diz **o que cabe nela**. Uma coluna de número não aceita texto. Uma coluna de data não aceita 30 de fevereiro.

> [!analogia] As formas da caixa de brinquedo
>
> Aquela caixa em que o quadrado só entra no buraco quadrado. O tipo é o **buraco**: a peça errada não passa. Parece chato na hora, mas é o que impede que alguém guarde “doze reais” na coluna de preço.

```animacao
caixa-de-formas
```

## Os que você mais usa

| Para guardar | Tipo | Exemplo |
| --- | --- | --- |
| Número inteiro | `INTEGER` ou `BIGINT` | `42` |
| Dinheiro e valores exatos | `NUMERIC(10, 2)` | `19.90` |
| Medidas científicas | `DOUBLE PRECISION` | `0.000317` |
| Texto | `VARCHAR(n)` ou `TEXT` | `'Caderno'` |
| Sim ou não | `BOOLEAN` | `TRUE` |
| Só a data | `DATE` | `'2026-12-27'` |
| Data e hora | `TIMESTAMP` | `'2026-12-27 14:30'` |

Em `NUMERIC(10, 2)`, o 10 é o total de algarismos, e o 2, quantos ficam depois da vírgula. O maior valor é 99.999.999,99.

## Dinheiro nunca é FLOAT

Os tipos `FLOAT` e `DOUBLE PRECISION` guardam **aproximações**. É rápido e bom para física, e péssimo para troco:

```sql
SELECT 0.1::double precision + 0.2::double precision AS com_float,
       0.1::numeric + 0.2::numeric AS com_numeric;
```

| com_float | com_numeric |
| --- | --- |
| 0.30000000000000004 | 0.3 |

Aquele `4` lá no fim é pequeno. Some um milhão de vendas e o caixa não fecha.

## Número que não é número

Pergunte: **faz sentido somar?** Se não faz, é texto.

> [!sim] Texto
>
> CPF, CEP, telefone, número do cartão, código de barras. O CEP `01310-100` começa com zero.

> [!nao] Inteiro
>
> Guardado como número, o CEP vira `1310100` e o zero some para sempre.

## O banco reclama, e isso é bom

```sql
INSERT INTO produtos (nome, preco) VALUES ('Borracha', 'dois reais');
```

```text
ERROR: invalid input syntax for type numeric: "dois reais"
```

```sql
SELECT DATE '2026-02-30';
```

```text
ERROR: date/time field value out of range: "2026-02-30"
```

O erro aparece **na hora em que o dado errado tenta entrar**. Sem o tipo, ele só apareceria meses depois, num relatório.

## Inteiro dividido por inteiro

Uma pegadinha clássica: dividir dois inteiros dá um inteiro.

```sql
SELECT 7 / 2 AS inteiro, 7 / 2.0 AS decimal;
```

| inteiro | decimal |
| --- | --- |
| 3 | 3.5000000000000000 |

Basta que **um** dos dois tenha casa decimal para a conta sair certa.

> [!atencao] Escolha pensando no futuro
>
> `INTEGER` vai até 2.147.483.647. Parece muito, mas uma tabela de eventos chega lá. Para identificadores de tabelas que crescem sem parar, use `BIGINT` desde o começo. Trocar depois, com o sistema no ar, dá trabalho.
