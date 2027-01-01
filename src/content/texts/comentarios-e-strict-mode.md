> [!definicao]
>
> Um **comentário** é um texto que o motor ignora: serve para pessoas. O **strict mode**, ou modo estrito, é o contrário de ignorar: liga um fiscal que recusa certos descuidos que a linguagem antiga deixava passar.

> [!analogia] O recado e o fiscal
>
> O **comentário** é o papelzinho colado na máquina: "não use o botão 3, ele trava". A máquina não lê, mas salva o próximo funcionário. O **modo estrito** é o fiscal da vigilância sanitária: se você guardar leite fora da geladeira, ele não deixa passar "só desta vez". Chato no começo, e é por causa dele que ninguém passa mal.

```animacao
fiscal-da-sorveteria-js
```

## Comentários

```js comentarios.js
// Uma linha: do sinal até o fim

/*
  Várias linhas,
  entre a abertura e o fechamento.
*/

const taxa = 0.15 // O shopping cobra 15% desde março

// console.log('Esta ordem está desligada')
console.log(taxa)
```

O resultado:

```text saída
0.15
```

| Comentário | Ajuda? |
| --- | --- |
| `// soma 1 em i` | Não. A linha já diz |
| `// o banco conta a partir de 1, por isso o + 1` | **Sim**. Conta o motivo |
| `// TODO: cobrar taxa no feriado` | Sim. Lembrete de trabalho |

## Modo estrito: o mesmo descuido, com e sem fiscal

Aqui alguém digitou `totl` no lugar de `total`. Sem o fiscal:

```js frouxo.cjs
let total = 10
totl = 20
console.log(total)
```

O resultado:

```text saída
10
```

Nenhum aviso. A linguagem **criou uma variável nova** chamada `totl`, e o total ficou errado em silêncio. Com o fiscal:

```js estrito.cjs
'use strict'

let total = 10
totl = 20
console.log(total)
```

O resultado:

```text saída
ReferenceError: totl is not defined
```

O erro aparece na hora, na linha certa.

## O que mais ele proíbe

| Descuido | Sem o modo | Com o modo |
| --- | --- | --- |
| Usar variável que não existe | Cria uma global | Erro |
| Mudar objeto congelado | Finge que mudou | Erro |
| Dois parâmetros com o mesmo nome | Aceita | Erro |
| `this` em função solta | Vira o objeto global | Vira `undefined` |

## Você provavelmente já está usando

O modo estrito fica **ligado sozinho** em três lugares:

- em arquivos com `import` ou `export` (módulos);
- em `<script type="module">`;
- dentro de qualquer `class`.

Em arquivos antigos, escreva `'use strict'` na **primeira linha**. Depois de qualquer outra ordem, ele é só um texto solto.

> [!atencao] Código comentado não é cofre
>
> Não guarde trechos velhos comentados "para o caso de precisar". Quem guarda o passado é o [Git](/conceitos/o-que-e-git). No arquivo, aquilo só confunde.
