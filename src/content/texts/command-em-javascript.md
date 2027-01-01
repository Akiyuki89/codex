> [!definicao]
>
> **Command** transforma uma ação em um **objeto**: em vez de só executar, você guarda **o que foi feito** e **como voltar**. Com isso, dá para desfazer, refazer, repetir e enfileirar.

> [!analogia] O caderno do balcão
>
> A Bia anota cada mudança: "pus 2 de uva", "tirei 1 de coco". Errou? Olha a **última linha** e faz o contrário. Sem o caderno, ela saberia só como está **agora**, e não como chegou ali.

```animacao
caderno-do-balcao-js
```

## Montando

```js editor.js
class Historico {
  #feitos = []
  #desfeitos = []

  executar(comando) {
    comando.fazer()
    this.#feitos.push(comando)
    this.#desfeitos = []
  }
  desfazer() {
    const c = this.#feitos.pop()
    if (!c) return
    c.desfazer()
    this.#desfeitos.push(c)
  }
  refazer() {
    const c = this.#desfeitos.pop()
    if (!c) return
    c.fazer()
    this.#feitos.push(c)
  }
}

const pedido = []
const adicionar = (item) => ({
  fazer: () => pedido.push(item),
  desfazer: () => pedido.pop(),
})

const h = new Historico()
h.executar(adicionar('uva'))
h.executar(adicionar('coco'))
console.log('depois de dois:', pedido)

h.desfazer()
console.log('desfez:        ', pedido)

h.refazer()
console.log('refez:         ', pedido)
```

O resultado:

```text saída
depois de dois: [ 'uva', 'coco' ]
desfez:         [ 'uva' ]
refez:          [ 'uva', 'coco' ]
```

O `Historico` não sabe o que é um sabor. Ele serve para um editor de texto, um desenho ou uma planilha.

## Guardar o que havia antes

Para desfazer uma **troca**, o comando precisa lembrar o valor antigo:

```js trocar.js
const trocar = (obj, campo, novo) => {
  const antigo = obj[campo]
  return {
    fazer: () => (obj[campo] = novo),
    desfazer: () => (obj[campo] = antigo),
  }
}

const pote = { sabor: 'uva' }
const c = trocar(pote, 'sabor', 'coco')
c.fazer()
console.log(pote)
c.desfazer()
console.log(pote)
```

O resultado:

```text saída
{ sabor: 'coco' }
{ sabor: 'uva' }
```

## Por que limpar os desfeitos

Você escreveu "uva", desfez e escreveu "menta". Refazer "uva" agora **não faz sentido**: a história tomou outro rumo. Por isso `executar` esvazia a segunda pilha. Todo editor que você usa faz assim.

## Outro caminho: guardar fotos

| | Comandos | Foto do estado inteiro |
| --- | --- | --- |
| Memória | Pouca | Muita, se o estado é grande |
| Cada ação nova | Exige escrever a volta | De graça |
| Combina com | Editores grandes | Estados pequenos e imutáveis |

> [!atencao] Nem tudo tem volta
>
> Enviar um e-mail ou cobrar um cartão não se desfaz. Para esses, a ação contrária é **outra ação** (estornar, pedir desculpas), e a tela deve avisar antes.
