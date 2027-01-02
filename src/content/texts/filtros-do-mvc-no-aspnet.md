> [!definicao]
>
> Os **filtros do MVC** são trechos que o ASP.NET roda em momentos certos **em volta de uma ação**: antes de montar os parâmetros, antes da ação, depois dela, quando há erro e na hora de escrever a resposta.

> [!analogia] As paradas do elevador
>
> O elevador vai do térreo à cobertura, onde trabalha quem resolve o seu caso. No caminho ele **para em andares**: na portaria conferem o crachá, em outro andar já podem ter a resposta pronta em uma gaveta, em outro olham os papéis. Na descida, carimbam. Cada tipo de filtro é um andar.

```animacao
paradas-do-elevador-cs
```

## Os cinco andares

**Da porta até a ação e de volta**

```fluxo
Autorização | Pode entrar? É o primeiro de todos
Recurso | Antes do binding: bom para responder de um cache
Ação | Com os parâmetros prontos, antes e depois do método
Exceção | Só quando a ação estoura
Resultado | Em volta da escrita da resposta
```

## Um filtro de ação

Este anota quem fez o quê, e só nas ações em que você pendurar o atributo:

```csharp AnotarAttribute.cs
using Microsoft.AspNetCore.Mvc.Filters;

public class AnotarAttribute(string assunto) : ActionFilterAttribute
{
    public override async Task OnActionExecutionAsync(ActionExecutingContext antes, ActionExecutionDelegate proximo)
    {
        var dados = string.Join(", ", antes.ActionArguments.Select(a => $"{a.Key}={a.Value}"));
        Console.WriteLine($"[{assunto}] vai rodar com {dados}");

        var depois = await proximo();

        Console.WriteLine($"[{assunto}] {(depois.Exception is null ? "deu certo" : "falhou")}");
    }
}
```

```csharp Controllers/PedidosController.cs
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("pedidos")]
public class PedidosController : ControllerBase
{
    [HttpGet("{id:int}")]
    public string Ver(int id) => $"pedido {id}";

    [HttpDelete("{id:int}")]
    [Anotar("cancelamento")]
    public IActionResult Cancelar(int id) => NoContent();
}
```

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();
```

```bash
curl -s localhost:5000/pedidos/7
curl -s -X DELETE localhost:5000/pedidos/7
```

```text no terminal do servidor
[cancelamento] vai rodar com id=7
[cancelamento] deu certo
```

Só o cancelamento foi anotado. O `antes.ActionArguments` mostra os valores já convertidos.

## Onde pendurar

| Lugar | Como | Vale para |
| --- | --- | --- |
| Ação | `[Anotar("x")]` no método | Uma ação |
| Controller | `[Anotar("x")]` na classe | Todas as dele |
| Aplicação | `AddControllers(o => o.Filters.Add<MeuFiltro>())` | Todos os controllers |

## Filtro que precisa de um serviço

Um atributo é escrito no código e não recebe injeção. Quando o filtro precisa do banco, escreva uma classe comum e peça ao ASP.NET que a monte:

```csharp trecho
public class SoDoDono(LavanderiaContext banco) : IAsyncActionFilter { … }

builder.Services.AddScoped<SoDoDono>();

[ServiceFilter<SoDoDono>]
public IActionResult Cancelar(int id) => …
```

## Parar antes da ação

Preencher `antes.Result` encerra ali mesmo, e a ação não roda:

```csharp trecho
if (loja.EstaFechada)
{
    antes.Result = new ObjectResult("Voltamos às 8h.") { StatusCode = 503 };
    return;
}
```

> [!nao] Filtro de exceção para tudo
>
> Ele só vê erros de **controllers**. Um erro em um middleware ou em uma minimal API passa por fora. Para a aplicação inteira, use o [IExceptionHandler](/conceitos/tratamento-global-de-excecoes-com-iexceptionhandler-no-aspnet).

> [!atencao] Não esconda regra em filtro
>
> Filtro é ótimo para o que se repete e não é negócio: medir, anotar, conferir crachá. Uma regra como "pedido entregue não pode ser cancelado" escondida em um atributo vira mistério para quem lê a ação.
