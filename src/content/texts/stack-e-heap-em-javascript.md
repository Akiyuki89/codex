> [!definicao]
>
> O motor usa duas áreas de memória. A **pilha** (*stack*) guarda as chamadas em andamento e suas variáveis. O **heap** guarda os **objetos**, que podem viver mais do que a função que os criou.

> [!analogia] A mesa e o depósito
>
> Na **mesa** fica só o que você usa neste instante, empilhado, e some quando termina. As coisas grandes ficam no **depósito**. Na mesa há só um **papelzinho**: "a caixa está na prateleira 12". Duas pessoas podem ter o mesmo papelzinho, e a caixa é uma só.

```animacao
mesa-e-deposito-js
```

## O papelzinho copiado

```js papel.js
let a = 8
let b = a        // copia o valor
b = 9
console.log(a, b)

const caixa = { bolas: 1 }
const outra = caixa      // copia o papelzinho
outra.bolas = 5
console.log(caixa.bolas, caixa === outra)
```

O resultado:

```text saída
8 9
5 true
```

## Quanto ocupa

```js ocupa.js
const mb = () => process.memoryUsage().heapUsed / 1024 / 1024
globalThis.gc()
const antes = mb()

let lista = Array.from({ length: 200_000 }, (_, i) => ({ id: i, nome: `cliente ${i}` }))
globalThis.gc()
console.log('com a lista, cresceu mais de 10 MB?', mb() - antes > 10)

lista = null
globalThis.gc()
console.log('sem ela, voltou a menos de 2 MB?', mb() - antes < 2)
```

O resultado:

```text saída
com a lista, cresceu mais de 10 MB? true
sem ela, voltou a menos de 2 MB? true
```

O `--expose-gc` permite chamar o coletor à mão. Serve para **experiências**, e não para produção.

## Lado a lado

| | Pilha | Heap |
| --- | --- | --- |
| Guarda | Chamadas e variáveis locais | Objetos, listas, funções, textos |
| Tamanho | Pequeno: cerca de 1 MB | Grande: de centenas de MB a alguns GB |
| Limpeza | Ao sair da função | Pelo coletor de lixo |
| Quando estoura | `Maximum call stack size exceeded` | `JavaScript heap out of memory` |

No Node.js, `--max-old-space-size=4096` aumenta o heap para 4 GB. Antes de usar, descubra **por que** encheu.

> [!nao] Números ficam mesmo na pilha?
>
> É um modelo, e não uma lei. A linguagem não diz onde cada coisa mora, e os motores otimizam: uma variável capturada por uma closure vai para o heap, e um objeto que não sai da função pode nem ser criado. O que **sempre** vale é: primitivos se copiam por valor, e objetos são compartilhados.

> [!atencao] const não protege a caixa
>
> `const caixa` impede trocar o **papelzinho**. O conteúdo da caixa muda à vontade. Para travar o conteúdo, `Object.freeze`.
