> [!definicao]
>
> Um **array** clássico é um bloco de memória com casas **vizinhas e do mesmo tamanho**. Para achar a casa 500, o computador não conta 500 casas: faz **uma conta** e vai direto. O JavaScript esconde esse bloco atrás de uma lista que cresce sozinha.

> [!analogia] O prédio de caixas postais
>
> No correio há uma parede de caixas, todas da mesma largura, numeradas a partir do zero. A caixa 500 fica a 500 larguras do começo: o carteiro anda até lá **sem olhar as outras**. Agora tente **enfiar uma caixa nova** antes da zero. Todas precisam andar uma para o lado. E, se a parede acabou, é preciso mudar de prédio.

```animacao
parede-de-caixas-postais-js
```

## A conta

```text
endereço da casa i  =  início do bloco  +  i × tamanho de cada casa

casa 0    casa 1    casa 2    casa 3
| uva   | coco    | menta   | figo   |
1000      1008      1016      1024
```

A casa 3 está em 1000 + 3 × 8 = 1024. A conta é a mesma para a casa 3 e para a casa 3 milhões. Por isso `lista[i]` é O(1).

Os números são ilustrativos. O JavaScript não mostra endereços.

## Em JavaScript, array é um objeto

```js objeto.js
const sabores = ['uva', 'coco']

console.log(typeof sabores, Object.keys(sabores))
sabores.dono = 'Bia'
console.log(sabores, sabores.length)

sabores[4] = 'figo'
console.log(sabores, sabores.length)
sabores.length = 1
console.log(sabores)
```

O resultado:

```text saída
object [ '0', '1' ]
[ 'uva', 'coco', dono: 'Bia' ] 2
[ 'uva', 'coco', <2 empty items>, 'figo', dono: 'Bia' ] 5
[ 'uva', dono: 'Bia' ]
```

Pela regra da linguagem, um array é um objeto com chaves numéricas e um `length` que se ajusta. Escrever na posição 4 deixou **buracos**. E diminuir o `length` **apaga** itens.

Na prática, o motor percebe que você usa a lista como lista e guarda tudo em um bloco de verdade.

## Ajudar o motor

O V8 classifica cada array pelo que há dentro dele, do mais rápido ao mais geral:

| O que há dentro | Exemplo |
| --- | --- |
| Só inteiros pequenos | `[1, 2, 3]` |
| Números em geral | `[1, 2.5]` |
| Qualquer coisa | `[1, 'uva', {}]` |
| Com buracos | `[1, , 3]` |

Uma lista só **desce** nessa escala. Pôr um texto em uma lista de números a torna geral, e tirá-lo depois não a devolve ao que era. O que isso pede de você:

- Monte com `push`, e não com `lista[1000] = x` em uma lista vazia.
- Não misture tipos sem necessidade.
- Para apagar, use `splice` ou `filter`. `delete lista[i]` deixa um buraco.

```js buraco.js
const a = ['uva', 'coco', 'menta']
delete a[1]
console.log(a, a.length)

const b = ['uva', 'coco', 'menta']
b.splice(1, 1)
console.log(b, b.length)
```

O resultado:

```text saída
[ 'uva', <1 empty item>, 'menta' ] 3
[ 'uva', 'menta' ] 2
```

Em listas de dezenas de itens, nada disso se nota. É assunto para código que roda milhões de vezes.

## Crescer

Quando o bloco enche, o motor pede um **maior** e copia tudo para lá. Sobra espaço, e os próximos `push` são de graça. A conta está em [custo amortizado](/conceitos/custo-amortizado).

| | Array | [Lista encadeada](/conceitos/listas-encadeadas) |
| --- | --- | --- |
| Ir à posição i | O(1) | O(n) |
| Inserir no começo | O(n) | O(1) |
| Memória | Um bloco | Peças espalhadas |
| Percorrer | Rápido: vizinhos já vêm juntos | Mais lento |

> [!atencao] Índice não é texto, mas quase
>
> `lista['1']` funciona, porque o índice vira texto por baixo. `lista['01']` **não**: é outra chave, e devolve `undefined`. Se o número veio de um campo de formulário, converta com `Number`.
