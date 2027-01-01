> [!definicao]
>
> Um **`Error`** é um objeto que descreve um problema. Tem **`name`** (o tipo), **`message`** (a explicação) e **`stack`** (o caminho até ele).

> [!analogia] O boletim de ocorrência
>
> **Tipo**: "colisão". **Relato**: "bateu no poste". **Croqui**: por quais ruas o carro veio até ali. Sem o croqui, você sabe o que houve, e não como chegou lá.

```animacao
boletim-de-ocorrencia-js
```

## As partes

```js partes.js
function servir() {
  return new Error('acabou o coco')
}
const erro = servir()

console.log(erro.name)
console.log(erro.message)
console.log(erro.stack.split('\n').slice(0, 2).map((l) => l.replace(/\(.*\//, '(')).join('\n'))
console.log(String(erro))
```

O resultado:

```text saída
Error
acabou o coco
Error: acabou o coco
    at servir (partes.js:2:10)
Error: acabou o coco
```

A pilha é montada quando o erro é **criado**, e não quando é lançado. Criar um erro não interrompe nada: quem interrompe é o `throw`.

## A surpresa do JSON

```js json.js
const erro = new Error('acabou o coco')

console.log(JSON.stringify(erro))
console.log(JSON.stringify({ nome: erro.name, mensagem: erro.message }))
```

O resultado:

```text saída
{}
{"nome":"Error","mensagem":"acabou o coco"}
```

`message` e `stack` são propriedades **não enumeráveis**, e o JSON só leva as enumeráveis. Muitos registros de erro cheios de `{}` nasceram aqui.

## Reconhecer

```js reconhecer.js
const e = new TypeError('x')

console.log(e instanceof TypeError, e instanceof Error)
console.log(Error.isError(e), Error.isError({ message: 'finjo ser um erro' }))
```

O resultado:

```text saída
true true
true false
```

`instanceof` falha com erros vindos de um **iframe** ou de outro contexto. `Error.isError`, mais recente, não. Confira o suporte antes de usar.

## Decidir pelo tipo, e não pelo texto

```js
// frágil: muda com o navegador e com a versão
if (erro.message === 'Failed to fetch') { /* … */ }

// firme
if (erro.name === 'AbortError') { /* … */ }
if (erro.code === 'ENOENT') { /* … */ }      // erros do Node.js têm code
```

| Propriedade | Para quem |
| --- | --- |
| `name`, `code` | O seu código decidir |
| `message` | Quem desenvolve ler |
| `stack` | Quem investiga |
| `cause` | Ver o erro que deu origem |

> [!atencao] A mensagem do erro não é para o cliente
>
> "Cannot read properties of undefined (reading 'total')" assusta e não ajuda. E pode revelar nomes de tabelas e caminhos do servidor. Mostre uma frase sua, com o próximo passo, e guarde a original no registro.
