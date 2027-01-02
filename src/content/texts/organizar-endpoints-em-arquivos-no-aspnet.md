> [!definicao]
>
> Minimal API não quer dizer **arquivo único**. Quando os endpoints crescem, cada assunto vai para o seu arquivo, e o `Program.cs` vira um **índice**: diz o que existe, sem contar como funciona.

> [!analogia] O balcão e as salas
>
> Com três serviços, a Rute fazia tudo no balcão. Com trinta, ninguém achava a tesoura. Ela criou salas: **Pedidos**, **Clientes**, **Entregas**, cada uma com as próprias ferramentas. No balcão ficou só a placa: "pedidos, porta 1; clientes, porta 2".

```animacao
balcao-e-as-salas-cs
```

## Antes e depois

O segredo é um **método de extensão**: um método seu que parece ter nascido com o `app`.

```arvore
├── Program.cs  # a placa
├── Pedidos/
│   ├── PedidosEndpoints.cs  # os endereços
│   ├── PedidosServico.cs  # a regra
│   └── Pedido.cs
└── Clientes/
    └── ClientesEndpoints.cs
```

```csharp Pedidos/PedidosEndpoints.cs
namespace Lavanderia.Pedidos;

public static class PedidosEndpoints
{
    public static IServiceCollection AddPedidos(this IServiceCollection servicos) =>
        servicos.AddSingleton<PedidosServico>();

    public static IEndpointRouteBuilder MapPedidos(this IEndpointRouteBuilder rotas)
    {
        var grupo = rotas.MapGroup("/pedidos").WithTags("Pedidos");

        grupo.MapGet("/", (PedidosServico s) => s.Todos());
        grupo.MapPost("/", Criar);

        return rotas;
    }

    private static IResult Criar(string cliente, PedidosServico s)
    {
        var pedido = s.Criar(cliente);
        return TypedResults.Created($"/pedidos/{pedido.Id}", pedido);
    }
}
```

```csharp Pedidos/PedidosServico.cs
using System.Collections.Concurrent;

namespace Lavanderia.Pedidos;

public record Pedido(int Id, string Cliente);

public class PedidosServico
{
    private readonly ConcurrentQueue<Pedido> pedidos = new();
    private int ultimo;

    public IEnumerable<Pedido> Todos() => pedidos;

    public Pedido Criar(string cliente)
    {
        var pedido = new Pedido(Interlocked.Increment(ref ultimo), cliente);
        pedidos.Enqueue(pedido);
        return pedido;
    }
}
```

```csharp Program.cs
using Lavanderia.Pedidos;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddPedidos();

var app = builder.Build();
app.MapPedidos();
app.Run();
```

```bash
curl -s -X POST "localhost:5000/pedidos?cliente=Jonas"; echo
curl -s localhost:5000/pedidos
```

```text saída
{"id":1,"cliente":"Jonas"}
[{"id":1,"cliente":"Jonas"}]
```

Um assunto novo acrescenta duas linhas ao `Program.cs`, e nada mais.

## Por assunto ou por tipo?

| | Por tipo | Por assunto |
| --- | --- | --- |
| Pastas | `Endpoints/`, `Servicos/`, `Modelos/` | `Pedidos/`, `Clientes/` |
| Mudar uma regra de pedido | Abre três pastas | Abre uma |
| Apagar um assunto | Caça ao tesouro | Apaga a pasta |
| Bom para | Projeto muito pequeno | Quase todo o resto |

Levado até o fim, o "por assunto" vira a [arquitetura em fatias](/conceitos/vertical-slices-no-aspnet).

## Um arquivo por endereço

Com endpoints grandes, há quem prefira um arquivo para cada: `CriarPedido.cs` com o pedido que chega, a validação e a função. Funciona bem quando cada ação tem regras próprias. Para quatro linhas de leitura, é papel demais.

> [!nao] Regra de negócio no endpoint
>
> O endpoint traduz: lê o HTTP, chama alguém, devolve HTTP. Cálculo de preço e regra de prazo moram no serviço. Assim você testa a regra sem servidor e a reaproveita em uma tarefa noturna.

> [!atencao] Não escreva um caçador de endpoints cedo demais
>
> É tentador criar uma interface `IEndpoint` e registrar tudo por reflexão. Com dez assuntos, dez linhas explícitas são mais claras, funcionam com [Native AOT](/conceitos/native-aot-em-uma-api-no-dotnet) e o "ir para definição" do editor acha tudo.
