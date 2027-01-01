> [!definicao]
>
> As **classes de complexidade** são grupos de algoritmos que **crescem do mesmo jeito**. O que importa é a pergunta: "se a entrada dobrar, o que acontece com o trabalho?".

> [!analogia] Procurar um nome na festa
>
> Achar o dono da festa é O(1): ele usa chapéu. Achar "Léo" em uma **lista em ordem alfabética**, abrindo sempre no meio, é O(log n). Perguntar o nome a **cada convidado** é O(n). Fazer **todos apertarem a mão de todos** é O(n²). E testar **todas as combinações** de quem pode sair na foto é O(2ⁿ): com trinta convidados, passa de um bilhão de fotos.

```animacao
procurar-na-festa-js
```

## Cada uma em código, contando os passos

```js classes.js
const n = 16
let passos

passos = 0
passos++
console.log('O(1)       ', passos)

passos = 0
for (let i = n; i > 1; i = Math.floor(i / 2)) passos++
console.log('O(log n)   ', passos)

passos = 0
for (let i = 0; i < n; i++) passos++
console.log('O(n)       ', passos)

passos = 0
for (let i = 0; i < n; i++) for (let j = n; j > 1; j = Math.floor(j / 2)) passos++
console.log('O(n log n) ', passos)

passos = 0
for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) passos++
console.log('O(n²)      ', passos)

passos = 0
const combinar = (i) => (i === n ? passos++ : (combinar(i + 1), combinar(i + 1)))
combinar(0)
console.log('O(2ⁿ)      ', passos)
```

O resultado:

```text saída
O(1)        1
O(log n)    4
O(n)        16
O(n log n)  64
O(n²)       256
O(2ⁿ)       65536
```

## Quando a entrada cresce

```js crescer.js
const f = (x) => (x > 1e15 ? 'impossível' : Math.round(x).toLocaleString('pt-BR'))

console.log(['n', 'log n', 'n log n', 'n²', '2ⁿ'].join(' | '))
for (const n of [10, 20, 100, 1_000_000]) {
  const log = Math.log2(n)
  console.log([n, log, n * log, n ** 2, 2 ** n].map(f).join(' | '))
}
```

O resultado:

```text saída
n | log n | n log n | n² | 2ⁿ
10 | 3 | 33 | 100 | 1.024
20 | 4 | 86 | 400 | 1.048.576
100 | 7 | 664 | 10.000 | impossível
1.000.000 | 20 | 19.931.569 | 1.000.000.000.000 | impossível
```

Olhe a segunda coluna: de dez itens a um milhão, `log n` foi de 3 a **20**. O logaritmo, aqui, é "quantas vezes dá para dividir por dois até sobrar um". E olhe a última: com cem itens, `2ⁿ` já não cabe em computador nenhum.

| Classe | Se a entrada dobra | Exemplo no dia a dia do código |
| --- | --- | --- |
| O(1) | Nada muda | `lista[5]`, `mapa.get(x)`, `push` |
| O(log n) | Um passo a mais | [Busca binária](/conceitos/busca-binaria) |
| O(n) | Dobra | `find`, `includes`, `map` |
| O(n log n) | Pouco mais que o dobro | `sort` |
| O(n²) | Quatro vezes mais | Laço dentro de laço na mesma lista |
| O(2ⁿ) | Eleva ao quadrado | Testar todas as combinações |

## O que cada uma aguenta

Uma ideia geral, pensando em até cerca de um segundo de trabalho:

| Classe | Tamanho que costuma ser tranquilo |
| --- | --- |
| O(log n), O(1) | Qualquer um |
| O(n), O(n log n) | Milhões |
| O(n²) | Alguns milhares |
| O(2ⁿ) | Uns vinte e poucos |

São ordens de grandeza. O número exato depende do que cada passo faz.

> [!nao] Existe O(n!)
>
> Testar **todas as ordens** de uma lista é pior ainda que O(2ⁿ). Com dez itens são 3.628.800 ordens. Com quinze, mais de um trilhão.

> [!atencao] n nem sempre é uma coisa só
>
> Se um laço passa pelos clientes e, dentro dele, outro passa pelos sabores, o custo é O(c × s), e não O(n²). Com mil clientes e cinco sabores, são cinco mil passos, e não um milhão.
