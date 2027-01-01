> [!definicao]
>
> São os ouvintes **globais** do que escapou: **`error`** para erros comuns e **`unhandledrejection`** para Promises rejeitadas sem `catch`. É a última chance de **ficar sabendo**.

> [!analogia] A caixa-preta
>
> O avião tem uma caixa que grava tudo. Ela **não evita** a queda nem pilota. Serve para alguém entender, depois, o que aconteceu. Não é desculpa para não ter cinto de segurança.

```animacao
caixa-preta-js
```

## No navegador

```html global.html
<script>
  addEventListener('error', (e) => {
    console.log('ERRO:', e.message, '| linha', e.lineno)
    e.preventDefault()
  })
  addEventListener('unhandledrejection', (e) => {
    console.log('PROMISE:', e.reason.message)
    e.preventDefault()
  })
</script>
<script>
  Promise.reject(new Error('o pedido não salvou'))
  cliente.nome
</script>
```

O resultado:

```text saída
ERRO: Uncaught ReferenceError: cliente is not defined | linha 13
PROMISE: o pedido não salvou
```

O `preventDefault` evita a mensagem vermelha do console. Em desenvolvimento, **deixe** a mensagem aparecer. Registre esses ouvintes no **primeiro** script da página, ou eles perdem os erros do começo.

Imagens e scripts que não carregam também disparam `error`, mas **não borbulham**. Para pegá-los: `addEventListener('error', f, true)`, na fase de captura.

## No Node.js

```js servidor.mjs
process.on('uncaughtException', (erro, origem) => {
  console.log('registrar:', erro.message, `(${origem})`)
  process.exitCode = 1
})

setTimeout(() => { throw new Error('no relógio') }, 1)
setTimeout(() => Promise.reject(new Error('na promise')), 5)
```

O resultado:

```text saída
registrar: no relógio (uncaughtException)
registrar: na promise (unhandledRejection)
```

Sem esse ouvinte, qualquer um dos dois **derruba** o programa. E uma Promise sem dono também chega aqui.

## O que fazer depois

| Ambiente | Atitude |
| --- | --- |
| Página | Registrar, e talvez mostrar "algo deu errado" |
| Servidor | Registrar, parar de aceitar pedidos, **encerrar** e deixar reiniciar |
| Script | Deixar cair, com a mensagem |

Por que encerrar o servidor? Porque ninguém sabe em que estado ele ficou: uma transação aberta, uma lista pela metade. Um processo novo começa limpo.

> [!nao] E o "Script error."?
>
> Quando o erro vem de um arquivo de **outro domínio**, o navegador esconde os detalhes. Para vê-los, o arquivo precisa do cabeçalho `Access-Control-Allow-Origin`, e a tag, do atributo `crossorigin`.

> [!atencao] Não é um lugar para tratar erros
>
> Aqui você já não sabe qual botão foi apertado nem o que a pessoa tentava fazer. Se um erro aparece com frequência nesta rede, a correção é pôr um `try` **onde ele nasce**.
