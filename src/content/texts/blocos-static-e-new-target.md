> [!definicao]
>
> O **bloco `static`** é um trecho que roda **uma vez**, quando a classe é definida. **`new.target`** é um valor que existe dentro do `constructor` e diz **qual classe** foi usada no `new`.

> [!analogia] Abrir a fábrica
>
> Antes de sair o primeiro pote, alguém acende a luz, liga as máquinas e confere o estoque. Isso acontece **uma vez**, e não a cada pote: é o bloco `static`. E cada pedido que chega traz escrito o que foi encomendado: "**picolé**", e não só "produto". É o `new.target`.

```animacao
abrir-a-fabrica-js
```

## O bloco

```js bloco.js
class Cardapio {
  static precos = new Map()
  static maisCaro

  static {
    console.log('(preparando o cardápio)')
    const base = [['uva', 8], ['coco', 9], ['pistache', 14]]
    for (const [sabor, preco] of base) this.precos.set(sabor, preco)
    this.maisCaro = base.toSorted((a, b) => b[1] - a[1])[0][0]
  }
}

console.log('programa começou')
console.log(Cardapio.precos.get('uva'), Cardapio.maisCaro)
new Cardapio()
new Cardapio()
```

O resultado:

```text saída
(preparando o cardápio)
programa começou
8 pistache
```

A mensagem saiu uma vez só, antes de tudo, mesmo com dois objetos criados depois.

O bloco enxerga os campos `#privados` da classe, o que um código de fora não conseguiria.

## new.target

```js alvo.js
class Produto {
  constructor() {
    console.log('pediram:', new.target.name)
  }
}
class Picole extends Produto {}

new Produto()
new Picole()
```

O resultado:

```text saída
pediram: Produto
pediram: Picole
```

O `constructor` é o mesmo nos dois casos. O `new.target` mostra por qual porta entraram.

Em uma função comum, ele revela se houve `new`:

```js funcao.js
function Pote(sabor) {
  if (!new.target) return new Pote(sabor)
  this.sabor = sabor
}

console.log(Pote('uva').sabor, new Pote('coco').sabor)
```

O resultado:

```text saída
uva coco
```

## Para que serve na prática

| Recurso | Onde aparece |
| --- | --- |
| Bloco `static` | Tabelas montadas em várias linhas; `try/catch` ao preparar um campo |
| `new.target` | Impedir que a classe mãe seja criada direto; bibliotecas |

> [!atencao] Trabalho pesado no bloco static trava a abertura
>
> Ele roda ao **carregar** o arquivo, mesmo que ninguém use a classe. Ler um arquivo grande ali deixa o programa lento para abrir. Prefira preparar no primeiro uso.
