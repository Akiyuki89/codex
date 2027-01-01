> [!definicao]
>
> Este caso arruma uma função antiga **sem mudar o que ela faz**. O nome disso é **refatorar**. A rede de segurança é um teste que **fotografa** o comportamento atual, inclusive o que parecer estranho.

> [!analogia] Trocar o piso com a loja aberta
>
> Dá para trocar o piso sem fechar a loja: **uma fileira por dia**, e à noite todas as prateleiras voltam ao lugar. Antes de começar, alguém tira uma **foto** de cada corredor. Quem arranca tudo no sábado descobre no domingo que ninguém lembra onde ficava o café.

```animacao
piso-com-a-loja-aberta-sonar
```

## O paciente

```js src/mao-de-obra.js
export function maoDeObra(o) {
  var v = 0
  if (o != null) {
    if (o.tipo == 'freio') {
      if (o.horas > 0) {
        v = o.horas * 120
      }
    } else if (o.tipo == 'motor') {
      if (o.horas > 0) {
        v = o.horas * 200
      }
    } else {
      if (o.horas > 0) {
        v = o.horas * 90
      }
    }
    if (o.urgente == true) {
      v = v + v * 0.3
    }
    if (o.antigo == true) {
      if (v > 500) {
        v = v - v * 0.1
      }
    }
  }
  return v
}
```

```text antes
violations = 5
cognitive_complexity = 21
complexity = 10
sqale_index = 31
```

## Passo 1: a fotografia

Não decida o que é certo. Gere muitas combinações e guarde o que a função responde **hoje**:

```js foto.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { maoDeObra } from './src/mao-de-obra.js'

const casos = [null]
for (const tipo of ['freio', 'motor', 'pintura', undefined])
  for (const horas of [-1, 0, 1, 2.5, 5])
    for (const urgente of [true, false, undefined])
      for (const antigo of [true, false, undefined])
        casos.push({ tipo, horas, urgente, antigo })

const hoje = JSON.stringify(casos.map(maoDeObra))
if (!existsSync('foto.json')) writeFileSync('foto.json', hoje)
const igual = readFileSync('foto.json', 'utf8') === hoje
console.log(`${casos.length} casos: ${igual ? 'tudo igual' : 'MUDOU'}`)
process.exit(igual ? 0 : 1)
```

```bash
node foto.mjs
```

```text saída
181 casos: tudo igual
```

## Passo 2: a decisão vira tabela

Três blocos iguais, que só mudam o preço. O preço é um **dado**:

```js src/mao-de-obra.js
const PRECO_DA_HORA = { freio: 120, motor: 200 }
const OUTROS = 90

export function maoDeObra(o) {
  if (!o) return 0

  const horas = Math.max(o.horas, 0)
  let valor = horas * (PRECO_DA_HORA[o.tipo] ?? OUTROS)
  if (o.urgente) valor += valor * 0.3
  if (o.antigo && valor > 500) valor -= valor * 0.1
  return valor
}
```

```text a foto continua a mesma?
181 casos: tudo igual
```

## Passo 3: meça de novo

```text depois
violations = 0
cognitive_complexity = 4
complexity = 6
sqale_index = 0
```

Mesmo resultado em todos os casos, e quem chegar amanhã entende em meio minuto.

## Por que não aproveitar para mudar a regra

Durante o passo 2 bate a vontade: "esse desconto devia ser a partir de 400". **Anote, e não mexa.** Se a forma e a regra mudam juntas, e a conta de alguém sair errada, não há como saber de quem é a culpa. Uma mudança para cada assunto.

```ramos
A foto mudou. E agora?
Foi sem querer -> Desfaça o último passo, que era pequeno
A função antiga tinha um erro de verdade -> Termine a arrumação primeiro; corrija depois, à parte
Mudou só na décima casa decimal -> A ordem da conta mudou: decida se isso importa para dinheiro
```

> [!nao] Nem toda função merece
>
> Esta muda sempre que a oficina cria um serviço, e por isso valeu a pena. Uma igual, que ninguém toca há oito anos, fica como está.

> [!atencao] Uma fileira por dia
>
> Foto antes, passos pequenos, a mesma foto depois. A loja não fecha, e o café continua no lugar.
