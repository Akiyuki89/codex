> [!definicao]
>
> Uma **thread** é um trabalhador dentro do programa. Com vários ao mesmo tempo, duas threads podem mexer na **mesma** coleção no mesmo instante e estragá-la. As coleções **concorrentes** (`Concurrent…`) foram feitas para aguentar isso.

> [!analogia] Duas canetas na mesma folha
>
> Rute e Beto anotam pedidos **na mesma folha**, ao mesmo tempo. Os dois olham, veem que a **linha 7** está vazia, e os dois escrevem nela. Um pedido ficou por cima do outro. Ninguém foi descuidado: o problema é olhar e escrever em **dois tempos**. Um bloco de senhas, que entrega uma linha **diferente** a cada mão, resolve.

```animacao
duas-canetas-na-mesma-folha-cs
```

## Ver o estrago

`Parallel.For` divide o trabalho entre várias threads. Vamos pedir a elas que somem 1, um milhão de vezes, no mesmo lugar:

```csharp estrago.cs
int[] numeros = new int[1];

Parallel.For(0, 1_000_000, i => numeros[0]++);

Console.WriteLine($"deveria ser 1.000.000: {numeros[0] == 1_000_000}");
```

```bash
dotnet run estrago.cs
```

```text saída
deveria ser 1.000.000: False
```

Milhares de somas sumiram. `numeros[0]++` parece um passo, mas são três: ler, somar e gravar. Duas threads leem o mesmo 41, e as duas gravam 42. Isso é uma [condição de corrida](/conceitos/condicao-de-corrida-em-csharp).

Com uma `List` é pior: além de perder itens, ela pode lançar um erro no meio, ou não. Depende do dia.

## ConcurrentDictionary

```csharp contagem.cs
using System.Collections.Concurrent;

string[] tipos = ["camisa", "calça", "meia", "lençol"];
ConcurrentDictionary<string, int> quantas = new();

Parallel.For(0, 100_000, i =>
{
    string tipo = tipos[i % 4];
    quantas.AddOrUpdate(tipo, 1, (chave, atual) => atual + 1);
});

Console.WriteLine($"{quantas["meia"]} meias, {quantas.Values.Sum()} no total");
```

```bash
dotnet run contagem.cs
```

```text saída
25000 meias, 100000 no total
```

Nenhuma se perdeu. `AddOrUpdate` recebe três coisas: a chave, o valor para **criar** e o que fazer para **atualizar**. Consultar e gravar viraram um passo só.

| Método | O que faz |
| --- | --- |
| `AddOrUpdate` | Cria ou atualiza |
| `GetOrAdd` | Devolve o que há, ou cria |
| `TryAdd` | Põe, se não existir |
| `TryRemove` | Tira e entrega o valor |
| `TryUpdate` | Troca, se o valor ainda for o esperado |

Quase todos começam com *Try*: outra thread pode ter chegado antes, e isso não é erro.

## Fila, pilha e saco

```csharp fila.cs
using System.Collections.Concurrent;

ConcurrentQueue<int> espera = new(Enumerable.Range(1, 1000));
ConcurrentBag<int> prontas = [];

Parallel.For(0, 4, maquina =>
{
    while (espera.TryDequeue(out int peca))
    {
        prontas.Add(peca);
    }
});

Console.WriteLine($"{prontas.Count} prontas, {espera.Count} esperando");
Console.WriteLine($"repetidas: {prontas.Count - prontas.Distinct().Count()}");
```

```bash
dotnet run fila.cs
```

```text saída
1000 prontas, 0 esperando
repetidas: 0
```

Quatro máquinas tiraram peças da **mesma** fila, e nenhuma peça foi lavada duas vezes. O `ConcurrentBag` é um saco: guarda sem ordem nenhuma. Existe ainda a `ConcurrentStack`.

## Dois passos seguros não fazem um

Cada método é seguro **sozinho**. Entre dois deles, outra thread pode passar:

```csharp
if (!quantas.ContainsKey("toalha"))
{
    quantas["toalha"] = 1;
}
```

Entre a pergunta e a gravação, outro trabalhador pode ter gravado o valor dele, e você passa por cima. É a folha com duas canetas de novo. Use o método que faz os dois juntos: `quantas.TryAdd("toalha", 1)`.

## O que escolher

```ramos
Várias threads vão mexer aqui?
Não, só uma -> List e Dictionary comuns, que são mais rápidas
Muitas leem e nenhuma escreve -> Coleção comum, imutável ou congelada
Várias escrevem por chave -> ConcurrentDictionary
Umas produzem e outras consomem -> Channel
Preciso mexer em duas coleções juntas -> Coleção comum com lock
```

Um [Channel](/conceitos/channels-a-esteira-entre-tarefas-no-dotnet) é uma fila própria para tarefas assíncronas: quem consome **espera** sem gastar processador quando ela está vazia. Em código novo, ele costuma ser melhor do que a `ConcurrentQueue`.

> [!nao] E em uma API?
>
> Cada requisição roda em uma thread diferente. Uma lista criada **dentro** do método é só daquela requisição, sem risco. Uma lista `static`, ou guardada em um serviço *singleton*, é dividida por todas. É aí que este artigo importa.

> [!atencao] O GetOrAdd pode calcular duas vezes
>
> Em `GetOrAdd(chave, k => Calcular(k))`, se duas threads chegarem juntas, as duas podem rodar `Calcular`, e um resultado é descartado. O dicionário fica certo, mas o cálculo não pode ter efeitos, como cobrar um cartão.
