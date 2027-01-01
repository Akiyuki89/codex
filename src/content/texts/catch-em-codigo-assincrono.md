> [!definicao]
>
> Um `try` só protege o que roda **enquanto ele está aberto**. Código assíncrono roda **depois**. A rede precisa estar no lugar onde o código **vai executar**, e não onde foi agendado.

> [!analogia] O guarda-chuva de amanhã
>
> Abrir o guarda-chuva **hoje** não protege da chuva de amanhã. Ou você o leva junto (o `try` dentro da função), ou alguém espera com ele na porta (o `await`).

```animacao
guarda-chuva-de-amanha-js
```

## Cada caso, o seu lugar

```js casos.mjs
const falhar = async () => { throw new Error('caiu') }

// 1. relógio: o try vai dentro
setTimeout(() => {
  try {
    throw new Error('no relógio')
  } catch (e) {
    console.log('1.', e.message)
  }
}, 1)

// 2. await: o try fica em volta
try {
  await falhar()
} catch (e) {
  console.log('2.', e.message)
}

// 3. sem await: catch na própria promise
falhar().catch((e) => console.log('3.', e.message))
```

O resultado:

```text saída
2. caiu
3. caiu
1. no relógio
```

## Nos eventos

```html evento.html
<button>Salvar</button>
<script>
  const botao = document.querySelector('button')

  botao.addEventListener('click', () => { throw new Error('defeito no primeiro') })
  botao.addEventListener('click', () => console.log('o segundo rodou assim mesmo'))

  try {
    botao.click()
    console.log('e o try de fora nem soube')
  } catch {
    console.log('peguei')
  }
</script>
```

O resultado:

```text saída
[erro] Uncaught Error: defeito no primeiro
o segundo rodou assim mesmo
e o try de fora nem soube
```

O navegador isola cada ouvinte. Um erro em um deles vai para o console e **não chega** a quem disparou o evento.

## Um ajudante para eventos

Para não repetir o mesmo `try` em cada botão:

```js ajudante.js
const protegido = (f) => async (...args) => {
  try {
    await f(...args)
  } catch (erro) {
    console.log('avisar a pessoa:', erro.message)
  }
}

const aoClicar = protegido(async (sabor) => {
  throw new Error(`sem ${sabor}`)
})
aoClicar('uva')
```

O resultado:

```text saída
avisar a pessoa: sem uva
```

| Onde o erro nasce | Onde pôr o catch |
| --- | --- |
| Linha comum | `try` em volta |
| Depois de um `await` | `try` em volta do `await` |
| Promise que ninguém espera | `.catch` nela |
| `setTimeout`, evento, callback | `try` **dentro** da função |
| Stream ou emissor do Node.js | Ouvir o evento `error` |

> [!atencao] O emissor sem ouvinte de erro
>
> No Node.js, se um emissor dispara `error` e ninguém escuta, o processo **cai**. Arquivos, conexões e servidores são emissores. Sempre: `fluxo.on('error', tratar)`.
