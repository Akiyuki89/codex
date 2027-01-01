> [!definicao]
>
> **Delegar** é atender a um pedido **encaminhando-o** a outro objeto, guardado dentro do seu. Quem usa fala com você, e você fala com o especialista.

> [!analogia] O garçom
>
> Você pede ao **garçom**, e não ao cozinheiro. Ele leva o pedido, traz o prato e, se trocarem o cozinheiro amanhã, nada muda para você. Ele também filtra: ninguém na mesa consegue mandar **desligar o fogão**.

```animacao
garcom-e-cozinha-js
```

## Um exemplo

```js fila.js
class FilaDoBalcao {
  #lista = []

  entrar(nome) {
    this.#lista.push(nome)
  }
  chamar() {
    return this.#lista.shift()
  }
  get tamanho() {
    return this.#lista.length
  }
}

const fila = new FilaDoBalcao()
fila.entrar('Ana')
fila.entrar('Rui')
console.log(fila.chamar(), fila.tamanho)
console.log(typeof fila.splice)
```

O resultado:

```text saída
Ana 1
undefined
```

Por dentro é uma lista. Por fora, só três ações. Ninguém fura a fila com `splice`, porque o `splice` **não foi repassado**.

Se um dia a lista ficar lenta, troca-se por outra estrutura, e quem usa `FilaDoBalcao` nem percebe.

## Comparada com a herança

| | `extends Array` | Delegar |
| --- | --- | --- |
| Métodos visíveis | Todos os da lista | Os que você escolheu |
| Regras suas | Dá para furar | Sempre valem |
| Trocar o interior | Não dá | Dá |
| Trabalho | Nenhum | Escrever cada repasse |

## Repassar uma parte

```js parte.js
class Loja {
  #caixa = { total: 0, somar(v) { this.total += v } }
  #avisos = []

  vender(valor) {
    this.#caixa.somar(valor)
    this.#avisos.push(`venda de ${valor}`)
  }
  get faturamento() {
    return this.#caixa.total
  }
  get ultimoAviso() {
    return this.#avisos.at(-1)
  }
}

const loja = new Loja()
loja.vender(16)
loja.vender(8)
console.log(loja.faturamento, loja.ultimoAviso)
```

O resultado:

```text saída
24 venda de 8
```

`vender` coordena dois ajudantes. Quem chama vê **uma** ação.

> [!nao] Protótipos também delegam
>
> Quando um objeto não tem o método e a busca sobe para o protótipo, alguns autores chamam isso de delegação. A palavra é a mesma; lá, o JavaScript repassa sozinho.

> [!atencao] Repassar demais é sinal
>
> Se a sua classe tem vinte métodos que só fazem `return this.#x.metodo()`, ela não acrescenta nada. Entregue o objeto de dentro, ou pergunte por que os dois estão separados.
