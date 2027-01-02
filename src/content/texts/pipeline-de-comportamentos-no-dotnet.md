> [!definicao]
>
> Log, validação, medida de tempo e transação aparecem em **todo** caso de uso. Um **pipeline de comportamentos** põe esses cuidados **em volta** de todos eles, uma vez só. O handler fica só com o assunto dele.

> [!analogia] As cabines do aeroporto
>
> Todo passageiro passa pelo mesmo corredor: **bilhete**, **raio X**, **passaporte**. Só depois chega ao seu avião, e cada avião vai para um lugar. O piloto não confere bilhete. Se surgir uma regra nova, põe-se **uma cabine**, e nenhum avião é alterado. Quem é barrado no raio X nem chega ao passaporte.

```animacao
cabines-do-aeroporto-cs
```

## As cabines

```csharp cabines.cs
#:package Microsoft.Extensions.DependencyInjection@10.*
#:property PublishAot=false
using System.Diagnostics;
using Microsoft.Extensions.DependencyInjection;

var pecas = new ServiceCollection()
    .AddScoped(typeof(ICabine<,>), typeof(Medir<,>))      // a primeira registrada fica por fora
    .AddScoped(typeof(ICabine<,>), typeof(Validar<,>))
    .AddScoped<IConfere<AgendarColeta>, ConfereAgendamento>()
    .AddScoped<IAtende<AgendarColeta, string>, AgendarColetaHandler>()
    .AddScoped(typeof(Corredor<,>))
    .BuildServiceProvider();

var corredor = pecas.GetRequiredService<Corredor<AgendarColeta, string>>();
foreach (var pedido in new AgendarColeta[] { new("Ana", 2), new("", 0) })
    try { Console.WriteLine(await corredor.PassarAsync(pedido)); }
    catch (PedidoInvalido e) { Console.WriteLine($"barrado: {e.Message}"); }

// ===== o caso de uso: nada de log, nada de validação
record AgendarColeta(string Cliente, int Dias);
class AgendarColetaHandler : IAtende<AgendarColeta, string>
{
    public Task<string> AtenderAsync(AgendarColeta p) => Task.FromResult($"coleta de {p.Cliente} em {p.Dias} dias");
}
class ConfereAgendamento : IConfere<AgendarColeta>
{
    public IEnumerable<string> Erros(AgendarColeta p)
    {
        if (string.IsNullOrWhiteSpace(p.Cliente)) yield return "falta o cliente";
        if (p.Dias is < 1 or > 30) yield return "de 1 a 30 dias";
    }
}

// ===== as cabines, que servem para todos
class Medir<TP, TR> : ICabine<TP, TR>
{
    public async Task<TR> PassarAsync(TP pedido, Func<Task<TR>> proxima)
    {
        var inicio = Stopwatch.GetTimestamp();
        Console.WriteLine($"> {typeof(TP).Name}");
        try { return await proxima(); }
        finally { Console.WriteLine($"< {typeof(TP).Name} ({(Stopwatch.GetElapsedTime(inicio).TotalSeconds < 1 ? "rápido" : "LENTO")})"); }
    }
}
class Validar<TP, TR>(IEnumerable<IConfere<TP>> conferentes) : ICabine<TP, TR>
{
    public Task<TR> PassarAsync(TP pedido, Func<Task<TR>> proxima)
    {
        var erros = conferentes.SelectMany(c => c.Erros(pedido)).ToList();
        return erros.Count == 0 ? proxima() : throw new PedidoInvalido(string.Join("; ", erros));
    }
}

// ===== o corredor: encaixa uma na outra, de trás para a frente
interface IAtende<TP, TR> { Task<TR> AtenderAsync(TP p); }
interface IConfere<TP> { IEnumerable<string> Erros(TP p); }
interface ICabine<TP, TR> { Task<TR> PassarAsync(TP pedido, Func<Task<TR>> proxima); }
class PedidoInvalido(string m) : Exception(m);
class Corredor<TP, TR>(IEnumerable<ICabine<TP, TR>> cabines, IAtende<TP, TR> destino)
{
    public Task<TR> PassarAsync(TP pedido) => cabines.Reverse().Aggregate(
        () => destino.AtenderAsync(pedido),
        (Func<Task<TR>> proxima, ICabine<TP, TR> cabine) => () => cabine.PassarAsync(pedido, proxima))();
}
```

```bash
dotnet run cabines.cs
```

```text saída
> AgendarColeta
< AgendarColeta (rápido)
coleta de Ana em 2 dias
> AgendarColeta
< AgendarColeta (rápido)
barrado: falta o cliente; de 1 a 30 dias
```

O segundo pedido foi barrado na validação, e a cabine de fora **ainda assim** registrou a saída, por causa do `finally`.

No MediatR, a interface se chama `IPipelineBehavior<TRequest, TResponse>`, e a ideia é idêntica.

## A ordem

**De fora para dentro**

```fluxo
Log -> Medir -> Validar -> Transação -> Caso de uso
```

- Log por fora: registra até o que foi barrado.
- Validar **antes** da transação: não se abre transação para recusar.
- "Tentar de novo" fica por **fora** da transação: cada tentativa abre a sua.

## Só para alguns

Uma consulta não precisa de transação. Marque os comandos com uma interface vazia e prenda a cabine a ela:

```csharp trecho
class Transacao<TP, TR>(LavanderiaDb banco) : ICabine<TP, TR> where TP : IComando { … }
```

O contêiner do .NET respeita o `where` e **pula** essa cabine nos outros.

## Três lugares parecidos

| Lugar | Cuida de | Vale quando o pedido vem de |
| --- | --- | --- |
| [Middleware](/conceitos/criar-um-middleware-no-aspnet) | Toda requisição: erros, login, CORS | HTTP |
| Filtro de endpoint | Algumas rotas | HTTP |
| Pipeline | O caso de uso | HTTP, fila, agendador e teste |

Se o seu sistema só atende HTTP, os filtros do ASP.NET já dão conta, sem nada a mais.

> [!nao] Mágica escondida
>
> Dez cabines, e ninguém sabe por que o pedido demorou ou sumiu. Mantenha poucas, e registre todas **juntas**, na ordem, em um lugar só.

> [!atencao] Regra de negócio não é cabine
>
> "Cliente bloqueado não faz pedido" parece caber ali. Mas é regra, e alguém vai procurá-la no domínio. As cabines cuidam do que é igual para **qualquer** assunto.
