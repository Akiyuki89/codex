> [!definicao]
>
> O pacote **`container`** traz três recipientes: **`heap`** (fila de prioridade), **`list`** (lista encadeada) e **`ring`** (anel). Eles existem para casos em que o slice faria trabalho demais.

> [!analogia] A triagem do pronto-socorro
>
> A fila não anda por ordem de chegada. A enfermeira olha e chama **o mais grave**. Chegou alguém pior? Passa na frente. Ela não precisa arrumar a sala toda por gravidade: basta saber, a cada vez, **quem é o próximo**.

```animacao
triagem-go
```

## heap: o próximo mais urgente

O `heap` organiza um slice seu. Em troca, pede cinco métodos:

```go
type Paciente struct {
	Nome      string
	Gravidade int
}

type Triagem []Paciente

func (t Triagem) Len() int           { return len(t) }
func (t Triagem) Less(i, j int) bool { return t[i].Gravidade > t[j].Gravidade } // mais grave antes
func (t Triagem) Swap(i, j int)      { t[i], t[j] = t[j], t[i] }

func (t *Triagem) Push(x any) { *t = append(*t, x.(Paciente)) }

func (t *Triagem) Pop() any {
	velho := *t
	ultimo := velho[len(velho)-1]
	*t = velho[:len(velho)-1]
	return ultimo
}
```

Com eles prontos, usar é curto:

```go
sala := &Triagem{{"Ana", 2}, {"Bia", 5}, {"Caio", 1}}
heap.Init(sala)

heap.Push(sala, Paciente{"Duda", 4})

for sala.Len() > 0 {
	p := heap.Pop(sala).(Paciente)
	fmt.Println(p.Gravidade, p.Nome)
}
```

```text
5 Bia
4 Duda
2 Ana
1 Caio
```

| Método | Papel |
| --- | --- |
| `Len`, `Less`, `Swap` | Os mesmos do pacote [`sort`](/conceitos/ordenacao-no-go) |
| `Push` | Põe no **fim** do slice |
| `Pop` | Tira do **fim** do slice |

Parece estranho o `Pop` tirar do fim, se o mais urgente está no começo. É que o `heap.Pop` **troca** os dois de lugar antes de chamar o seu.

## Quanto isso poupa

| Fazer com mil itens na fila | Slice reordenado | heap |
| --- | --- | --- |
| Entrar um | Ordenar tudo outra vez | Umas dez comparações |
| Sair o próximo | Só pegar | Umas vinte comparações |

O ganho aparece quando entra e sai gente **o tempo todo**. Se a lista chega pronta e você a lê uma vez, ordene e pronto.

## list: mover no meio

Numa lista encadeada, cada item aponta para o anterior e para o seguinte. Tirar um do meio não empurra ninguém:

```go
l := list.New()
l.PushBack("café")
pao := l.PushBack("pão") // guarde o elemento para mexer depois
l.PushBack("leite")

l.MoveToFront(pao)
for e := l.Front(); e != nil; e = e.Next() {
	fmt.Print(e.Value, " ")
}
```

```text
pão café leite
```

O uso clássico é um cache que descarta o que ninguém usa há mais tempo: usou, vai para a frente; encheu, sai o último. Veja um completo em [estruturas genéricas](/conceitos/estruturas-genericas-no-go).

## ring: dar a volta

```go
vez := ring.New(3)
for _, nome := range []string{"Ana", "Bia", "Caio"} {
	vez.Value = nome
	vez = vez.Next()
}
for range 5 { // o quarto volta para a Ana
	fmt.Print(vez.Value, " ")
	vez = vez.Next()
}
```

```text
Ana Bia Caio Ana Bia
```

Na prática, um slice com `i % len(lista)` faz o mesmo com menos cerimônia. Você verá o `ring` raramente.

## Qual usar

| Preciso | Use |
| --- | --- |
| Pilha ou fila comum | Slice, com `append` e corte |
| Sempre o mais urgente | `container/heap` |
| Remover e mover no meio, com o elemento na mão | `container/list` |
| Rodízio | Slice com `%` |

> [!nao] Chamar sala.Push(p)
>
> O seu método só põe no fim, sem arrumar nada, e a fila passa a chamar a pessoa errada. É sempre **`heap.Push(sala, p)`**. A mesma coisa vale para o `Pop`.

> [!sim] Mudou a gravidade? Avise
>
> Se um item muda de prioridade dentro da fila, chame `heap.Fix(sala, posição)`. Para saber a posição, guarde-a no próprio item e atualize no `Swap`.

> [!atencao] Lista encadeada costuma perder
>
> Os itens de um slice ficam lado a lado na memória, e o processador os lê em bloco. Os de uma `list` ficam espalhados. Para percorrer, o slice ganha com folga, mesmo quando a teoria diz empate. [Meça](/conceitos/benchmarks-no-go) antes de trocar.
