> [!definicao]
>
> A **fila de prioridade** entrega sempre o item mais urgente, não importa a ordem em que entraram. Aqui, o mais urgente é o que acontece primeiro. Ela é feita com um **monte binário** (*heap*, em inglês).

> [!analogia] A pasta das contas
>
> Na pasta de contas da casa, só interessa **qual vence primeiro**. Essa fica por cima. As outras podem estar meio fora de ordem. Quando a de cima é paga, procura-se a próxima entre poucas candidatas, sem espalhar a pasta inteira na mesa.

```animacao
monte-de-horarios-elevador
```

## O que vai na agenda

Uma pessoa chega às 8h12. Uma porta fecha às 8h13. Alguém vai se cansar de esperar às 8h15. Tudo isso é marcado na mesma agenda, e a simulação só faz uma coisa: tira o próximo, resolve e repete.

De manhã, a agenda já tem as duas mil chegadas do dia. Cada passo tira uma coisa e costuma marcar outra.

## A regra do monte

Pense numa escadinha de chefes. Cada item tem até dois abaixo dele, e **nunca acontece depois deles**. Os dois de baixo não têm ordem entre si. Isso basta para garantir que o do topo é o primeiro de todos.

Não é preciso guardar quem está abaixo de quem. Num vetor, a posição já diz: abaixo da posição `i` ficam `2i + 1` e `2i + 2`.

```ts src/estruturas/fila-de-prioridade.ts
interface Item<T> {
  quando: number
  ordem: number
  valor: T
}

/** Um monte binário: o próximo está sempre no topo, sem manter o resto em ordem. */
export class FilaDePrioridade<T> {
  #monte: Item<T>[] = []
  #marcados = 0

  /** No empate de hora, sai primeiro quem foi marcado primeiro. É isso que torna a simulação repetível. */
  #antes(a: Item<T>, b: Item<T>) {
    return a.quando < b.quando || (a.quando === b.quando && a.ordem < b.ordem)
  }

  marcar(quando: number, valor: T) {
    const item = { quando, ordem: this.#marcados++, valor }
    let i = this.#monte.length
    while (i > 0) {
      const pai = (i - 1) >> 1
      if (!this.#antes(item, this.#monte[pai]!)) break
      this.#monte[i] = this.#monte[pai]! // o pai desce
      i = pai
    }
    this.#monte[i] = item
  }

  tirar(): { quando: number; valor: T } | null {
    const topo = this.#monte[0]
    if (!topo) return null
    const ultimo = this.#monte.pop()!
    if (this.#monte.length > 0) this.#afundar(ultimo)
    return topo
  }

  #afundar(item: Item<T>) {
    const monte = this.#monte
    let i = 0
    for (;;) {
      let filho = 2 * i + 1
      if (filho >= monte.length) break
      if (filho + 1 < monte.length && this.#antes(monte[filho + 1]!, monte[filho]!)) filho++
      if (!this.#antes(monte[filho]!, item)) break
      monte[i] = monte[filho]! // o filho menor sobe
      i = filho
    }
    monte[i] = item
  }
}
```

Para onde olhar:

- **`marcar`** põe o item no fim e o faz subir enquanto o de cima for mais tardio.
- **`tirar`** entrega o topo, pega o último e o faz afundar até achar o lugar dele.
- **Os itens não trocam de lugar dois a dois.** Abrimos um buraco e movemos só o outro. É metade das escritas.
- **`>> 1`** divide por dois e joga fora a sobra.

## Quanto isso poupa

Cada degrau da escadinha dobra o número de itens. Por isso ela é baixa:

| Itens na agenda | Olhar um por um | Degraus do monte |
| --- | --- | --- |
| 15 | 15 | 4 |
| 2.000 | 2.000 | 11 |
| 20.000 | 20.000 | 15 |

Dez vezes mais itens custam quatro degraus a mais. Esse crescimento lento tem nome: **logarítmico**, escrito O(log n). Olhar um por um é **linear**, O(n).

O cronômetro confirma. Na torre com 20 mil viagens, trocar só a agenda de vetor para monte levou o dia simulado de 2.689 para 149 milissegundos. O programa está no [artigo de desempenho](/conceitos/elevadores-do-predio-desempenho).

## O empate

Às 8h12 em ponto, uma porta fecha e uma pessoa chega. Se a chegada vier antes, ela embarca. Se vier depois, perde a viagem, e o resto do dia muda.

O monte sozinho não promete ordem nenhuma entre iguais. Quem sai primeiro depende da arrumação interna, que ninguém vê. Por isso cada item leva o número de marcação, e `#antes` desempata por ele.

Tiramos essa linha para ver. A simulação ainda se repetia, porque o mesmo monte se arruma sempre igual. Mas o dia feito com o monte deixou de ser o dia feito com o vetor. **O resultado passou a depender da peça**, e dois testes falharam.

> [!nao] Ordenar o vetor a cada marcação
>
> Funciona, e é o que muita gente escreve primeiro. Só que ordenar tudo para usar um item é trabalho jogado fora, repetido a cada acontecimento.

> [!atencao] Quando o vetor basta
>
> Com dez ou vinte itens, percorrer um vetor custa quase nada e o código tem cinco linhas. O monte se paga quando a agenda cresce. Meça a sua antes de trocar.
