> [!definicao]
>
> No padrão **Observer**, um objeto **anuncia** que algo aconteceu, e os interessados **reagem**. Quem anuncia não sabe quem são. Um **evento de domínio** é isso aplicado ao negócio: "o pedido 7 foi fechado".

> [!analogia] O sino da escola
>
> O sino toca às dez. A merendeira abre a cantina, os alunos saem, o zelador destranca a quadra. O sino **não conhece** nenhum deles. Chegou uma professora de dança? Ela passa a ouvir o sino, e **ninguém mexe no sino**. A alternativa seria ele telefonar para cada um, e a lista crescer para sempre.

```animacao
sino-da-escola-cs
```

## Sem o sino

```csharp trecho
public void Fechar(int id)
{
    pedido.Fechar();
    avisos.Enviar(pedido);        // o atendimento pediu
    fidelidade.Pontuar(pedido);   // o marketing pediu
    estoque.BaixarSabao(pedido);  // a operação pediu
}
```

Fechar um pedido passou a depender de três assuntos que **não são** fechar um pedido.

## Com o sino

```csharp sino.cs
#:package Microsoft.Extensions.DependencyInjection@10.*
#:property PublishAot=false
using Microsoft.Extensions.DependencyInjection;

await using var pecas = new ServiceCollection()
    .AddSingleton<Sino>()
    .AddScoped<IQuando<PedidoFechado>, AvisarCliente>()
    .AddScoped<IQuando<PedidoFechado>, DarPontos>()
    .BuildServiceProvider();

var pedido = new Pedido(7, "Ana", 38m);
pedido.Fechar();

using var escopo = pecas.CreateScope();
await pecas.GetRequiredService<Sino>().TocarAsync(pedido.Acontecimentos, escopo.ServiceProvider);

record PedidoFechado(int Id, string Cliente, decimal Total);   // fato, no passado
interface IQuando<T> { Task ReagirAsync(T fato); }

class Pedido(int id, string cliente, decimal total)
{
    public List<object> Acontecimentos { get; } = [];
    public void Fechar() => Acontecimentos.Add(new PedidoFechado(id, cliente, total));   // anota, e não avisa ninguém
}

class AvisarCliente : IQuando<PedidoFechado>
{
    public Task ReagirAsync(PedidoFechado f) { Console.WriteLine($"SMS: {f.Cliente}, pedido {f.Id} fechado"); return Task.CompletedTask; }
}

class DarPontos : IQuando<PedidoFechado>
{
    public Task ReagirAsync(PedidoFechado f) { Console.WriteLine($"fidelidade: +{(int)f.Total} pontos"); return Task.CompletedTask; }
}

class Sino
{
    public async Task TocarAsync(IEnumerable<object> fatos, IServiceProvider pecas)
    {
        foreach (var fato in fatos)
            foreach (dynamic ouvinte in pecas.GetServices(typeof(IQuando<>).MakeGenericType(fato.GetType())).OfType<object>())
                await ouvinte.ReagirAsync((dynamic)fato);
    }
}
```

```bash
dotnet run sino.cs
```

```text saída
SMS: Ana, pedido 7 fechado
fidelidade: +38 pontos
```

Um interessado novo é uma classe e um registro. A classe `Pedido` nem é aberta.

## O `event` da linguagem

O C# tem o padrão embutido, muito usado em telas e jogos:

```csharp vazamento.cs
var loja = new Loja();
var fraco = Abrir(loja);
GC.Collect(); GC.WaitForPendingFinalizers(); GC.Collect();
Console.WriteLine($"a janela fechada ainda está na memória? {fraco.IsAlive}");

static WeakReference Abrir(Loja loja)
{
    var janela = new Janela();
    loja.PedidoChegou += janela.Mostrar;   // a loja agora segura a janela
    return new WeakReference(janela);      // a variável some aqui
}

class Loja { public event Action<int>? PedidoChegou; public void Receber(int id) => PedidoChegou?.Invoke(id); }
class Janela { public void Mostrar(int id) => Console.WriteLine($"pedido {id}"); }
```

```bash
dotnet run vazamento.cs
```

```text saída
a janela fechada ainda está na memória? True
```

Ninguém mais usa a janela, e ela **não sai da memória**: a lista de ouvintes da loja a segura. Por isso, quem faz `+=` precisa fazer `-=` ao terminar.

## Quando tocar

| Momento | Serve para |
| --- | --- |
| **Antes** de salvar, na mesma transação | Reações que mexem no **mesmo banco**: ou tudo, ou nada |
| **Depois** de salvar | SMS, e-mail, outro sistema |

O SMS antes de salvar pode avisar de um pedido que não foi gravado. Depois, o sistema pode cair entre um e outro, e ninguém é avisado. Quem resolve os dois é a [outbox](/conceitos/outbox-em-csharp).

## Fato ou ordem

| | Evento | Comando |
| --- | --- | --- |
| Nome | `PedidoFechado` | `FecharPedido` |
| Quantos ouvem | Zero, um ou muitos | Exatamente um |
| Pode ser recusado | Não: já aconteceu | Sim |

> [!nao] O fluxo some da vista
>
> Com eventos, ninguém lê "o que acontece ao fechar" em um lugar só. Use para **consequências**. Os passos essenciais, sem os quais o pedido não está fechado, ficam escritos em sequência.

> [!atencao] Uma reação que falha
>
> O SMS caiu. Os pontos devem ser dados mesmo assim? Decida por escrito: uma reação isolada da outra, ou todas juntas em uma transação.
