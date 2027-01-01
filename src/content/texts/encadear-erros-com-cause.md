> [!definicao]
>
> **`cause`** guarda, dentro de um erro novo, o **erro que deu origem** a ele. Você conta o problema com palavras da sua camada, e o detalhe técnico continua lá.

> [!analogia] O recado que sobe
>
> O técnico diz: "fusível 3 queimou". A gerente conta à diretora: "**a loja está sem luz**", e anexa o bilhete do técnico. A diretora entende; e quem for consertar **ainda tem o bilhete**.

```animacao
recado-com-anexo-js
```

## Como se escreve

```js cause.js
function lerConfiguracao(texto) {
  try {
    return JSON.parse(texto)
  } catch (erro) {
    throw new Error('A configuração da loja é inválida', { cause: erro })
  }
}

try {
  lerConfiguracao('{aberta: sim}')
} catch (erro) {
  console.log(erro.message)
  console.log('  porque:', erro.cause.name)
}
```

O resultado:

```text saída
A configuração da loja é inválida
  porque: SyntaxError
```

## Percorrer a corrente

```js corrente.js
const a = new Error('conexão recusada')
const b = new Error('não consegui ler os pedidos', { cause: a })
const c = new Error('a página não abriu', { cause: b })

for (let e = c, n = 0; e; e = e.cause, n++) {
  console.log('  '.repeat(n) + e.message)
}
```

O resultado:

```text saída
a página não abriu
  não consegui ler os pedidos
    conexão recusada
```

`console.error(c)` já mostra tudo isso sozinho, com as pilhas.

## Nem toda causa é um erro

```js dados.js
const resposta = { status: 422, campo: 'bolas' }
const erro = new Error('Pedido recusado', { cause: resposta })

console.log(erro.cause.campo)
```

O resultado:

```text saída
bolas
```

| Jeito | O que se perde |
| --- | --- |
| `throw new Error('falhou')` | O motivo real |
| `throw new Error('falhou: ' + e.message)` | O tipo e a pilha do original |
| `throw new Error('falhou', { cause: e })` | Nada |

> [!atencao] Embrulhar demais
>
> Se cada função embrulha o erro, você lê oito frases até o motivo. Embrulhe na **fronteira** entre assuntos: do arquivo para a configuração, do HTTP para o pedido. No meio do caminho, deixe passar.
