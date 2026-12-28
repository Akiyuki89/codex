> [!definicao]
>
> A **lista ligada** guarda itens em que cada um aponta para o vizinho. A **árvore de busca** guarda valores em ordem: menores para um lado, maiores para o outro. Uma cuida das pessoas no andar, a outra das paradas da cabine.

> [!analogia] O trenzinho da festa
>
> Num trenzinho de festa, cada um segura o ombro da pessoa da frente. Se alguém no meio cansa e sai, **os dois vizinhos se juntam** e o trem segue. Ninguém precisa contar do começo para saber quem saiu.

```animacao
trenzinho-de-espera-elevador
```

## A fila de quem espera

Duas coisas acontecem com quem espera. Ou a cabine chega e a pessoa entra, ou ela perde a paciência e vai pela escada. No segundo caso, ela pode estar em qualquer lugar da fila.

Num vetor, sair do meio pede dois passeios: procurar a pessoa e puxar todos os de trás uma casa para a frente. Na lista ligada, são duas trocas de mão:

```ts src/estruturas/lista-ligada.ts
interface Lugar<T> {
  valor: T
  antes: Lugar<T> | null
  depois: Lugar<T> | null
}

/** Cada um conhece quem está antes e quem está depois. Ninguém tem número. */
export class ListaLigada<T> {
  #primeiro: Lugar<T> | null = null
  #ultimo: Lugar<T> | null = null
  tamanho = 0

  /** Devolve a função que tira esta pessoa da fila, esteja ela onde estiver. */
  entrar(valor: T): () => void {
    const lugar: Lugar<T> = { valor, antes: this.#ultimo, depois: null }
    if (this.#ultimo) this.#ultimo.depois = lugar
    else this.#primeiro = lugar
    this.#ultimo = lugar
    this.tamanho++
    return () => this.#sair(lugar)
  }

  #sair(lugar: Lugar<T>) {
    if (lugar.antes) lugar.antes.depois = lugar.depois
    else this.#primeiro = lugar.depois
    if (lugar.depois) lugar.depois.antes = lugar.antes
    else this.#ultimo = lugar.antes
    this.tamanho--
  }

  /** Quem está sendo visitado pode sair durante a visita: o próximo já foi anotado. */
  *[Symbol.iterator](): Generator<T> {
    for (let lugar = this.#primeiro; lugar; ) {
      const proximo: Lugar<T> | null = lugar.depois
      yield lugar.valor
      lugar = proximo
    }
  }
}
```

Para onde olhar:

- **`entrar` devolve `() => this.#sair(lugar)`.** Essa função lembra do lugar da pessoa. É uma **closure**: uma função que carrega consigo o que estava em volta quando nasceu.
- **O `lugar` nunca sai do arquivo.** Quem usa a fila não consegue bagunçar os vizinhos por engano.
- **`*[Symbol.iterator]`** ensina a lista a funcionar dentro de um `for...of`.
- **O próximo é anotado antes do `yield`.** Quando a porta abre, percorremos a fila e cada um que entra na cabine sai da lista durante a visita. Sem a anotação, o passeio dependeria de alguém que acabou de ir embora.

## As paradas da cabine

A cabine precisa de duas respostas: qual é a próxima parada **acima** daqui? E **abaixo**?

Numa árvore de busca, cada andar guardado divide os outros em dois grupos. Procurar é descer escolhendo um lado, e o outro lado inteiro é descartado:

