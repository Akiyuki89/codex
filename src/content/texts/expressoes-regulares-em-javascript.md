> [!definicao]
>
> **Expressão regular** (regex) é um **molde de texto**. Você não diz "procure 01310-100". Diz "procure cinco números, um traço e três números", e o molde encaixa em qualquer CEP.

> [!analogia] O cortador de biscoito
>
> Um cortador em forma de estrela não conhece nenhum biscoito. Conhece a **forma**. Onde a massa couber no cortador, sai uma estrela. A regex é o cortador, e o texto é a massa.

```animacao
cortador-de-biscoito-js
```

## O primeiro molde

```js cep.js
const cep = /^\d{5}-\d{3}$/

console.log(cep.test('01310-100'))
console.log(cep.test('1310-100'))
console.log(cep.test('CEP 01310-100'))
```

O resultado:

```text saída
true
false
false
```

Leia em pedaços:

| Pedaço | Quer dizer |
| --- | --- |
| `/ /` | Aqui começa e termina o molde |
| `^` | Começo do texto |
| `\d` | Um número, de 0 a 9 |
| `{5}` | Cinco vezes o anterior |
| `-` | Um traço mesmo |
| `$` | Fim do texto |

O terceiro deu falso por causa do `^`: o texto não **começa** com número.

## O alfabeto básico

| Sinal | Encaixa em |
| --- | --- |
| `.` | Qualquer caractere |
| `\d` `\w` `\s` | Número; letra sem acento, número ou `_`; espaço |
| `\D` `\W` `\S` | O contrário de cada um |
| `[aeiou]` | Uma dessas letras |
| `[^aeiou]` | Qualquer uma **menos** essas |
| `[a-z]` | De a até z |

E quantas vezes:

| Sinal | Vezes |
| --- | --- |
| `?` | 0 ou 1 |
| `*` | 0 ou mais |
| `+` | 1 ou mais |
| `{2,4}` | De 2 a 4 |
| `a\|b` | `a` ou `b` |

```js alfabeto.js
console.log(/^sorvetes?$/.test('sorvete'), /^sorvetes?$/.test('sorvetes'))
console.log(/uva|coco/.test('bolo de coco'))
console.log(/\d+/.exec('pedido 482 pronto')[0])
```

O resultado:

```text saída
true true
true
482
```

## Quando o ponto é ponto

Alguns sinais têm função no molde. Para procurar **o próprio sinal**, ponha uma barra antes:

```js ponto.js
console.log(/^\d+.\d{2}$/.test('19x90'))
console.log(/^\d+\.\d{2}$/.test('19x90'), /^\d+\.\d{2}$/.test('19.90'))
console.log(RegExp.escape('1+1=2?'))
```

O resultado:

```text saída
true
false true
\x31\+1\x3d2\?
```

`RegExp.escape` protege os sinais sozinho. Alguns viram códigos feios, como `\x31` no lugar do 1 e `\x3d` no lugar do `=`: para o motor, é a mesma coisa. Use quando o texto a procurar vem de uma pessoa.

## Letras com acento

```js acento.js
console.log(/^\w+$/.test('limão'))
console.log(/^\p{L}+$/u.test('limão'))
```

O resultado:

```text saída
false
true
```

`\w` só conhece o alfabeto inglês. `\p{L}` com a letra `u` no fim quer dizer "**letra de qualquer idioma**".

> [!atencao] E-mail não se valida com regex gigante
>
> Há moldes de duas páginas na internet, e todos erram em algum caso. Confira só o básico, `algo@algo`, e envie uma mensagem de confirmação. Só ela prova que o endereço existe e é da pessoa.
