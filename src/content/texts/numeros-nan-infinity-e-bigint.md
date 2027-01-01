> [!definicao]
>
> O JavaScript tem um tipo para quase todo número: **`number`**. Serve para `3`, `3.5` e `-10`. Para inteiros gigantes existe um segundo tipo, o **`bigint`**.

> [!analogia] A calculadora do balcão
>
> A calculadora da Bia faz qualquer conta do dia. Se você pedir "morango dividido por dois", ela mostra **NaN**: isso não é conta. Se dividir por zero, mostra **Infinity**. E o visor tem um número fixo de dígitos: um valor grande demais aparece **arredondado**, sem avisar.

```animacao
calculadora-do-balcao-js
```

## Jeitos de escrever

```js escrever.js
console.log(1_000_000)
console.log(2.5e3)
console.log(0xff, 0b101)
console.log(7 / 2, 7 % 2)
```

O resultado:

```text saída
1000000
2500
255 5
3.5 1
```

O `_` só ajuda a ler. `2.5e3` é "2,5 com a vírgula 3 casas para a direita". `0x` é a base 16 das cores, e `0b`, a base 2. Na escrita do código, a vírgula decimal é um **ponto**.

## NaN: conta sem sentido

```js nan.js
const r = 'morango' / 2

console.log(r)
console.log(r === NaN)
console.log(Number.isNaN(r))
console.log(r + 10)
```

O resultado:

```text saída
NaN
false
true
NaN
```

Duas surpresas: **NaN não é igual a NaN**, então `===` nunca o encontra. E ele **contamina**: qualquer conta com NaN dá NaN. Se ele aparecer na tela, procure a primeira conta da corrente, quase sempre com um texto ou um `undefined` no meio.

## Infinity: passou da borda

```js infinito.js
console.log(10 / 0)
console.log(-10 / 0)
console.log(Number.isFinite(10 / 0))
console.log(Number.isFinite(10))
```

O resultado:

```text saída
Infinity
-Infinity
false
true
```

Em muitas linguagens, dividir por zero derruba o programa. Aqui ele segue em frente, e cabe a você conferir com `Number.isFinite`.

## O limite da exatidão

```js limite.js
console.log(Number.MAX_SAFE_INTEGER)
console.log(9007199254740992 + 1)
console.log(9007199254740992n + 1n)
```

O resultado:

```text saída
9007199254740991
9007199254740992
9007199254740993n
```

A segunda linha deveria terminar em 3. O `number` **não tem casas** para guardar a diferença. Com o `n` no fim, o valor é um **BigInt**, que cresce o quanto for preciso.

| | `number` | `bigint` |
| --- | --- | --- |
| Exemplo | `42` | `42n` |
| Casas decimais | Sim | **Não**: `7n / 2n` dá `3n` |
| Inteiro exato | Até 9 quatrilhões | Sem limite prático |
| Use para | Quase tudo | Códigos enormes, criptografia |

```js mistura.js
console.log(5n + 1)
```

O resultado:

```text saída
TypeError: Cannot mix BigInt and other types, use explicit conversions
```

Os dois não se misturam. Converta antes: `5n + BigInt(1)`.

> [!atencao] CPF, CEP e telefone não são números
>
> Você não soma CEPs. E `01310` como número vira `1310`, sem o zero da frente. Tudo que é **código** deve ser guardado como texto.
