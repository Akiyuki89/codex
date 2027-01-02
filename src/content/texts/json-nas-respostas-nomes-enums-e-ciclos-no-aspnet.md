> [!definicao]
>
> O ASP.NET transforma objetos em JSON com o `System.Text.Json`. As escolhas dele são boas, mas três situações pegam quase todo mundo: **enum que vira número**, **nulos demais** e **objetos que apontam um para o outro**.

> [!analogia] O tradutor da encomenda
>
> O pacote vai para outro país, e um tradutor escreve a etiqueta. Se ele escreve "situação: 2", ninguém do outro lado sabe o que é 2. Melhor "situação: pronto". E se a etiqueta do cliente diz "veja a do pedido", e a do pedido diz "veja a do cliente", o tradutor fica dando voltas **para sempre**. O ASP.NET percebe e para.

```animacao
tradutor-da-encomenda-cs
```

## Antes e depois dos ajustes

```csharp Program.cs
using System.Text.Json;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

if (builder.Configuration["Ajustado"] == "sim")
    builder.Services.ConfigureHttpJsonOptions(o =>
    {
        o.SerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase));
        o.SerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
    });

var app = builder.Build();

app.MapGet("/pedido", () => new Pedido(7, Situacao.EmSecagem, 38.5m, null, new DateOnly(2027, 1, 12)));
app.Run();

record Pedido(int Id, Situacao Situacao, decimal PrecoTotal, string? Observacao, DateOnly Entrega);
enum Situacao { Recebido, Lavando, EmSecagem, Pronto }
```

```bash
curl -s localhost:5000/pedido
```

```json padrão
{"id":7,"situacao":2,"precoTotal":38.5,"observacao":null,"entrega":"2027-01-12"}
```

```json com os ajustes
{"id":7,"situacao":"emSecagem","precoTotal":38.5,"entrega":"2027-01-12"}
```

O `2` virou `emSecagem`, e a observação vazia sumiu. `PrecoTotal` já saía como `precoTotal`: a API web usa *camelCase* sozinha, porque é o costume no JavaScript.

## Por que enum em texto

O número depende da **ordem** em que você escreveu o enum. Se alguém puser `Triado` no meio da lista, todos os números seguintes mudam, e os clientes passam a ler "pronto" onde estava "em secagem". O texto não muda de lugar.

## O ciclo

Um cliente tem pedidos, e cada pedido tem o seu cliente. Transformar isso em JSON daria voltas sem fim:

```csharp .ciclo/Program.cs
var app = WebApplication.Create(args);

app.MapGet("/", () =>
{
    var celia = new Cliente { Nome = "Célia" };
    celia.Pedidos.Add(new Pedido { Id = 7, Cliente = celia });
    return celia;
});

app.Run();

class Cliente { public string Nome { get; set; } = ""; public List<Pedido> Pedidos { get; } = []; }
class Pedido { public int Id { get; set; } public Cliente? Cliente { get; set; } }
```

```text no log do servidor
A possible object cycle was detected.
```

Existe um ajuste que corta a volta (`ReferenceHandler.IgnoreCycles`), mas ele esconde o problema: a sua API estaria mandando as tabelas do banco para a rua. A cura é devolver um objeto feito para a resposta, um [DTO](/conceitos/dtos-e-mapeamento-no-aspnet), com o que o cliente precisa e nada mais.

## Ajustes em um campo só

| Atributo | Efeito |
| --- | --- |
| `[JsonPropertyName("total")]` | Troca o nome |
| `[JsonIgnore]` | Nunca sai nem entra |
| `[JsonRequired]` | Sem ele, o pedido é recusado |
| `[JsonConverter(typeof(...))]` | Conversão própria |

> [!nao] Configurei e nada mudou
>
> `ConfigureHttpJsonOptions` vale para minimal APIs. Controllers usam `AddControllers().AddJsonOptions(...)`. Projeto com os dois precisa das duas configurações.

> [!atencao] Dinheiro em JSON
>
> O `38.5` vai como número, e o JavaScript do outro lado faz contas com vírgula flutuante. Para somar valores no navegador sem perder centavos, muitas APIs mandam **centavos inteiros** (`3850`). Decida cedo e documente.
