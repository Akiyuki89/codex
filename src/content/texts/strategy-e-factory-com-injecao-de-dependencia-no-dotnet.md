> [!definicao]
>
> **Strategy** é ter várias formas de fazer **a mesma coisa**, com a mesma interface. **Factory** é o lugar que **escolhe** qual delas usar. No .NET, o contêiner de dependências já faz boa parte das duas.

> [!analogia] O guichê de entregas
>
> O cliente escolhe: motoboy, correio ou retirar na loja. As três **entregam**, cada uma do seu jeito e com o seu preço. No balcão há **uma pessoa** que ouve a escolha e chama o certo. Os outros funcionários nem sabem quantas opções existem.

```animacao
guiche-de-entregas-cs
```

## Com chave

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();

builder.Services.AddKeyedScoped<IEntrega, Motoboy>("motoboy");
builder.Services.AddKeyedScoped<IEntrega, Correio>("correio");
builder.Services.AddKeyedScoped<IEntrega, Retirada>("retirada");

var app = builder.Build();

app.MapGet("/frete/{tipo}", (string tipo, decimal quilos, IServiceProvider pecas) =>
    pecas.GetKeyedService<IEntrega>(tipo) is { } entrega
        ? Results.Ok(new { tipo, valor = entrega.Preco(quilos), entrega.Prazo })
        : Results.ValidationProblem(new Dictionary<string, string[]> { ["tipo"] = ["use motoboy, correio ou retirada"] }));

app.MapGet("/promocao", ([FromKeyedServices("motoboy")] IEntrega entrega) => $"hoje, motoboy por R$ {entrega.Preco(1) / 2:0.00}");

app.Run();

interface IEntrega { decimal Preco(decimal quilos); string Prazo { get; } }
class Motoboy : IEntrega { public decimal Preco(decimal q) => 12m + q * 0.5m; public string Prazo => "hoje"; }
class Correio : IEntrega { public decimal Preco(decimal q) => 18m + q * 2m; public string Prazo => "3 dias"; }
class Retirada : IEntrega { public decimal Preco(decimal q) => 0m; public string Prazo => "quando quiser"; }
```

```bash
curl -s "localhost:5000/frete/motoboy?quilos=4"; echo
curl -s "localhost:5000/frete/correio?quilos=4"; echo
curl -s "localhost:5000/frete/pombo?quilos=4" | jq -c .errors
curl -s localhost:5000/promocao; echo
```

```text saída
{"tipo":"motoboy","valor":14.0,"prazo":"hoje"}
{"tipo":"correio","valor":26,"prazo":"3 dias"}
{"tipo":["use motoboy, correio ou retirada"]}
hoje, motoboy por R$ 6,25
```

Para acrescentar "drone", são uma classe e uma linha. E o pombo virou um erro educado, e não uma exceção.

## Quando cada estratégia sabe se serve

Às vezes a escolha não é um nome. Depende dos dados. Aí, cada uma responde por si:

```csharp trecho
interface IEntrega { bool Atende(Pedido p); decimal Preco(Pedido p); }

class EscolherEntrega(IEnumerable<IEntrega> todas)
{
    public IEntrega Para(Pedido p) =>
        todas.Where(e => e.Atende(p)).MinBy(e => e.Preco(p))
        ?? throw new InvalidOperationException($"nenhuma entrega atende o pedido {p.Id}");
}
```

Essa classe é a **factory**. Repare que ela não conhece nenhuma entrega pelo nome.

## Esconder a chave

Espalhar `GetKeyedService("motoboy")` pela aplicação é trocar um problema por outro. Deixe isso em **um** lugar, atrás de uma classe com nome claro. O resto do código pede `EscolherEntrega`.

## Quando uma função basta

```csharp trecho
Dictionary<string, Func<decimal, decimal>> tabela = new()
{
    ["motoboy"] = q => 12m + q * 0.5m,
    ["correio"] = q => 18m + q * 2m,
};
```

Estratégias de uma linha, sem dependências, ficam melhores assim. Promova a classe quando uma delas precisar de banco, de HTTP ou de um teste próprio.

## Outras fábricas que o .NET já tem

| Fábrica | Cria |
| --- | --- |
| `IHttpClientFactory` | Clientes HTTP bem cuidados |
| `IDbContextFactory<T>` | Contextos do EF fora de um pedido HTTP |
| `ILoggerFactory` | Loggers com nome livre |
| `ActivatorUtilities.CreateInstance<T>` | Qualquer classe, misturando peças do contêiner e valores seus |

> [!nao] Chave que vem de fora
>
> O `tipo` veio da URL. Aqui ele só pode achar uma das três peças registradas. Nunca use o texto do cliente para criar uma classe pelo nome, com `Type.GetType`: isso deixa o visitante escolher o que o servidor executa.

> [!atencao] Registro que falta
>
> Uma chave errada só aparece na hora do uso. Um teste que percorre todos os tipos do `enum` e pede cada entrega pega isso antes.
