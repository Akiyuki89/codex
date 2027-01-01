> [!definicao]
>
> `const`, `let` e `var` **criam uma variável**, ou seja, um nome ligado a um valor. A diferença está em duas perguntas: o nome pode receber outro valor? E até onde esse nome é visto?

> [!analogia] Potes, lousa e cola
>
> O **const** é o pote com etiqueta colada: "uva" será sempre "uva". O **let** é a **lousa** do balcão: a Bia apaga e escreve o novo total a cada venda. O **var** é uma lousa antiga, com rodinhas: você escreve nela na cozinha e, sem querer, ela aparece no salão.

```animacao
pote-e-lousa-js
```

## const: o nome não troca de dono

```js const.js
const sabor = 'uva'
sabor = 'coco'
```

O resultado:

```text saída
TypeError: Assignment to constant variable.
```

"Assignment to constant variable" quer dizer: você tentou dar outro valor a uma constante.

## let: pode mudar

```js let.js
let total = 0
total = total + 8
total = total + 5
console.log('Total:', total)
```

O resultado:

```text saída
Total: 13
```

A palavra `let` só aparece **uma vez**, na criação. Depois, use o nome sozinho.

## var: a que vaza

Um bloco é tudo entre `{` e `}`. `let` e `const` vivem só ali dentro. `var`, não:

```js var.js
if (true) {
  var antigo = 'eu escapei'
  let novo = 'eu fiquei'
}

console.log(antigo)
console.log(typeof novo)
```

O resultado:

```text saída
eu escapei
undefined
```

Ela também deixa criar a mesma variável duas vezes sem reclamar. Em um arquivo grande, isso apaga um valor importante em silêncio.

| | `const` | `let` | `var` |
| --- | --- | --- | --- |
| Recebe outro valor? | Não | Sim | Sim |
| Vive só no bloco? | Sim | Sim | **Não** |
| Aceita criar duas vezes? | Não | Não | **Sim** |
| Precisa de valor ao nascer? | Sim | Não | Não |
| Use | Quase sempre | Quando muda | Só para ler código antigo |

## const não congela o conteúdo

Aqui muita gente tropeça. A etiqueta está colada no pote, mas dá para **pôr coisas dentro dele**:

```js lista.js
const sabores = ['uva']
sabores.push('coco')
console.log(sabores)
```

O resultado:

```text saída
[ 'uva', 'coco' ]
```

Não é contradição: o nome `sabores` continua apontando para a mesma lista. O que mudou foi o recheio.

```ramos
O valor vai mudar com =, += ou ++?
Não -> const
Sim -> let
Não sei ainda -> const, e troque quando o erro avisar
```

> [!atencao] Por que começar por const
>
> Quem lê `const` sabe que não precisa procurar, nas cem linhas seguintes, onde aquilo muda. Cada `let` é um aviso: "fique de olho em mim".
