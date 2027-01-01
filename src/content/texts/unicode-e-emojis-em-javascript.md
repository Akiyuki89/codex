> [!definicao]
>
> **Unicode** é um catálogo que dá um número a cada caractere do mundo: letras, acentos, ideogramas, emojis. O JavaScript guarda textos em caixinhas de tamanho fixo, e alguns caracteres **não cabem em uma só**.

> [!analogia] A caixa de cobertura
>
> Cada prateleira da Bia tem nichos do mesmo tamanho. Um pote comum ocupa **um** nicho. O balde de chocolate ocupa **dois**. Se você contar nichos ocupados, dá 5; se contar sorvetes, dá 4. O `length` conta **nichos**.

```animacao
potes-e-nichos-js
```

## O susto do length

```js tamanho.js
console.log('uva'.length)
console.log('🍦'.length)
console.log('👨‍👩‍👧'.length)
```

O resultado:

```text saída
3
2
8
```

O sorvete ocupa 2 nichos. A família é uma **colagem**: homem, mulher e menina, unidos por um caractere invisível. Você vê um desenho, e a memória guarda vários.

## Três formas de contar

```js contar.js
const texto = 'Oi 🍦👨‍👩‍👧'

console.log('nichos: ', texto.length)
console.log('códigos:', [...texto].length)

const separa = new Intl.Segmenter('pt-BR')
console.log('visíveis:', [...separa.segment(texto)].length)
```

O resultado:

```text saída
nichos:  13
códigos: 9
visíveis: 5
```

| Forma | Conta | Use para |
| --- | --- | --- |
| `texto.length` | Nichos de 16 bits | Limites técnicos |
| `[...texto].length` | Números do catálogo | Percorrer sem quebrar um emoji simples |
| `Intl.Segmenter` | O que a pessoa enxerga | Contador de caracteres na tela |

## Cortar no lugar errado

```js cortar.js
const nome = 'Bia 🍦'
console.log(nome.slice(0, 5).isWellFormed())
console.log([...nome].slice(0, 5).join(''))
```

O resultado:

```text saída
false
Bia 🍦
```

O corte na posição 5 partiu o emoji no meio, e sobrou um caractere quebrado, aquele `�` que aparece em alguns sites.

## Dois "é" que não são iguais

A letra `é` pode ser **um** caractere pronto ou a dupla `e` + acento. Na tela, idênticos:

```js acento.js
const pronto = 'caf\u00e9'
const montado = 'cafe\u0301'

console.log(pronto, montado)
console.log('Iguais?', pronto === montado)
console.log('Iguais depois de normalizar?', pronto.normalize() === montado.normalize())
```

O resultado:

```text saída
café café
Iguais? false
Iguais depois de normalizar? true
```

Isso acontece com nomes de arquivos vindos do Mac e com textos copiados de PDF. **Normalize antes de comparar ou guardar**.

## Tirar acentos para busca

```js semacento.js
const semAcento = (t) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '')

console.log(semAcento('Limão com açaí e maçã').toLowerCase())
```

O resultado:

```text saída
limao com acai e maca
```

`NFD` separa a letra do acento, e a segunda parte joga os acentos fora. Assim a busca por "limao" encontra "Limão".

> [!atencao] Não guarde o nome sem acento
>
> Use a versão sem acento só para **procurar**. O nome da pessoa é "João", e é assim que ela quer ver na tela.
