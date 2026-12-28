> [!definicao]
>
> **RFM** separa clientes com três perguntas: **R**ecência (há quanto tempo comprou?), **F**requência (quantas vezes?) e valor **M**onetário (quanto deixou?).

> [!analogia] A turma do churrasco
>
> Quem **veio no último**? Quem **vem sempre**? Quem **traz a carne**, e quem traz um saco de gelo? Com essas três perguntas, você sabe a quem ligar primeiro. O Beto vinha todo mês, trazia picanha e faz quatro meses que não aparece. **Não mande convite automático ao Beto. Telefone.**

```animacao
turma-do-churrasco-trafego
```

## Em SQL

O banco de pedidos já tem tudo. Aqui, com o SQLite que vem no Node:

```js rfm.mjs
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec('CREATE TABLE pedidos (cliente TEXT, dia TEXT, margem_centavos INTEGER, status TEXT)')
const novo = db.prepare('INSERT INTO pedidos VALUES (?, ?, ?, ?)')
const pedir = (cliente, dias, margem, status = 'pago') => dias.forEach((d) => novo.run(cliente, d, margem, status))
pedir('Ana', ['2026-08-10', '2026-09-12', '2026-10-15', '2026-12-18'], 12_000)
pedir('Beto', ['2026-03-01', '2026-04-02', '2026-05-05', '2026-06-08', '2026-08-01'], 20_000)
pedir('Caio', ['2026-12-20'], 9_000)
pedir('Duda', ['2026-02-10'], 5_000)
pedir('Duda', ['2026-12-22'], 90_000, 'devolvido')

const linhas = db.prepare(`
  WITH base AS (
    SELECT cliente,
           CAST(julianday('2026-12-27') - julianday(MAX(dia)) AS INTEGER) AS recencia,
           COUNT(*) AS frequencia,
           SUM(margem_centavos) / 100 AS valor
    FROM pedidos WHERE status = 'pago'
    GROUP BY cliente
  )
  SELECT *, CASE
    WHEN recencia <= 45 AND frequencia >= 3 THEN 'fiel'
    WHEN recencia <= 45 THEN 'novo'
    WHEN frequencia >= 3 OR valor >= 500 THEN 'trazer de volta'
    ELSE 'adormecido'
  END AS grupo
  FROM base ORDER BY valor DESC
`).all()

for (const l of linhas) console.log(l.cliente.padEnd(5), `R ${l.recencia}d`.padEnd(7), `F ${l.frequencia}`, `M ${l.valor}`.padEnd(7), l.grupo)
```

```bash
node rfm.mjs
```

```text
Beto  R 148d  F 5 M 1000  trazer de volta
Ana   R 9d    F 4 M 480   fiel
Caio  R 7d    F 1 M 90    novo
Duda  R 320d  F 1 M 50    adormecido
```

Duda fez um pedido enorme na semana passada e **devolveu**. Sem o `WHERE status = 'pago'`, ela apareceria como a cliente recente mais valiosa.

O **M** aqui é a **margem**, e não a receita. Quem compra muito só com cupom pode valer menos do que parece.

## O que fazer com cada grupo

| Grupo | Ação | Evite |
| --- | --- | --- |
| **Fiel** | Novidade antes dos outros, pedir indicação | Desconto que ele não pediu |
| **Novo** | Ensinar a usar, segunda compra | Oferta do item que acabou de comprar |
| **Trazer de volta** | Perguntar o que houve, contato pessoal | “Sentimos sua falta” a cada três dias |
| **Adormecido** | Uma tentativa por ano, barata | Gastar anúncio caro |

## Como escolher os cortes

Olhe o **intervalo normal** entre compras. Café acaba em um mês, então 45 dias sem comprar já é sinal. Um colchão dura dez anos, e a mesma régua diria que todo mundo sumiu.

Com milhares de clientes, dá para cortar em partes iguais, com `NTILE(5)` das [funções de janela](/conceitos/window-functions). Cada cliente recebe notas de 1 a 5. O cuidado: partes iguais criam um “melhor grupo” **mesmo quando todos vão mal**.

## Levar aos anúncios

> [!sim] Os fiéis viram semente de público parecido
>
> Melhor do que a lista inteira, que mistura quem deu prejuízo.

> [!sim] Os fiéis saem da campanha de primeira compra
>
> Você para de pagar por quem viria de qualquer jeito.

> [!nao] Usar RFM com vinte clientes
>
> Ligue para eles. São vinte.

## O erro mais comum

Fazer a análise uma vez e guardar a planilha. O grupo muda **todo dia**: o fiel de março é o sumido de agosto. Recalcule sozinho, uma vez por semana, e avise quando alguém importante **trocar de grupo**.

> [!atencao] RFM olha para trás
>
> Ele descreve o que houve. Para estimar o que cada cliente ainda pode render, veja [LTV](/conceitos/ltv-e-payback). Para saber se os clientes de hoje são melhores do que os do ano passado, veja [coorte](/conceitos/analise-de-coorte).
