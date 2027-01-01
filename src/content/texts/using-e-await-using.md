> [!definicao]
>
> **`using`** declara uma variável que é **limpa sozinha** ao fim do bloco: o JavaScript chama o método `[Symbol.dispose]()` dela. **`await using`** faz o mesmo quando a limpeza precisa de espera.

> [!analogia] A porta com mola
>
> Em uma porta comum, você precisa lembrar de fechar, e um dia sai correndo e esquece. A porta com **mola** fecha sozinha: saindo devagar, correndo ou **fugindo de um incêndio**.

```animacao
porta-com-mola-js
```

## Antes e depois

```js porta.js
class Porta {
  constructor(nome) {
    this.nome = nome
    console.log('abre', nome)
  }
  [Symbol.dispose]() {
    console.log('fecha', this.nome)
  }
}

function antes() {
  const p = new Porta('antiga')
  try {
    console.log('  trabalha')
  } finally {
    p[Symbol.dispose]()
  }
}

function depois() {
  using p = new Porta('com mola')
  console.log('  trabalha')
}

antes()
depois()
```

O resultado:

```text saída
abre antiga
  trabalha
fecha antiga
abre com mola
  trabalha
fecha com mola
```

## Duas portas, e um erro no meio

```js erro.js
const abrir = (nome) => {
  console.log('abre', nome)
  return { [Symbol.dispose]: () => console.log('fecha', nome) }
}

try {
  using a = abrir('a rua')
  using b = abrir('o depósito')
  throw new Error('incêndio')
} catch (erro) {
  console.log('e então:', erro.message)
}
```

O resultado:

```text saída
abre a rua
abre o depósito
fecha o depósito
fecha a rua
e então: incêndio
```

Fecham na ordem **inversa**, e antes de o `catch` rodar.

## Com espera

```js espera.mjs
const conectar = async () => ({
  consultar: async () => '3 sabores',
  async [Symbol.asyncDispose]() {
    await new Promise((ok) => setTimeout(ok, 5))
    console.log('conexão encerrada')
  },
})

{
  await using banco = await conectar()
  console.log(await banco.consultar())
}
console.log('segue a vida')
```

O resultado:

```text saída
3 sabores
conexão encerrada
segue a vida
```

São dois `await` diferentes: um espera **abrir**; o outro, do `using`, promete esperar **fechar**.

## Para o que não tem dispose

```js pilha.js
function trabalhar() {
  using limpeza = new DisposableStack()
  limpeza.defer(() => console.log('apaga o arquivo temporário'))

  const relogio = limpeza.adopt(setInterval(() => {}, 1000), clearInterval)
  console.log('trabalhando')
}
trabalhar()
console.log('o programa termina, sem relógio esquecido')
```

O resultado:

```text saída
trabalhando
apaga o arquivo temporário
o programa termina, sem relógio esquecido
```

`defer` guarda uma limpeza qualquer. `adopt` junta um valor à função que o encerra.

| Serve para | Exemplos |
| --- | --- |
| Arquivos e conexões | `await using arquivo = await open(...)` |
| Travas | Soltar sempre, mesmo com erro |
| Relógios e ouvintes | `clearInterval`, `removeEventListener` |
| Testes | Desfazer o que a preparação criou |

> [!nao] Já posso usar?
>
> O Node.js e os navegadores mais recentes aceitam. Para alcançar versões antigas, o TypeScript (desde a 5.2) e o Babel traduzem para `try/finally`. Consulte o suporte antes.

> [!atencao] using é const, e vale por bloco
>
> A variável não pode ser trocada, e a limpeza acontece no fim do bloco **em que foi declarada**. Devolver o objeto com `return` entrega algo que **acabou de ser fechado**.
