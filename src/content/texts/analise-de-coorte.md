> [!definicao]
>
> Uma **coorte** é um grupo de clientes que **começou no mesmo período**. A análise acompanha cada grupo e compara todos **na mesma idade**: um mês depois, dois meses depois.

> [!analogia] As safras do vinho
>
> O produtor não mistura todos os anos no mesmo barril para perguntar “o meu vinho é bom?”. Ele guarda **por safra**. Prova a de 2023 e a de 2024 com **a mesma idade**. Só assim descobre que plantou mais e colheu pior. E ninguém abre a garrafa deste ano para reclamar que **não envelheceu**.

```animacao
safras-do-vinho-trafego
```

## O que a média esconde

A loja dobrou os clientes novos. A receita subiu, todos comemoraram. Só que os clientes novos **voltam menos**. A média geral demora meses para mostrar, porque os antigos seguram o número. A coorte mostra no mês seguinte.

## Em SQL

```js coorte.mjs
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec('CREATE TABLE pedidos (cliente TEXT, mes INTEGER, margem INTEGER)')
const novo = db.prepare('INSERT INTO pedidos VALUES (?, ?, 120)')
// safra: mês de entrada, clientes e quantos voltaram em cada mês seguinte
for (const [mes, clientes, voltas] of [[8, 10, [3, 4, 3]], [9, 20, [3, 3]], [10, 40, [4]], [11, 50, []]]) {
  for (let i = 0; i < clientes; i++) novo.run(`${mes}-${i}`, mes)
  voltas.forEach((quantos, n) => { for (let i = 0; i < quantos; i++) novo.run(`${mes}-${i}`, mes + n + 1) })
}

const linhas = db.prepare(`
  WITH primeira AS (SELECT cliente, MIN(mes) AS safra FROM pedidos GROUP BY cliente),
  tamanho AS (SELECT safra, COUNT(*) AS clientes FROM primeira GROUP BY safra),
  por_idade AS (
    SELECT safra, mes - safra AS idade, SUM(margem) AS margem
    FROM pedidos JOIN primeira USING (cliente) GROUP BY safra, idade
  )
  SELECT safra, clientes, idade,
         SUM(margem) OVER (PARTITION BY safra ORDER BY idade) / clientes AS acumulado
  FROM por_idade JOIN tamanho USING (safra) ORDER BY safra, idade
`).all()

const nomes = { 8: 'ago', 9: 'set', 10: 'out', 11: 'nov' }
console.log('safra  clientes  mês 0  mês 1  mês 2  mês 3')
for (const [safra, grupo] of Map.groupBy(linhas, (l) => l.safra)) {
  const celulas = [0, 1, 2, 3].map((i) => String(grupo.find((l) => l.idade === i)?.acumulado ?? '·').padEnd(6))
  console.log(nomes[safra].padEnd(6), String(grupo[0].clientes).padEnd(9), celulas.join(' ').trimEnd())
}
```

```bash
node coorte.mjs
```

```text
safra  clientes  mês 0  mês 1  mês 2  mês 3
ago    10        120    156    204    240
set    20        120    138    156    ·
out    40        120    132    ·      ·
nov    50        120    ·      ·      ·
```

*Números de exemplo: margem acumulada por cliente, em reais.* Leia de dois jeitos:

- **Na linha:** como a turma amadurece. A de agosto foi de 120 a 240.
- **Na coluna:** turmas na mesma idade. No mês 1, **156, 138, 132**. Entra mais gente, e cada pessoa vale menos.

Com [CAC](/conceitos/cpa-e-cac) de R$ 150, agosto se pagou no mês 1 e setembro no mês 2. Outubro ainda não se pagou.

## O ponto não é zero

O `·` quer dizer **ainda não aconteceu**. Trocar por zero faria novembro parecer um desastre. Dezembro ficou fora porque o mês **não terminou**. Um mês pela metade é a causa mais comum de susto em reunião.

Num caso real, há um segundo cuidado: um mês em que **ninguém** da turma voltou também não gera linha. Aí o valor certo é repetir o acumulado anterior.

## Investigar uma turma ruim

| Mudou nesse mês? | Compare |
| --- | --- |
| Canal ou campanha | Coorte **por origem** |
| Oferta | Quem entrou com cupom e sem |
| Produto | Pelo primeiro item comprado |
| Época | Mesma época do ano passado |

A segunda linha explica muita coisa. Quem entrou por 50% de desconto costuma esperar os próximos 50%.

## Quando usar

> [!sim] Assinatura e compra repetida
>
> É a base para estimar o [LTV](/conceitos/ltv-e-payback) com dados, e não com esperança.

> [!sim] Depois de mudar de canal ou aumentar a verba
>
> Mostra se veio volume ou cliente.

> [!nao] Turmas de cinco pessoas
>
> Uma compra muda tudo. Junte por trimestre.

## O erro mais comum

Comparar a turma de janeiro **com um ano** e a de novembro **com um mês**, e concluir que os clientes pioraram. A mais velha teve mais tempo. Mesma idade, sempre.

> [!atencao] Congele a entrada
>
> A safra é a **primeira** compra, para sempre. Se um cliente antigo volta em dezembro, ele é da safra antiga. Se virar “novo de dezembro”, a campanha ganha um cliente que você já tinha.
