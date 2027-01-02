> [!definicao]
>
> As três guardam itens **à espera** e mudam só a regra de saída. **Queue** (fila): sai quem chegou **primeiro**. **Stack** (pilha): sai quem chegou **por último**. **PriorityQueue**: sai o **mais urgente**.

> [!analogia] Balcão, toalhas e pronto-socorro
>
> No **balcão**, quem chegou antes é atendido antes. Furar fila dá briga. Nas **toalhas dobradas**, você pega a de cima, que foi a última a ser posta. Ninguém puxa a de baixo. No **pronto-socorro**, não importa quem chegou primeiro: quem está pior entra na frente.

```animacao
fila-pilha-e-urgencia-cs
```

## Queue: a fila do balcão

```csharp fila.cs
Queue<string> balcao = new();

balcao.Enqueue("Célia");
balcao.Enqueue("Beto");
balcao.Enqueue("Ana");

Console.WriteLine($"Próximo: {balcao.Peek()}");
Console.WriteLine($"Atendendo {balcao.Dequeue()}");
Console.WriteLine($"Atendendo {balcao.Dequeue()}");
Console.WriteLine($"Esperando: {balcao.Count}");
```

```bash
dotnet run fila.cs
```

```text saída
Próximo: Célia
Atendendo Célia
Atendendo Beto
Esperando: 1
```

`Enqueue` põe no fim. `Dequeue` **tira** do começo e entrega. `Peek` espia quem é o próximo sem tirar.

Serve para tudo que precisa ser justo: pedidos a processar, mensagens a enviar, tarefas de uma impressora.

## Stack: a pilha de toalhas

```csharp pilha.cs
Stack<string> acoes = new();

acoes.Push("pôs 3 camisas");
acoes.Push("deu desconto");
acoes.Push("marcou urgente");

Console.WriteLine($"Desfazendo: {acoes.Pop()}");
Console.WriteLine($"Desfazendo: {acoes.Pop()}");
Console.WriteLine($"Sobrou: {acoes.Peek()}");
```

```bash
dotnet run pilha.cs
```

```text saída
Desfazendo: marcou urgente
Desfazendo: deu desconto
Sobrou: pôs 3 camisas
```

`Push` põe em cima, e `Pop` tira de cima. O **desfazer** (Ctrl + Z) dos programas é uma pilha: desfaz-se sempre a última ação. O botão *voltar* do navegador também.

## PriorityQueue: o pronto-socorro

Aqui cada item entra com um **número de prioridade**. O **menor** número sai primeiro:

```csharp urgencia.cs
PriorityQueue<string, int> espera = new();

espera.Enqueue("toalhas do salão", 3);
espera.Enqueue("vestido de noiva", 1);
espera.Enqueue("uniforme da escola", 2);

while (espera.TryDequeue(out string? peca, out int prioridade))
{
    Console.WriteLine($"{prioridade}: {peca}");
}
```

```bash
dotnet run urgencia.cs
```

```text saída
1: vestido de noiva
2: uniforme da escola
3: toalhas do salão
```

A prioridade pode ser de outro tipo. Com a data de entrega no lugar do número, sai antes o que vence antes:

```csharp prazos.cs
PriorityQueue<string, DateOnly> espera = new();

espera.Enqueue("cortina", new DateOnly(2027, 2, 10));
espera.Enqueue("terno", new DateOnly(2027, 1, 20));

Console.WriteLine(espera.Dequeue());
```

```bash
dotnet run prazos.cs
```

```text saída
terno
```

## Vazia

Tirar de onde não há nada derruba o programa:

```csharp vazia.cs
Queue<string> balcao = new();

Console.WriteLine(balcao.TryDequeue(out string? quem));
Console.WriteLine(quem is null);

balcao.Dequeue();
```

```bash
dotnet run vazia.cs
```

```text saída
False
True
Unhandled exception. System.InvalidOperationException: Queue empty.
```

As versões com **Try** respondem `false` em vez de cair. Com elas se escreve o laço "enquanto houver alguém", como no exemplo do pronto-socorro.

## Os nomes, lado a lado

| | Queue | Stack | PriorityQueue |
| --- | --- | --- | --- |
| Pôr | `Enqueue` | `Push` | `Enqueue(item, prioridade)` |
| Tirar | `Dequeue` | `Pop` | `Dequeue` |
| Espiar | `Peek` | `Peek` | `Peek` |
| Sai primeiro | O mais antigo | O mais novo | O de menor prioridade |
| Em inglês | FIFO | LIFO | |

**FIFO** é *first in, first out*: primeiro a entrar, primeiro a sair. **LIFO** é *last in, first out*.

```ramos
Quem deve sair primeiro?
Quem chegou antes -> Queue
Quem chegou por último -> Stack
O mais importante -> PriorityQueue
Qualquer um, eu escolho pela posição -> List
```

> [!nao] Uma List não serviria?
>
> Serviria, com `RemoveAt(0)`. Mas tirar do começo de uma lista empurra todos os outros, e em uma fila grande isso pesa. Além disso, o nome `Queue` já conta a regra para quem lê.

> [!atencao] Empate na PriorityQueue não respeita a chegada
>
> Dois itens com a mesma prioridade podem sair em qualquer ordem. Para desempatar por ordem de chegada, use uma tupla como prioridade: `(urgencia, numeroDeChegada)`. A tupla compara o primeiro valor e, se for igual, o segundo.
