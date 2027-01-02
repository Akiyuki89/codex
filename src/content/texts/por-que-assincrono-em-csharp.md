> [!definicao]
>
> Um código é **síncrono** quando cada linha só começa depois que a anterior terminou, e quem espera fica parado. É **assíncrono** quando dá para começar algo demorado, **ir fazer outra coisa** e voltar quando ele ficar pronto.

> [!analogia] A água do macarrão
>
> Você põe a água para ferver. Leva dez minutos. Há quem fique **olhando a panela**, de braços cruzados. E há quem ponha a água, pique o tomate e volte quando ouvir a tampa tremer. O fogo é o mesmo, e a água ferve nos mesmos dez minutos. Só que o segundo janta mais cedo. Repare que ele continua sendo **uma pessoa só**: ninguém foi chamado para ajudar.

```animacao
agua-do-macarrao-cs
```

## Onde o programa espera

O processador faz bilhões de contas por segundo. Perto dele, o resto do mundo é lento:

| O que o programa pede | Quem trabalha de verdade |
| --- | --- |
| Uma consulta ao banco | O servidor do banco |
| Uma página da internet | A rede e o outro servidor |
| Ler um arquivo | O disco |
| Somar uma lista de preços | O **seu** programa |

Nas três primeiras linhas, o seu programa manda um pedido e **fica à toa** até a resposta chegar. Os livros chamam isso de trabalho *I/O bound*, preso à entrada e saída. A última é *CPU bound*: presa ao processador.

O assíncrono foi feito para o primeiro grupo.

## Três esperas em fila

Vamos imitar três consultas, de 300 milésimos de segundo (ms) cada uma. `Thread.Sleep` é o de braços cruzados: trava tudo e espera.

```csharp parado.cs
using System.Diagnostics;

long inicio = Stopwatch.GetTimestamp();

Buscar("preço");
Buscar("cliente");
Buscar("entrega");

TimeSpan gasto = Stopwatch.GetElapsedTime(inicio);
Console.WriteLine($"levou pelo menos 900 ms? {gasto.TotalMilliseconds >= 900}");

static void Buscar(string o_que)
{
    Thread.Sleep(300);
    Console.WriteLine($"chegou: {o_que}");
}
```

```bash
dotnet run parado.cs
```

```text saída
chegou: preço
chegou: cliente
chegou: entrega
levou pelo menos 900 ms? True
```

Três esperas de 300 ms, uma atrás da outra: 900 ms. Uma não depende da outra, e mesmo assim formaram fila.

## As mesmas esperas, juntas

Agora com `async` e `await`. Não se prenda às palavras ainda, porque elas são o assunto do [próximo artigo](/conceitos/async-await-e-task-no-dotnet). Olhe o tempo:

```csharp junto.cs
using System.Diagnostics;

long inicio = Stopwatch.GetTimestamp();

Task preco = BuscarAsync("preço");
Task cliente = BuscarAsync("cliente");
Task entrega = BuscarAsync("entrega");

Console.WriteLine("pedi os três, e estou livre");

await preco;
await cliente;
await entrega;

TimeSpan gasto = Stopwatch.GetElapsedTime(inicio);
Console.WriteLine($"levou menos de 800 ms? {gasto.TotalMilliseconds < 800}");

static async Task BuscarAsync(string o_que)
{
    await Task.Delay(300);
}
```

```bash
dotnet run junto.cs
```

```text saída
pedi os três, e estou livre
levou menos de 800 ms? True
```

Os três pedidos saíram, a linha "estou livre" apareceu **antes** das respostas, e as esperas correram lado a lado. O total fica perto de 300 ms. Cada busca continuou levando o mesmo tempo. O que sumiu foi a fila.

## Quem ganha mais é o servidor

No seu computador, 600 ms a menos agradam. Em uma API, o ganho é outro.

Uma API atende cada pedido com uma **thread**, um trabalhador dentro do programa. Se cada pedido deixa o trabalhador de braços cruzados esperando o banco, 500 clientes pedem 500 trabalhadores parados. Cada um ocupa memória, e criar um demora.

Se o trabalhador é **liberado** durante a espera, poucos dão conta de todos:

```csharp poucos.cs
using System.Collections.Concurrent;

ConcurrentDictionary<int, bool> trabalhadores = new();

IEnumerable<Task> pedidos = Enumerable.Range(1, 500).Select(AtenderAsync);
await Task.WhenAll(pedidos);

Console.WriteLine("500 pedidos atendidos");
Console.WriteLine($"usou menos de 100 trabalhadores? {trabalhadores.Count < 100}");

async Task AtenderAsync(int pedido)
{
    trabalhadores[Environment.CurrentManagedThreadId] = true;
    await Task.Delay(200);
    trabalhadores[Environment.CurrentManagedThreadId] = true;
}
```

```bash
dotnet run poucos.cs
```

```text saída
500 pedidos atendidos
usou menos de 100 trabalhadores? True
```

`Environment.CurrentManagedThreadId` é o número do crachá de quem está executando aquela linha. Foram 500 esperas ao mesmo tempo, com um punhado de trabalhadores. O número exato muda a cada vez.

## Assíncrono não é paralelo

As duas palavras vivem juntas e querem dizer coisas diferentes:

| | Assíncrono | Paralelo |
| --- | --- | --- |
| A ideia | Não ficar parado esperando | Várias mãos trabalhando juntas |
| Na cozinha | Uma pessoa, várias panelas | Três pessoas picando tomate |
| Serve para | Rede, banco, disco | Contas pesadas, imagens |
| Ferramentas | `async`, `await`, `Task` | [Parallel e PLINQ](/conceitos/parallel-e-plinq-no-dotnet) |

Pôr `async` em uma conta pesada não a acelera: picar tomate continua exigindo as mãos.

```ramos
Uso assíncrono aqui?
Chamo banco, rede ou arquivo em uma API -> Sim, sempre
É uma tela que não pode congelar -> Sim
É só conta, sem esperar ninguém -> Não. Veja Parallel, se for pesada
É um programinha que roda e termina -> Tanto faz. Use o que ler melhor
```

> [!nao] O nome nas outras linguagens
>
> `async` e `await` apareceram no C# 5, em 2012, e a ideia se espalhou. Se você já viu [JavaScript](/conceitos/async-await), a leitura é quase igual. Uma diferença importa: em JavaScript há uma thread só para o seu código, e no C# há várias. Daí vem a segunda metade deste módulo.

> [!atencao] Assíncrono não cura lentidão
>
> Se a consulta leva quatro segundos no banco, com `await` ela continua levando quatro segundos. O cliente espera igual. Você só deixou de prender um trabalhador. Primeiro arrume a consulta; o assíncrono faz o servidor aguentar mais gente.