```ts src/estruturas/arvore.ts
interface No {
  andar: number
  menores: No | null
  maiores: No | null
}

/** Guarda andares sem repetir e responde rápido: qual é o próximo acima? E abaixo? */
export class Arvore {
  #raiz: No | null = null

  por(andar: number) {
    this.#raiz = inserir(this.#raiz, andar)
  }

  tirar(andar: number) {
    this.#raiz = remover(this.#raiz, andar)
  }

  tem(andar: number) {
    let no = this.#raiz
    while (no && no.andar !== andar) no = andar < no.andar ? no.menores : no.maiores
    return no !== null
  }

  acima(andar: number): number | null {
    let melhor: number | null = null
    for (let no = this.#raiz; no; ) {
      if (no.andar > andar) {
        melhor = no.andar // serve, mas talvez haja um mais perto à esquerda
        no = no.menores
      } else no = no.maiores
    }
    return melhor
  }

  abaixo(andar: number): number | null {
    let melhor: number | null = null
    for (let no = this.#raiz; no; ) {
      if (no.andar < andar) {
        melhor = no.andar
        no = no.maiores
      } else no = no.menores
    }
    return melhor
  }
}

function inserir(no: No | null, andar: number): No {
  if (!no) return { andar, menores: null, maiores: null }
  if (andar < no.andar) no.menores = inserir(no.menores, andar)
  else if (andar > no.andar) no.maiores = inserir(no.maiores, andar)
  return no
}

function remover(no: No | null, andar: number): No | null {
  if (!no) return null
  if (andar < no.andar) no.menores = remover(no.menores, andar)
  else if (andar > no.andar) no.maiores = remover(no.maiores, andar)
  else if (!no.menores) return no.maiores
  else if (!no.maiores) return no.menores
  else {
    // Dois filhos: o menor dos maiores assume o lugar.
    let herdeiro = no.maiores
    while (herdeiro.menores) herdeiro = herdeiro.menores
    no.andar = herdeiro.andar
    no.maiores = remover(no.maiores, herdeiro.andar)
  }
  return no
}
```

Para onde olhar:

- **`acima`** guarda o melhor até agora e tenta achar um mais perto. Quando não há mais para onde descer, o último guardado é a resposta.
- **`inserir` e `remover` são recursivas.** Cada uma resolve um nó e entrega o resto a uma cópia de si mesma, com uma árvore menor. A parada é a árvore vazia.
- **Remover quem tem dois filhos** é a parte difícil. O herdeiro é o menor dos maiores: ele é maior que todos de um lado e menor que todos do outro.

**Como a árvore acha a próxima acima do 7**

```fluxo
Está no 10 | serve, mas pode haver mais perto
Desce para os menores | chega ao 5
O 5 fica abaixo do 7 | vai para os maiores
Chega ao 8 | serve, e é mais perto
Não há mais para onde ir | a resposta é 8
```

## O ponto fraco desta árvore

Coloque os andares 1, 2, 3, 4 e 5 nessa ordem. Cada um vira filho maior do anterior, e a árvore se torna uma fila comprida, com todo o custo e nenhuma vantagem.

Bibliotecas usam árvores que se equilibram sozinhas. Aqui decidimos não fazer isso: um prédio tem no máximo algumas dezenas de andares, e a árvore torta ainda é pequena.

## Valeu a pena?

Seremos francos. Com a agenda ainda lenta, trocar o vetor por qualquer uma das duas **não mudou o tempo do programa**. Depois que a agenda ficou rápida, cada uma contou uma história:

- **A árvore ajudou.** Na torre de 60 andares, o dia caiu de 149 para 89 milissegundos. A cabine pergunta pela próxima parada a cada andar, e a versão com vetor cria uma lista nova a cada pergunta.
- **A lista ligada não ajudou em nada.** As filas daqui têm poucas pessoas, e procurar entre poucas é rápido de qualquer jeito.

Mantivemos a lista porque ela mostra a ideia e aguenta uma fila de milhares. Num projeto só nosso, ficaria o vetor.

> [!nao] Remover da lista e esquecer uma ponta
>
> Quem sai pode ser o primeiro ou o último. Apagamos de propósito a linha que corrige `#ultimo`, e cinco testes falharam: as pessoas seguintes entravam atrás de alguém que já tinha saído.

> [!atencao] Lista ligada costuma perder para o vetor
>
> Vetores ficam juntos na memória, e o processador gosta disso. A lista ganha num caso específico: muitas saídas do meio, com o lugar já em mãos. Fora dele, comece pelo vetor.
