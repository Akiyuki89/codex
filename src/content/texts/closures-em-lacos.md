> [!definicao]
>
> Uma função guarda acesso às **variáveis** de onde nasceu, e não a uma foto dos valores. Se várias funções nascem em um laço com `var`, todas olham para a **mesma** variável. Quando forem ler, ela já mudou.

> [!analogia] O quadro ou o papelzinho
>
> Três ajudantes vão entregar sorvete daqui a uma hora. A Bia escreve o número da casa **no quadro**: "1"… apaga… "2"… apaga… "3". Uma hora depois, os três olham o quadro e vão **todos à casa 3**. Com `let`, ela dá a cada um o **próprio papelzinho**.

```animacao
quadro-ou-papelzinho-js
```

## O erro

```js errado.js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('casa', i), 10)
}
```

O resultado:

```text saída
casa 3
casa 3
casa 3
```

Nenhuma casa 0, nenhuma casa 1, e ainda uma casa 3 que nem estava na lista.

**O que aconteceu**

```fluxo
O laço roda inteiro | Agenda três recados. i vai a 0, 1, 2 e para em 3
Passam 10 milésimos | O laço já terminou faz tempo
Os recados rodam | Os três leem o mesmo i, que vale 3
```

## A cura: let

```js certo.js
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log('casa', i), 10)
}
```

O resultado:

```text saída
casa 0
casa 1
casa 2
```

Com `let`, o `for` cria **um i novo a cada volta**, copiando o valor anterior. Cada recado ficou com o seu.

## Como se fazia antes de 2015

Você vai encontrar isto em código antigo. Uma função extra cria a mesa própria de cada volta:

```js antigo.js
for (var i = 0; i < 3; i++) {
  ;(function (casa) {
    setTimeout(() => console.log('casa', casa), 10)
  })(i)
}
```

O resultado:

```text saída
casa 0
casa 1
casa 2
```

## O mesmo erro com outra roupa

Uma variável **fora** do laço, mesmo com `let`, é um quadro só:

```js roupa.js
const acoes = []
let atual

for (const sabor of ['uva', 'coco']) {
  atual = sabor
  acoes.push(() => atual)
}

console.log(acoes.map((f) => f()))
```

O resultado:

```text saída
[ 'coco', 'coco' ]
```

Troque por `acoes.push(() => sabor)`, e o `const sabor` de cada volta resolve.

> [!atencao] O segredo não é o let, é a mesa
>
> `let` e `const` funcionam porque nascem **dentro** da volta. Sempre que uma função "lembrar o valor errado", pergunte onde a variável nasceu e quantas funções olham para ela.
