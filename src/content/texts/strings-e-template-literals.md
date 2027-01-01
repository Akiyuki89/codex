> [!definicao]
>
> **String** é o nome que a programação dá a um **texto**: uma letra, um nome, um livro inteiro. **Template literal** é o texto escrito entre crases, que aceita encaixes no meio.

> [!analogia] O cartão de aniversário
>
> A Bia tem cartões prontos: "Feliz aniversário, ______! Você ganhou ______." O cartão é o **molde**. Ela só preenche os espaços. Antes das crases, ela tinha de cortar a frase em pedaços e colar tudo com fita: dava certo, mas sempre faltava um espaço em algum lugar.

```animacao
cartao-com-lacunas-js
```

## Três jeitos de abrir um texto

```js aspas.js
console.log('Aspas simples')
console.log("Aspas duplas")
console.log(`Crases`)
console.log("Copo d'água")
```

O resultado:

```text saída
Aspas simples
Aspas duplas
Crases
Copo d'água
```

Simples e duplas são iguais. Escolha uma para o projeto e use a outra quando o texto tiver a primeira dentro, como em `d'água`.

## Juntar com + ou encaixar com ${ }

```js conta.js
const nome = 'Léo'
const bolas = 3
const preco = 5

console.log('Oi, ' + nome + '! São ' + bolas * preco + ' reais.')
console.log(`Oi, ${nome}! São ${bolas * preco} reais.`)
```

O resultado:

```text saída
Oi, Léo! São 15 reais.
Oi, Léo! São 15 reais.
```

O resultado é igual. A segunda linha você lê como uma frase. Entre `${` e `}` cabe qualquer expressão: uma conta, uma função, uma escolha.

## Várias linhas

```js recibo.js
const recibo = `SORVETERIA DA BIA
------------------
3 bolas ..... R$ 15
Volte sempre!`

console.log(recibo)
```

O resultado:

```text saída
SORVETERIA DA BIA
------------------
3 bolas ..... R$ 15
Volte sempre!
```

Com aspas comuns, a quebra seria escrita assim: `'linha 1\nlinha 2'`.

## Os caracteres com barra

| Escreva | Aparece |
| --- | --- |
| `\n` | Uma quebra de linha |
| `\t` | Um espaço largo (tab) |
| `\'` | Uma aspa dentro de aspas |
| `\\` | Uma barra |

## Ler um pedaço do texto

Cada letra tem uma posição, e a contagem começa no **zero**:

```js letras.js
const sabor = 'morango'

console.log(sabor.length)
console.log(sabor[0])
console.log(sabor.at(-1))
```

O resultado:

```text saída
7
m
o
```

## Strings não mudam

```js imutavel.js
const sabor = 'uva'
sabor.toUpperCase()
console.log(sabor)

const grande = sabor.toUpperCase()
console.log(grande)
```

O resultado:

```text saída
uva
UVA
```

A linha 2 criou um texto novo, e ninguém guardou. Toda operação com texto **devolve outro texto**. Guarde o que voltou.

> [!atencao] Número com + vira colagem
>
> `'Total: ' + 5 + 3` mostra `Total: 53`, porque a conta é feita da esquerda para a direita e vira texto logo no começo. Com crases e `${5 + 3}`, a soma acontece primeiro.
