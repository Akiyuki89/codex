> [!definicao]
>
> **Programar para a interface** é fazer o seu código depender de **o que** uma peça faz, e não de **qual** peça é. Em vez de pedir "o banco PostgreSQL", peça "algo que saiba guardar e buscar caixas".

> [!analogia] "Preciso de um motorista"
>
> O Téo não escreve no quadro "preciso **do Davi**". Escreve "preciso de **alguém com carteira**". Se o Davi adoece, a Lia assume. Se o quadro citasse o nome, o galpão pararia. O que o trabalho exige é a carteira, e não a pessoa.

```animacao
alguem-com-carteira-ts
```

## Amarrado a uma peça

```ts
class Despacho {
  private banco = new BancoPostgres('servidor-da-empresa')

  async enviar(codigo: string) {
    const caixa = await this.banco.consultar(`...`)
    // ...
  }
}
```

Para testar `enviar`, é preciso um banco ligado. Para trocar de banco, é preciso reescrever a classe. Este trecho é só para ler: não foi executado.

## Citando o contrato

```ts despacho.ts
interface Estoque {
  buscar(codigo: string): Promise<{ codigo: string; peso: number } | null>
}

async function despachar(codigo: string, estoque: Estoque) {
  const caixa = await estoque.buscar(codigo)

  if (caixa === null) return 'não encontrada'
  return caixa.peso > 30 ? 'vai de caminhão' : 'vai de moto'
}

const deMentira: Estoque = {
  async buscar(codigo) {
    if (codigo === 'A1') return { codigo, peso: 4 }
    if (codigo === 'B2') return { codigo, peso: 80 }
    return null
  },
}

console.log(await despachar('A1', deMentira))
console.log(await despachar('B2', deMentira))
console.log(await despachar('Z9', deMentira))

export {}
```

O resultado:

```text saída
vai de moto
vai de caminhão
não encontrada
```

Testamos a regra inteira sem banco nenhum. No programa de verdade, entra uma classe que fala com o banco e tem o mesmo método `buscar`.

## Duas peças, a mesma tomada

```ts pecas.ts
interface Estoque {
  buscar(codigo: string): Promise<number | null>
}

class EstoqueEmMemoria implements Estoque {
  #pesos = new Map([['A1', 4]])

  async buscar(codigo: string) {
    return this.#pesos.get(codigo) ?? null
  }
}

class EstoqueComRegistro implements Estoque {
  #dentro: Estoque

  constructor(dentro: Estoque) {
    this.#dentro = dentro
  }

  async buscar(codigo: string) {
    console.log('buscando', codigo)
    return this.#dentro.buscar(codigo)
  }
}

const estoque: Estoque = new EstoqueComRegistro(new EstoqueEmMemoria())
console.log(await estoque.buscar('A1'))

export {}
```

O resultado:

```text saída
buscando A1
4
```

A segunda **embrulha** a primeira e acrescenta um registro. Quem usa `estoque` não percebe diferença.

## Quem escreve o contrato

Um engano comum é copiar **todos** os métodos da biblioteca para a interface. O contrato deve ter só o que **quem usa** precisa:

| Contrato copiado da peça | Contrato de quem usa |
| --- | --- |
| `connect`, `query`, `close`, `transaction`... | `buscar(codigo)` |
| Fala de tabelas e consultas | Fala de caixas |
| Trocar de banco muda o contrato | Trocar de banco não muda |

## Sem exagero

```ramos
Preciso de uma interface aqui?
A peça fala com rede, banco, disco ou relógio -> Sim, vai ajudar nos testes
Há duas versões de verdade -> Sim
É uma função de cálculo, sem nada de fora -> Não, chame direto
Só para "ficar bonito" -> Não
```

> [!atencao] O contrato não garante o comportamento
>
> Duas peças podem ter o mesmo formato e agir diferente: uma devolve `null`, outra lança erro. O tipo não pega isso. Escreva um conjunto de testes e rode-o contra **todas** as versões.
