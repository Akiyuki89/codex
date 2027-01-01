> [!definicao]
>
> **Abstração** é dar um **nome e poucos comandos** a algo complicado, para que os outros usem sem conhecer o interior.

> [!analogia] A cafeteira
>
> Você aperta "café". Lá dentro há bomba, resistência, pressão e temperatura, e você não pensa em nada disso. Se um dia trocarem a resistência por outra melhor, **o botão é o mesmo**, e você nem fica sabendo.

```animacao
botao-da-cafeteira-js
```

## Sem abstração

Quem usa precisa conhecer todos os passos, na ordem certa:

```js
const agua = esquentar(pegarAgua(200), 92)
const po = moer(pegarGraos(18), 'fino')
const cafe = passar(agua, po, 25)
```

Errou a temperatura, errou o café. E, se a receita mudar, você altera todos os lugares que fazem café.

## Com abstração

```js cafeteira.js
class Cafeteira {
  fazerCafe(tamanho = 'médio') {
    const ml = this.#medida(tamanho)
    this.#aquecer()
    return `café ${tamanho}, ${ml} ml`
  }

  #medida(tamanho) {
    return { pequeno: 50, médio: 120, grande: 200 }[tamanho]
  }

  #aquecer() {
    // bomba, resistência, espera…
  }
}

const maquina = new Cafeteira()
console.log(maquina.fazerCafe())
console.log(maquina.fazerCafe('grande'))
```

O resultado:

```text saída
café médio, 120 ml
café grande, 200 ml
```

Há **um** botão. Os métodos com `#` são peças internas, e quem está de fora não consegue chamá-los.

## Você já usa abstrações

| Você escreve | E ele esconde |
| --- | --- |
| `lista.sort()` | Um algoritmo de ordenação inteiro |
| `fetch(url)` | Rede, conexão segura, pacotes |
| `console.log(x)` | Como se pinta texto em uma janela |
| `new Date()` | O relógio do sistema |

## Os nomes contam metade

Compare dois jeitos de oferecer a mesma coisa:

| Fala a língua da máquina | Fala a língua de quem usa |
| --- | --- |
| `pedido.setStatus(3)` | `pedido.cancelar()` |
| `conta.update({ saldo: -50 })` | `conta.sacar(50)` |
| `lista.processData()` | `lista.ordenarPorPreco()` |

Na coluna da direita, ninguém precisa perguntar o que é o `3`.

> [!atencao] Não abstraia cedo demais
>
> Com **um** uso só, você não sabe ainda o que varia e vai esconder a coisa errada. Repita uma vez, repita duas. Na terceira, o formato certo costuma aparecer sozinho.
