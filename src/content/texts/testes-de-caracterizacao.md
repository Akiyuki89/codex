> [!definicao]
>
> **Teste de caracterização** registra o que o programa **faz hoje** para um monte de entradas. Depois, qualquer mudança que altere uma resposta é apontada. Ele não julga se a resposta é boa.

> [!analogia] A foto antes da mudança
>
> Antes de desmontar a estante, você tira uma **foto**. Não importa se o vaso ficava torto: a foto mostra como era. Na casa nova, você monta igual e, se quiser, **depois** endireita o vaso. Sem a foto, sobra discussão sobre onde ficava o vaso.

```animacao
foto-da-estante-arq
```

## O frete de dez anos

Ninguém sabe explicar este código, e ele calcula o frete de todo mundo:

```js antigo.mjs
export function frete(km, valor, dia) {
  let f = 5 + km * 1.5;
  if (valor > 100) f = f * 0.9;
  if (dia == 0 || dia == 6) f += 3;
  if (km > 20) f = f + 7;
  if (valor > 200 && km < 10) f = 0;
  return Math.floor(f * 100) / 100;
}
```

Tiramos a foto: muitas entradas, e a resposta de cada uma.

```js foto.mjs
import fs from "node:fs";
import { frete } from "./antigo.mjs";
const foto = [];
for (const km of [0, 1, 9, 10, 20, 21, 50])
  for (const valor of [0, 100, 100.01, 200, 201])
    for (const dia of [0, 3, 6]) foto.push({ km, valor, dia, resposta: frete(km, valor, dia) });
fs.writeFileSync("foto.json", JSON.stringify(foto));
console.log(foto.length, "casos fotografados. Um deles:", foto[40]);
```

O resultado:

```text saída
105 casos fotografados. Um deles: { km: 9, valor: 200, dia: 3, resposta: 16.65 }
```

Repare nas entradas: 20 e 21, 100 e 100,01, 9 e 10. São as **bordas**, onde um "maior" trocado por "maior ou igual" se esconde.

## O novo contra a foto

Alguém reescreveu, bem mais limpo:

```js novo.mjs
export function frete(km, valor, dia) {
  const fimDeSemana = dia === 0 || dia === 6;
  if (valor > 200 && km < 10) return 0;
  const base = (5 + km * 1.5) * (valor > 100 ? 0.9 : 1);
  const total = base + (fimDeSemana ? 3 : 0) + (km >= 20 ? 7 : 0);
  return Math.round(total * 100) / 100;
}
```

```js compara.mjs
import fs from "node:fs";
import { frete } from "./novo.mjs";
const foto = JSON.parse(fs.readFileSync("foto.json", "utf8"));
const diferentes = foto.filter((c) => frete(c.km, c.valor, c.dia) !== c.resposta);
console.log(`${foto.length - diferentes.length} iguais, ${diferentes.length} diferentes`);
const porKm = Object.groupBy(diferentes, (c) => c.km);
for (const [km, casos] of Object.entries(porKm)) console.log(`km ${km}: ${casos.length} casos, por exemplo`, casos[0], "novo:", frete(casos[0].km, casos[0].valor, casos[0].dia));
```

O resultado:

```text saída
90 iguais, 15 diferentes
km 20: 15 casos, por exemplo { km: 20, valor: 0, dia: 0, resposta: 38 } novo: 45
```

O código novo parecia igual para quem lê. A foto achou o `>=` no lugar de `>`: quem mora a **20 km exatos** pagaria R$ 7 a mais.

## E o arredondamento?

O antigo corta (`floor`), e o novo arredonda (`round`). A foto não reclamou, porque nenhuma das nossas entradas caiu em um caso que separa os dois. Uma foto só enxerga o que foi posto na frente dela.

```js achar.mjs
import { frete as antigo } from "./antigo.mjs";
import { frete as novo } from "./novo.mjs";
let n = 0, primeiro;
for (let m = 0; m < 20_000; m++) { const km = m / 1000; if (antigo(km, 50, 3) !== novo(km, 50, 3)) { n++; primeiro ??= km; } }
console.log(`com quilômetros quebrados: ${n} de 20000 diferentes, a primeira em ${primeiro} km`);
```

O resultado:

```text saída
com quilômetros quebrados: 10001 de 20000 diferentes, a primeira em 0.004 km
```

Por isso, use também **pedidos reais**, com os quilômetros quebrados que a vida manda.

## Achei um defeito no antigo. E agora?

```ramos
O antigo erra. O novo copia o erro?
Alguém depende do valor errado -> Copie agora, e corrija depois, avisando
Ninguém depende, e é claro que é defeito -> Corrija e anote na foto
Não sei -> Copie: a migração não é a hora de descobrir
```

> [!sim] Guarde a foto no projeto
>
> Ela roda em segundos a cada mudança e serve até o antigo ser desligado.

> [!nao] Fotografar o que muda sozinho
>
> Data, número sorteado e ordem de lista fazem a foto falhar todo dia. Fixe o relógio e ordene antes de comparar.

> [!atencao] A foto não vira o teste eterno
>
> Quando o novo estiver no lugar, escreva testes com **nome e motivo**: "frete grátis acima de R$ 200 até 10 km". A foto pode ir embora.
