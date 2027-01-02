> [!definicao]
>
> Um **mediador** fica entre quem pede e quem faz. Você entrega um objeto, "cancele o pedido 7", e ele encontra a classe certa. Quem pediu **não conhece** quem atendeu. No .NET, a biblioteca famosa é o **MediatR**.

> [!analogia] A telefonista
>
> Antigamente, você não discava para o ramal da contabilidade. Falava com a **telefonista**: "quero segunda via da conta". Ela sabia quem cuidava daquilo e ligava. Se a pessoa mudasse de sala, só a telefonista precisava saber. E, como tudo passava por ela, dava para **anotar** todas as ligações.

```animacao
telefonista-cs
```

## Como é com o MediatR

```csharp trecho
public record CancelarPedido(int Id) : IRequest<bool>;

public class CancelarPedidoHandler(IPedidos pedidos) : IRequestHandler<CancelarPedido, bool>
{
    public async Task<bool> Handle(CancelarPedido c, CancellationToken cancelar) { … }
}

app.MapPost("/pedidos/{id:int}/cancelar", async (int id, ISender telefonista) =>
    await telefonista.Send(new CancelarPedido(id)) ? Results.NoContent() : Results.NotFound());
```

## A licença

Desde a versão 13, de 2025, o MediatR tem **duas licenças**, à sua escolha:

| Licença | Para quem |
| --- | --- |
| RPL 1.5, aberta e **recíproca** | Quem aceita abrir o próprio código também |
| Comercial, com chave | Os demais. Há uma edição gratuita para quem fatura menos de 5 milhões de dólares por ano |

Sem a chave, ele avisa no log. As versões 12 e anteriores continuam com a licença antiga, a Apache 2.0, e sem novidades. Leia o contrato atual antes de decidir: valores e limites mudam.

## O seu, em uma tela

```csharp telefonista.cs
#:package Microsoft.Extensions.DependencyInjection@10.*
#:property PublishAot=false
using Microsoft.Extensions.DependencyInjection;

var pecas = new ServiceCollection().AddMediador(typeof(CancelarPedido).Assembly).BuildServiceProvider();
var telefonista = pecas.GetRequiredService<Telefonista>();

Console.WriteLine(await telefonista.Pedir(new CancelarPedido(7)));
Console.WriteLine(await telefonista.Pedir(new CancelarPedido(99)));
Console.WriteLine(await telefonista.Pedir(new ContarAbertos()));

record CancelarPedido(int Id) : IPedido<string>;
class CancelarPedidoHandler : IAtende<CancelarPedido, string>
{
    public Task<string> AtenderAsync(CancelarPedido p, CancellationToken c) => Task.FromResult(p.Id == 7 ? "cancelado" : "não existe");
}

record ContarAbertos : IPedido<int>;
class ContarAbertosHandler : IAtende<ContarAbertos, int>
{
    public Task<int> AtenderAsync(ContarAbertos p, CancellationToken c) => Task.FromResult(42);
}

// ===== a biblioteca inteira
public interface IPedido<TResposta>;
public interface IAtende<TPedido, TResposta> where TPedido : IPedido<TResposta> { Task<TResposta> AtenderAsync(TPedido p, CancellationToken c); }

public class Telefonista(IServiceProvider pecas)
{
    public Task<TResposta> Pedir<TResposta>(IPedido<TResposta> pedido, CancellationToken c = default)
    {
        var tipo = typeof(IAtende<,>).MakeGenericType(pedido.GetType(), typeof(TResposta));
        dynamic quem = pecas.GetRequiredService(tipo);
        return quem.AtenderAsync((dynamic)pedido, c);
    }
}

public static class Registro
{
    public static IServiceCollection AddMediador(this IServiceCollection s, System.Reflection.Assembly onde)
    {
        s.AddScoped<Telefonista>();
        foreach (var t in onde.GetTypes().Where(t => !t.IsAbstract))
            foreach (var i in t.GetInterfaces().Where(i => i.IsGenericType && i.GetGenericTypeDefinition() == typeof(IAtende<,>)))
                s.AddScoped(i, t);
        return s;
    }
}
```

```bash
dotnet run telefonista.cs
```

```text saída
cancelado
não existe
42
```

Vinte linhas, e faz o `Send`. Serve para entender, e serve para muitos projetos.

## As alternativas

| Opção | Ponto forte |
| --- | --- |
| Chamar o handler direto | Nada escondido; F12 no editor leva ao código |
| Escrever o seu | Controle total, sem dependência |
| **Mediator**, de Martin Othamar | Quase a mesma escrita do MediatR, com gerador de código: sem reflexão, e acusa handler faltando **ao compilar** |
| **Wolverine** | Mediador, fila e outbox na mesma biblioteca |

## Precisa de um?

```ramos
Por que quero um mediador?
Para aplicar log e validação em todos os casos -> Ele ajuda. Filtros do ASP.NET também
Para o endpoint ter só uma dependência -> O parâmetro do método já resolve
Porque o tutorial de CQRS usava -> Não precisa
Porque a equipe já usa e gosta -> Continue, e confira a licença
```

O custo é a **navegação**: de `Send(new CancelarPedido(7))`, o editor não pula para o handler. Há quem ponha os dois no mesmo arquivo, e isso resolve quase tudo.

> [!nao] Um handler chamando outro
>
> `Send` dentro de `Handle`, dentro de `Handle`. Fica impossível saber o que roda, e em qual transação. O mediador é para a **porta de entrada**.

> [!atencao] Atualização automática
>
> Um robô que sobe versões pode levar você da 12 para a 13 sem ninguém notar que a licença mudou. Prenda a versão maior e revise a licença nas trocas.
