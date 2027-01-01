> [!definicao]
>
> O **ternário** escolhe entre dois valores com uma pergunta: `condição ? valorSeSim : valorSeNão`. É o único operador da linguagem que trabalha com **três** partes, e daí vem o nome.

> [!analogia] Casquinha ou copinho?
>
> "Vai andar com ele na rua? **Casquinha**. Senão, **copinho**." Uma pergunta, duas saídas, e a Bia já está com uma coisa na mão. O `if` é a conversa inteira no balcão. O ternário é essa frase curta.

```animacao
casquinha-ou-copinho-js
```

## O mesmo, dos dois jeitos

```js dois.js
const naRua = true

let recipiente
if (naRua) {
  recipiente = 'casquinha'
} else {
  recipiente = 'copinho'
}

const recipiente2 = naRua ? 'casquinha' : 'copinho'

console.log(recipiente, recipiente2)
```

O resultado:

```text saída
casquinha casquinha
```

Seis linhas viraram uma. E há um ganho escondido: o segundo pôde ser `const`, porque já nasce com o valor certo.

## Onde ele brilha

Em lugares que só aceitam um **valor**, e não uma ordem:

```js plural.js
for (const n of [1, 3]) {
  console.log(`${n} ${n === 1 ? 'bola' : 'bolas'}`)
}

const idade = 9
console.log('Preço:', idade < 10 ? 5 : 8)
```

O resultado:

```text saída
1 bola
3 bolas
Preço: 5
```

## Onde ele atrapalha

Um dentro do outro vira charada:

```js
const t = b === 1 ? 'mini' : b === 2 ? 'médio' : b === 3 ? 'grande' : 'família'
```

Uma tabela diz o mesmo sem quebra-cabeça:

```js tabela.js
const tamanhos = { 1: 'mini', 2: 'médio', 3: 'grande' }
const tamanho = (bolas) => tamanhos[bolas] ?? 'família'

console.log(tamanho(2), tamanho(9))
```

O resultado:

```text saída
médio família
```

| Situação | Use |
| --- | --- |
| Escolher entre dois valores | Ternário |
| Fazer uma coisa ou outra | `if` |
| Três ou mais opções fixas | Objeto ou `switch` |
| Valor padrão para o que falta | `??` |

> [!atencao] Não o use para dar ordens
>
> `aberto ? atender() : fechar()` funciona, mas esconde duas ações em uma linha que parece um cálculo. Quando o que importa é **fazer**, use `if`.
