> [!definicao]
>
> **Desfazer** é voltar ao estado anterior. **Refazer** é avançar de novo para o que foi desfeito. Os dois se fazem com **duas pilhas**: a do passado e a do futuro.

> [!analogia] Os dois montes de fotos
>
> A Bia fotografa o bolo **antes** de cada enfeite e vai pondo as fotos em um monte: o passado. Não gostou? Pega a foto de cima, deixa o bolo igual a ela e guarda a situação de agora no **outro** monte: o futuro. Mudou de ideia? Pega de volta do segundo monte. Mas se ela puser um enfeite **novo**, as fotos do futuro não valem mais, e vão para o lixo.

```animacao
dois-montes-de-fotos-js
```

## Com fotos do estado

```js historico.js
export class Historico {
  #passado = []
  #futuro = []

  constructor(inicial, limite = 100) {
    this.agora = inicial
    this.limite = limite
  }

  mudar(novo) {
    this.#passado.push(this.agora)
    if (this.#passado.length > this.limite) this.#passado.shift()
    this.#futuro = []
    this.agora = novo
  }

  desfazer() {
    if (this.#passado.length === 0) return
    this.#futuro.push(this.agora)
    this.agora = this.#passado.pop()
  }

  refazer() {
    if (this.#futuro.length === 0) return
    this.#passado.push(this.agora)
    this.agora = this.#futuro.pop()
  }

  get pode() {
    return { desfazer: this.#passado.length > 0, refazer: this.#futuro.length > 0 }
  }
}
```

```js bolo.js
import { Historico } from './historico.js'

const h = new Historico(['massa'])
const enfeitar = (x) => h.mudar([...h.agora, x])
const mostrar = (o) => console.log(o.padEnd(16), h.agora.join(' + '))

enfeitar('creme')
enfeitar('uva')
mostrar('dois enfeites')

h.desfazer()
mostrar('desfez')
h.refazer()
mostrar('refez')

h.desfazer()
enfeitar('coco')
mostrar('desfez, e coco')
console.log(h.pode)
```

O resultado:

```text saída
dois enfeites    massa + creme + uva
desfez           massa + creme
refez            massa + creme + uva
desfez, e coco   massa + creme + coco
{ desfazer: true, refazer: false }
```

Depois do coco, a uva **não volta** mais com refazer: um caminho novo apagou o futuro antigo. Todo editor de texto faz assim.

Funciona porque cada mudança cria uma lista **nova**. Se `enfeitar` usasse `h.agora.push(x)`, as fotos do passado mudariam junto. Veja [atualizar sem mutar](/conceitos/atualizar-sem-mutar).

## Com ações que se invertem

Fotografar um documento de duzentas páginas a cada letra é caro. A alternativa é guardar **o que foi feito** e como desfazer:

```js acoes.js
const freezer = { uva: 3, coco: 5 }
const feitas = []

function fazer(acao) {
  acao.fazer()
  feitas.push(acao)
}
const desfazer = () => feitas.pop()?.desfazer()

const vender = (sabor, n) => ({
  fazer: () => (freezer[sabor] -= n),
  desfazer: () => (freezer[sabor] += n),
})

fazer(vender('uva', 2))
fazer(vender('coco', 1))
console.log(freezer)
desfazer()
desfazer()
console.log(freezer)
```

O resultado:

```text saída
{ uva: 1, coco: 4 }
{ uva: 3, coco: 5 }
```

Cada ação carrega o próprio inverso. Esse desenho tem nome: padrão **Command**.

| | Fotos do estado | Ações |
| --- | --- | --- |
| Código | Curto | Um inverso para cada ação |
| Memória | Uma versão por passo | Só o que mudou |
| Erro comum | Mutar sem querer | Inverso que não desfaz tudo |
| Bom para | Formulários, desenhos, telas | Documentos grandes, edição em grupo |

Com objetos imutáveis, as fotos custam menos do que parecem: o que não mudou é **compartilhado** entre elas.

## Detalhes que fazem diferença

- **Agrupe.** Ao digitar "sorvete", ninguém quer apertar Ctrl+Z sete vezes. Junte as letras digitadas com menos de meio segundo entre elas.
- **Limite.** Cem passos costumam bastar, e a memória agradece.
- **Mostre.** Botões apagados quando não há o que desfazer: é para isso que serve `pode`.

> [!atencao] Nem tudo se desfaz
>
> Um e-mail enviado, um pagamento, um arquivo apagado no servidor: não há inverso. Para esses, peça confirmação **antes**, ou espere alguns segundos com um botão "Cancelar" antes de fazer de verdade.
