> [!definicao]
>
> Às vezes um contrato tem **mais de um** cumpridor: aviso por e-mail, por SMS, por aplicativo. O ASP.NET deixa registrar todos e oferece dois jeitos de pedir: **todos juntos** ou **um pelo nome** (a chave).

> [!analogia] Três entregadores
>
> A lavanderia tem três entregadores: bicicleta, moto e van. Para avisar "hoje fechamos mais cedo", a Rute fala com **todos**. Para levar um tapete, ela chama **a van**, pelo nome. Se ela só gritar "entregador!", vem quem foi contratado por último, e talvez ele chegue de bicicleta.

```animacao
tres-entregadores-cs
```

## Todos, um, ou o último

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<IEntrega, Bicicleta>();
builder.Services.AddSingleton<IEntrega, Van>();

builder.Services.AddKeyedSingleton<IEntrega, Bicicleta>("leve");
builder.Services.AddKeyedSingleton<IEntrega, Van>("pesada");

var app = builder.Build();

app.MapGet("/ultimo", (IEntrega e) => e.Nome);

app.MapGet("/todos", (IEnumerable<IEntrega> es) =>
    string.Join(", ", es.Select(e => e.Nome)));

app.MapGet("/tapete", ([FromKeyedServices("pesada")] IEntrega e) => e.Nome);

app.MapGet("/por-peso/{quilos:int}", (int quilos, IServiceProvider servicos) =>
    servicos.GetRequiredKeyedService<IEntrega>(quilos > 10 ? "pesada" : "leve").Nome);

app.Run();

interface IEntrega { string Nome { get; } }
class Bicicleta : IEntrega { public string Nome => "bicicleta"; }
class Van : IEntrega { public string Nome => "van"; }
```

```bash
for r in ultimo todos tapete por-peso/3 por-peso/30; do echo "$r: $(curl -s localhost:5000/$r)"; done
```

```text saída
ultimo: van
todos: bicicleta, van
tapete: van
por-peso/3: bicicleta
por-peso/30: van
```

## Qual jeito usar

```ramos
Como eu peço?
Quero que todos ajam (avisar, validar) -> IEnumerable<IEntrega>
Sei qual quero ao escrever o código -> FromKeyedServices com a chave
Só descubro qual na hora do pedido -> GetRequiredKeyedService
Só existe um -> Nada disso, peça IEntrega
```

O `IEnumerable` é a base de um padrão muito útil: cada regra de validação vira uma classe, todas registradas, e quem valida só percorre a lista. Regra nova é classe nova, sem mexer nas antigas.

## Não registrar por cima sem querer

Bibliotecas usam `TryAdd`, que só registra se o lugar estiver vago. Assim a sua escolha prevalece:

```csharp trecho
builder.Services.AddSingleton<IEntrega, Van>();
builder.Services.TryAddSingleton<IEntrega, Bicicleta>(); // ignorada: já há alguém
```

Ela mora em `Microsoft.Extensions.DependencyInjection.Extensions`.

> [!nao] Chave escrita errada
>
> `[FromKeyedServices("pezada")]` compila e só falha quando alguém chama. Guarde as chaves em constantes ou use um `enum`: a chave aceita qualquer objeto.

> [!atencao] Chave demais é sinal
>
> Se aparecem chaves em todo canto, talvez o que falte seja uma classe que **escolhe**, com um nome de negócio, como `EscolhedorDeEntrega`. A chave fica escondida dentro dela, em um lugar só.
