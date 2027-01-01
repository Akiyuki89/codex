> [!definicao]
>
> Uma **pilha** (*stack*) é uma coleção em que só se mexe no **topo**. O que entrou por último sai primeiro. A sigla é **LIFO**, *last in, first out*, "o último a entrar é o primeiro a sair".

> [!analogia] A pilha de pratos
>
> Os pratos lavados vão uns **sobre** os outros. Quem precisa de um pega o **de cima**, que foi o último a ser posto. Ninguém puxa o do meio: cai tudo. O primeiro prato da pilha, lá embaixo, só sai quando todos os outros tiverem saído.

```animacao
pilha-de-pratos-js
```

## As operações

```js pilha.js
const pilha = []

pilha.push('prato azul')
pilha.push('prato verde')
pilha.push('prato branco')

console.log('topo:', pilha.at(-1))
console.log('saiu:', pilha.pop())
console.log('saiu:', pilha.pop())
console.log(pilha, '| vazia?', pilha.length === 0)
```

O resultado:

```text saída
topo: prato branco
saiu: prato branco
saiu: prato verde
[ 'prato azul' ] | vazia? false
```

| Operação | Nome em inglês | Com array |
| --- | --- | --- |
| Pôr no topo | *push* | `push(x)` |
| Tirar do topo | *pop* | `pop()` |
| Olhar o topo | *peek* | `at(-1)` |
| Está vazia? | *isEmpty* | `length === 0` |

O array do JavaScript já é uma ótima pilha: mexer no **fim** não desloca ninguém, e as duas operações são O(1).

## Inverter sem querer

```js inverter.js
const pilha = [...'sorvete']
let invertido = ''
while (pilha.length) invertido += pilha.pop()
console.log(invertido)
```

O resultado:

```text saída
etevros
```

Tudo o que passa por uma pilha sai **ao contrário**. Se o seu programa devolve os itens de trás para frente, procure por uma.

## Onde há pilhas

**O botão Voltar.** Cada página visitada vai para a pilha. Voltar tira a do topo:

```js voltar.js
const visitadas = []
let atual = 'início'

const ir = (pagina) => {
  visitadas.push(atual)
  atual = pagina
}
const voltar = () => (atual = visitadas.pop() ?? atual)

ir('sabores')
ir('uva')
console.log(atual)
console.log(voltar(), '|', voltar(), '|', voltar())
```

O resultado:

```text saída
uva
sabores | início | início
```

- **Chamadas de função.** A que foi chamada por último termina primeiro. É a [pilha de chamadas](/conceitos/pilha-de-chamadas-e-estouro).
- **Desfazer.** A última mudança é a primeira a ser desfeita.
- **Parênteses e etiquetas HTML.** O último que abriu precisa ser o primeiro a fechar.
- **[Busca em profundidade](/conceitos/busca-em-profundidade)**, que segue um caminho até o fim antes de tentar outro.

```ramos
Pilha ou fila?
Atender na ordem em que chegaram -> fila
Voltar pelo caminho por onde vim -> pilha
Fechar na ordem inversa da abertura -> pilha
Explorar primeiro o que está perto -> fila
```

> [!atencao] pop em pilha vazia não avisa
>
> `[].pop()` devolve `undefined`, sem erro. Se `undefined` também puder ser um item, você não distingue "acabou" de "havia um vazio". Confira `length` antes.
