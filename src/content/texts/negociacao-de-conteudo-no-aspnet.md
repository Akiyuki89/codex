> [!definicao]
>
> **Negociação de conteúdo** é a conversa em que o cliente diz "aceito tal formato" e o servidor responde no melhor formato que tem. O pedido usa o cabeçalho `Accept`; a resposta confirma no `Content-Type`.

> [!analogia] O cardápio em três línguas
>
> O prato é o mesmo. Para o turista, o garçom traz o cardápio em inglês; para o vizinho, em português. Se alguém pede em uma língua que a casa não tem, o garçom pode **trazer em português mesmo**, ou dizer com educação que não tem. A cozinha não muda nada.

```animacao
cardapio-em-tres-linguas-cs
```

## JSON, XML e CSV com a mesma ação

```csharp Program.cs
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Formatters;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers(o =>
    {
        o.ReturnHttpNotAcceptable = true;          // não tenho? 406
        o.OutputFormatters.Add(new PedidosEmCsv());
    })
    .AddXmlSerializerFormatters();

var app = builder.Build();
app.MapControllers();
app.Run();

public class Pedido
{
    public int Id { get; set; }
    public string Cliente { get; set; } = "";
    public decimal Total { get; set; }
}

[ApiController, Route("pedidos")]
public class PedidosController : ControllerBase
{
    [HttpGet]
    public List<Pedido> Listar() =>
        [new() { Id = 1, Cliente = "Ana", Total = 28.5m }, new() { Id = 2, Cliente = "Jonas", Total = 66.5m }];
}

public class PedidosEmCsv : TextOutputFormatter
{
    public PedidosEmCsv()
    {
        SupportedMediaTypes.Add("text/csv");
        SupportedEncodings.Add(Encoding.UTF8);
    }

    protected override bool CanWriteType(Type? tipo) => typeof(IEnumerable<Pedido>).IsAssignableFrom(tipo);

    public override async Task WriteResponseBodyAsync(OutputFormatterWriteContext c, Encoding codificacao)
    {
        var texto = new StringBuilder("id;cliente;total\n");
        foreach (var p in (IEnumerable<Pedido>)c.Object!)
            texto.Append(p.Id).Append(';').Append(p.Cliente).Append(';').Append($"{p.Total:F2}").Append('\n');

        await c.HttpContext.Response.WriteAsync(texto.ToString(), codificacao);
    }
}
```

```bash
for tipo in application/json text/csv application/xml image/png; do
  echo "--- $tipo"
  curl -s -w "[%{http_code}]\n" localhost:5000/pedidos -H "Accept: $tipo" | cut -c1-150
done
```

```text saída
--- application/json
[{"id":1,"cliente":"Ana","total":28.5},{"id":2,"cliente":"Jonas","total":66.5}][200]
--- text/csv
id;cliente;total
1;Ana;28,50
2;Jonas;66,50
[200]
--- application/xml
<ArrayOfPedido xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema"><Pedido><Id>1</Id><Cliente>Ana</Clie
--- image/png
[406]
```

A ação é a mesma nas quatro. Quem muda é o **formatador**.

## Fixar um formato

Às vezes não há negociação: a ação sempre devolve a mesma coisa. Diga isso:

```csharp trecho
[HttpGet("etiqueta/{id:int}")]
[Produces("text/plain")]
public string Etiqueta(int id) => $"PEDIDO {id}";
```

## E nas minimal APIs?

Elas não negociam: um objeto vira JSON, e acabou. Para outro formato, devolva de propósito com `TypedResults.Text(csv, "text/csv")` ou `TypedResults.File(...)`. Se a sua API precisa mesmo falar várias línguas no mesmo endereço, os controllers levam vantagem.

> [!nao] CSV com ponto e vírgula?
>
> No Brasil, planilhas costumam separar com `;`, porque a vírgula já separa os centavos. E um valor que começa com `=` pode virar **fórmula** ao abrir no Excel. Se o texto veio de um cliente, escreva um apóstrofo na frente.

> [!atencao] Precisa de XML?
>
> Só se alguém pediu. Cada formato a mais é mais um para testar e manter. A maioria das APIs vive bem com JSON e um botão de exportar em CSV.
