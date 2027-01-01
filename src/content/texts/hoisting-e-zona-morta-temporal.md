> [!definicao]
>
> **Hoisting** é o efeito de o motor **conhecer os nomes antes** de executar as linhas. **Zona morta temporal** é o trecho entre o começo do bloco e a linha em que o `let` ou o `const` nasce: o nome já existe, e usá-lo ali é erro.

> [!analogia] A lista de chamada
>
> Antes da aula, a professora lê a **lista de chamada**: já sabe todos os nomes. O aluno *function* chegou cedo e está **sentado**. O *var* deixou a **mochila** na cadeira: o lugar existe, mas não há ninguém. O *let* e o *const* têm uma placa na cadeira: "**não sente, ele ainda vai chegar**".

```animacao
lista-de-chamada-js
```

## Três nomes usados antes da hora

```js funcao.js
console.log(servir('uva'))

function servir(sabor) {
  return `Saindo ${sabor}!`
}
```

O resultado:

```text saída
Saindo uva!
```

```js var.js
console.log(sabor)
var sabor = 'uva'
console.log(sabor)
```

O resultado:

```text saída
undefined
uva
```

```js let.js
console.log(sabor)
let sabor = 'uva'
```

O resultado:

```text saída
ReferenceError: Cannot access 'sabor' before initialization
```

| Criado com | Antes da linha |
| --- | --- |
| `function nome() {}` | Funciona |
| `var` | `undefined`, sem aviso |
| `let`, `const`, `class` | Erro |
| `const f = () => {}` | Erro: é um `const` como outro qualquer |

O `undefined` silencioso do `var` é **o pior** dos três, porque o programa continua com um valor errado. O erro do `let` é um favor.

## A zona morta tem tamanho

Ela vai do `{` até a linha da criação, mesmo que exista outro com o mesmo nome do lado de fora:

```js zona.js
const sabor = 'uva'

{
  try {
    console.log(sabor)
  } catch (erro) {
    console.log(erro.message)
  }
  const sabor = 'coco'
  console.log(sabor)
}
```

O resultado:

```text saída
Cannot access 'sabor' before initialization
coco
```

Dentro do bloco há um `sabor` **próprio**. O motor já sabe disso e se recusa a pegar o de fora.

## "Temporal" é sobre tempo, não sobre lugar

O que conta é **quando** roda, e não a ordem das linhas:

```js tempo.js
function mostrar() {
  console.log(preco)
}

const preco = 8
mostrar()
```

O resultado:

```text saída
8
```

A função usa `preco` em uma linha acima, e está tudo bem: quando ela **foi chamada**, o preço já existia.

> [!atencao] Nada sobe de verdade
>
> Muitos tutoriais dizem que as declarações "sobem para o topo". Nenhuma linha muda de lugar. O motor só passa os olhos pelo trecho antes de começar.
