> [!definicao]
>
> Um **`WeakRef`** guarda uma referência **fraca**: permite usar o objeto **se ele ainda existir**, sem impedir o coletor de apagá-lo. O **`FinalizationRegistry`** chama uma função **algum tempo depois** de um objeto ser apagado.

> [!analogia] O endereço anotado
>
> Ter o endereço de um amigo não o impede de **se mudar**. Quando precisar, você vai até lá e vê: ou ele abre a porta, ou a casa está vazia. Quem segura alguém na cidade são outras coisas, e não a sua agenda.

```animacao
endereco-anotado-js
```

## Ver a diferença

```js fraca.js
let foto = { nome: 'praia.jpg', bytes: new Array(1000).fill(0) }
const endereco = new WeakRef(foto)

console.log('ainda existe:', endereco.deref()?.nome)

foto = null                                   // ninguém mais segura
await new Promise((ok) => setTimeout(ok))     // espera esta volta terminar
globalThis.gc()
console.log('depois da limpeza:', endereco.deref()?.nome)
```

```text saída
ainda existe: praia.jpg
depois da limpeza: undefined
```

Depois de um `deref()`, o objeto fica garantido até o fim da volta atual do event loop. Por isso a espera antes da limpeza.

## Um cache que não segura

```js cache.js
const guardados = new Map()
const limpar = new FinalizationRegistry((chave) => {
  if (!guardados.get(chave)?.deref()) guardados.delete(chave)
})

function carregar(nome) {
  const jaTem = guardados.get(nome)?.deref()
  if (jaTem) return jaTem

  console.log('lendo do disco:', nome)
  const imagem = { nome, pixels: new Array(1000).fill(0) }
  guardados.set(nome, new WeakRef(imagem))
  limpar.register(imagem, nome)
  return imagem
}

const a = carregar('praia.jpg')
const b = carregar('praia.jpg')
console.log('a mesma?', a === b)
```

O resultado:

```text saída
lendo do disco: praia.jpg
a mesma? true
```

Enquanto alguém usa a imagem, todos dividem a mesma. Quando ninguém usa, ela some.

Sem o registro, sobrariam no `Map` **chaves** apontando para nada.

## Qual ferramenta

| Preciso | Use |
| --- | --- |
| Guardar dados extras **sobre** um objeto | `WeakMap` |
| Marcar objetos já vistos | `WeakSet` |
| Dividir objetos caros por um nome | `WeakRef` com registro |
| Cache comum de respostas | `Map` com **limite** |
| Fechar arquivo ou conexão | `using`, ou um `close()` explícito |

> [!atencao] Não feche nada no FinalizationRegistry
>
> O aviso pode vir segundos depois, ou **nunca**: se o programa terminar antes, ninguém é avisado. Serve para faxina opcional. Para liberar um recurso de verdade, escreva o código que libera.
