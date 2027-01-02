> [!definicao]
>
> **MVC** quer dizer **model, view, controller**. O **controller** recebe o pedido, busca o que precisa e escolhe uma **view**. A view é o HTML em Razor. O **model** é o que vai de um para a outra. É o modelo de sites mais antigo do ASP.NET, e ainda um dos mais comuns em empresas.

> [!analogia] O garçom, a cozinha e o prato montado
>
> O **garçom** ouve o pedido e leva à cozinha. A comida pronta vai para quem **monta o prato**: a salada aqui, o molho ali. Quem monta não cozinha nem conversa com o cliente. E recebe **só o que vai no prato**, sem a panela inteira.

```animacao
garcom-e-montagem-cs
```

## Os três

```csharp Controllers/PedidosController.cs
using Microsoft.AspNetCore.Mvc;

public class PedidosController : Controller
{
    public IActionResult Index() => View(new PainelViewModel(
        Titulo: "Pedidos de hoje",
        Linhas: [new("Ana", "pronto", 38m), new("Davi", "lavando", 9m)]));

    public IActionResult Detalhe(int id) => id == 7 ? View("Ficha", $"Pedido {id}") : NotFound();
}

public record Linha(string Cliente, string Situacao, decimal Total);
public record PainelViewModel(string Titulo, List<Linha> Linhas)
{
    public decimal Soma => Linhas.Sum(l => l.Total);
}
```

```razor Views/Pedidos/Index.cshtml
@model PainelViewModel
<h1>@Model.Titulo</h1>
@foreach (var l in Model.Linhas)
{
    <p>@l.Cliente: @l.Situacao</p>
}
<p>Soma: R$ @Model.Soma.ToString("0.00")</p>
```

```razor Views/Pedidos/Ficha.cshtml
@model string
<h1>@Model</h1>
```

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapControllerRoute("padrao", "{controller=Pedidos}/{action=Index}/{id?}");
app.Run();
```

```bash
curl -s localhost:5000/
curl -s localhost:5000/pedidos/detalhe/7
curl -s -o /dev/null -w "%{http_code}\n" localhost:5000/pedidos/detalhe/8
```

```html saída
<h1>Pedidos de hoje</h1>
    <p>Ana: pronto</p>
    <p>Davi: lavando</p>
<p>Soma: R$ 47,00</p>
<h1>Pedido 7</h1>
404
```

`View()` sem nome procura `Views/Pedidos/Index.cshtml`: a pasta tem o nome do controller, e o arquivo, o da ação. A convenção economiza configuração, e confunde quem não a conhece.

## ViewModel

A tela não recebe o `Pedido` do banco. Recebe um objeto com **o que ela mostra**, no formato dela. Três motivos:

- a entidade tem campos que não deveriam chegar perto do HTML;
- um carregamento sob demanda dispararia consultas **dentro** da view;
- a tela muda por um motivo, e a tabela, por outro.

## Passar dados

| Jeito | Quando |
| --- | --- |
| Model com tipo | Sempre que possível: o compilador confere |
| `ViewData["Title"]` | Coisas pequenas para o layout |
| `TempData` | Um aviso que atravessa um redirecionamento |

`ViewBag.Titlo`, com erro de digitação, não falha: aparece **vazio**. É por isso que o primeiro é melhor.

## MVC ou Razor Pages?

| | MVC | Razor Pages |
| --- | --- | --- |
| Uma tela são | Controller, view, ViewModel, em três pastas | Dois arquivos juntos |
| Bom quando | Várias ações dividem um assunto | Cada tela é um assunto |
| Você vai encontrar | Em quase toda empresa com .NET | Em projetos mais novos |

Os dois convivem no mesmo projeto, e os dois usam as mesmas peças por baixo.

## MVC e API

Um controller de **API** herda de `ControllerBase`, leva `[ApiController]` e devolve dados. Um de **site** herda de `Controller` e devolve `View`. Misturar os dois na mesma classe confunde a validação e as respostas de erro.

> [!nao] Token contra CSRF
>
> No MVC, o formulário ganha o token, mas a **conferência** precisa ser ligada. Faça isso para todos: `options.Filters.Add(new AutoValidateAntiforgeryTokenAttribute())`.

> [!atencao] View que pensa
>
> Um `@if` que decide se a pessoa **pode** cancelar é regra escondida em HTML. O ViewModel traz `PodeCancelar` pronto, e a view só obedece. E o servidor confere de novo quando o botão é apertado.
