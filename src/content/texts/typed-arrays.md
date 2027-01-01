> [!definicao]
>
> Um **Typed Array** ("array com tipo") é uma lista de **tamanho fixo** em que todas as casas guardam o **mesmo tipo de número**, com a mesma quantidade de bytes. Ele é uma **vista** sobre um bloco de memória crua, o `ArrayBuffer`. Imagens, sons e arquivos são lidos assim.

> [!analogia] A forma de gelo
>
> Uma sacola aceita qualquer coisa: fruta, caderno, chave. É o array comum. A **forma de gelo** tem doze buracos **iguais**. Só entra água, e só naquele tamanho. Não dá para acrescentar o décimo terceiro. Em troca, ela empilha perfeitamente no freezer, e quem a vê sabe de longe quanto cabe. Se você puser água demais, **transborda**.

```animacao
sacola-ou-forma-js
```

## Criar

```js criar.js
const notas = new Uint8Array([10, 200, 255])
const zeros = new Float64Array(3)

console.log(notas, notas.length, notas.byteLength)
console.log(zeros, zeros.byteLength)
console.log(typeof notas.push, notas.map((n) => n / 2))
```

O resultado:

```text saída
Uint8Array(3) [ 10, 200, 255 ] 3 3
Float64Array(3) [ 0, 0, 0 ] 24
undefined Uint8Array(3) [ 5, 100, 127 ]
```

Sempre nascem cheios de zeros, sem buracos. `map`, `filter`, `find` e `sort` existem. `push`, `pop` e `splice`, não, porque o tamanho não muda. E o `map` de um `Uint8Array` devolve outro `Uint8Array`: 255 / 2 virou 127, sem a metade.

| Tipo | Bytes por casa | Guarda |
| --- | --- | --- |
| `Uint8Array` | 1 | 0 a 255 |
| `Int8Array` | 1 | -128 a 127 |
| `Uint16Array`, `Int16Array` | 2 | Até 65.535, ou com sinal |
| `Uint32Array`, `Int32Array` | 4 | Até 4 bilhões, ou com sinal |
| `Float16Array`, `Float32Array`, `Float64Array` | 2, 4, 8 | Números com vírgula |
| `BigInt64Array`, `BigUint64Array` | 8 | Inteiros enormes, com `n` |

O nome conta tudo: `U` é "sem sinal", `int` é inteiro, e o número é a quantidade de **bits**.

## O que transborda

```js transborda.js
console.log(new Uint8Array([255, 256, 257, -1, 3.9]))
console.log(new Uint8ClampedArray([255, 256, 257, -1, 3.9]))
console.log(new Float32Array([0.1])[0])
```

O resultado:

```text saída
Uint8Array(5) [ 255, 0, 1, 255, 3 ]
Uint8ClampedArray(5) [ 255, 255, 255, 0, 4 ]
0.10000000149011612
```

O 256 deu a volta e virou 0, como um relógio depois das 23h59. **Sem erro**. A versão `Clamped` prende nos limites e arredonda: é a usada para cores. E o `Float32Array` guarda menos casas, e por isso 0,1 voltou diferente.

## Duas vistas, o mesmo bloco

```js vistas.js
const bloco = new ArrayBuffer(4)
const bytes = new Uint8Array(bloco)
const numero = new Uint32Array(bloco)

bytes[0] = 1
console.log(bytes, numero[0])
bytes[1] = 1
console.log(bytes, numero[0])

const parte = bytes.subarray(0, 2)
parte[0] = 99
console.log('subarray mexeu no original:', bytes[0])
```

O resultado:

```text saída
Uint8Array(4) [ 1, 0, 0, 0 ] 1
Uint8Array(4) [ 1, 1, 0, 0 ] 257
subarray mexeu no original: 99
```

Os mesmos quatro bytes, lidos de dois jeitos: como quatro números pequenos ou como um grande. Atenção: `subarray` é uma **vista**, e `slice` é uma cópia.

## Uma imagem é isto

Cada ponto de uma imagem tem quatro números: vermelho, verde, azul e opacidade.

```js imagem.js
const pontos = new Uint8ClampedArray([255, 0, 0, 255, 0, 100, 200, 255])

for (let i = 0; i < pontos.length; i += 4) {
  const cinza = (pontos[i] + pontos[i + 1] + pontos[i + 2]) / 3
  pontos[i] = pontos[i + 1] = pontos[i + 2] = cinza
}
console.log(pontos.join(' '))
```

O resultado:

```text saída
85 85 85 255 100 100 100 255
```

Um filtro de preto e branco em quatro linhas. No navegador, `getImageData` do `canvas` entrega exatamente essa lista.

## Texto e bytes

```js texto.js
const bytes = new TextEncoder().encode('açaí')
console.log('açaí'.length, bytes)
console.log(new TextDecoder().decode(bytes))
console.log(bytes.toBase64(), bytes.toHex())
```

O resultado:

```text saída
4 Uint8Array(6) [ 97, 195, 167, 97, 195, 173 ]
açaí
YcOnYcOt 61c3a761c3ad
```

Quatro letras, seis bytes: as acentuadas ocupam dois cada.

```ramos
Array comum ou com tipo?
Nomes, objetos, lista que cresce -> array comum
Arquivo, imagem, som, rede -> Uint8Array
Milhões de números para calcular -> Float64Array
Gráficos 3D -> Float32Array
```

> [!atencao] sort aqui ordena números de verdade
>
> `new Uint8Array([10, 9, 1]).sort()` dá 1, 9, 10. Com array comum, daria 1, 10, 9, em ordem de texto. Não leve o costume de um para o outro.
