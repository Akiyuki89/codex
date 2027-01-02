> [!definicao]
>
> **Razor Pages** organiza um site em **páginas**. Cada uma tem dois arquivos: o `.cshtml`, com o HTML, e o `.cshtml.cs`, com o código. O arquivo `Pages/Pedidos/Novo.cshtml` responde em `/Pedidos/Novo`. Sem configurar rota nenhuma.

> [!analogia] O balcão e a janelinha
>
> Cada assunto tem o seu **guichê**, com uma placa. Atrás do vidro, uma pessoa. Você chega para **olhar**, e ela mostra o que há. Você **entrega um papel**, e ela confere, carimba e diz "pode ir ao guichê 3 ver o resultado". Ela manda você ao 3 para que, se você der meia-volta, **não entregue o papel de novo**.

```animacao
guiche-da-pagina-cs
```

## Uma página completa

```razor Pages/Pedidos/Index.cshtml
@page
@model Lavanderia.Pages.Pedidos.IndexModel
@addTagHelper *, Microsoft.AspNetCore.Mvc.TagHelpers
@if (Model.Aviso is not null) { <p role="status">@Model.Aviso</p> }
@foreach (var p in Model.Lista) { <p>@p</p> }
<form method="post"><input name="cliente" /><button>Abrir</button></form>
```

```csharp Pages/Pedidos/Index.cshtml.cs
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace Lavanderia.Pages.Pedidos;

public class IndexModel(Banco banco) : PageModel
{
    public IReadOnlyList<string> Lista { get; private set; } = [];
    [TempData] public string? Aviso { get; set; }          // sobrevive a um redirecionamento, e some

    public void OnGet() => Lista = banco.Pedidos;

    public IActionResult OnPost(string? cliente)
    {
        if (string.IsNullOrWhiteSpace(cliente)) return BadRequest();
        banco.Pedidos.Add(cliente);
        Aviso = $"pedido de {cliente} aberto";
        return RedirectToPage();                           // e nunca Page()
    }
}
```

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddRazorPages();
builder.Services.AddSingleton<Banco>();
var app = builder.Build();
app.MapRazorPages();
app.Run();

public class Banco { public List<string> Pedidos { get; } = ["Davi"]; }
```

```bash
curl -s -c pote localhost:5000/Pedidos > pagina.html
token=$(grep -o 'name="__RequestVerificationToken"[^>]*value="[^"]*"' pagina.html | sed 's/.*value="//; s/"//')
echo "sem o token:"; curl -s -b pote -o /dev/null -w "%{http_code}\n" -d cliente=Ana localhost:5000/Pedidos
echo "com o token:"; curl -s -b pote -c pote -o /dev/null -w "%{http_code} para %{redirect_url}\n" -d cliente=Ana --data-urlencode "__RequestVerificationToken=$token" localhost:5000/Pedidos
curl -s -b pote -c pote localhost:5000/Pedidos | grep -oE '<p[^/]*</p>'
echo "recarregando:"; curl -s -b pote localhost:5000/Pedidos | grep -oE '<p[^/]*</p>'
```

```text saída
sem o token:
400
com o token:
302 para http://localhost:5000/Pedidos
<p role="status">pedido de Ana aberto</p>
<p>Davi</p>
<p>Ana</p>
recarregando:
<p>Davi</p>
<p>Ana</p>
```

O formulário ganhou um **token** escondido sem você escrever nada. Sem ele, 400: é a proteção contra CSRF, ligada de fábrica.

## Por que redirecionar

Se o `OnPost` devolvesse a página direto, um **F5** mandaria o formulário de novo, e haveria dois pedidos da Ana. Redirecionando, o F5 repete só a consulta. O nome do hábito é **POST, redirect, GET**.

O `TempData` leva o aviso pelo redirecionamento e se apaga depois de lido. Veja que, ao recarregar, ele sumiu.

## Mais de um botão

```razor trecho
<form method="post" asp-route-id="@p.Id">
    <button asp-page-handler="Cancelar">Cancelar</button>
    <button asp-page-handler="Entregar">Entregar</button>
</form>
```

Eles chamam `OnPostCancelarAsync(int id)` e `OnPostEntregarAsync(int id)`.

## Endereços com parâmetro

`@page "{id:int}"` no alto do arquivo faz `/Pedidos/Detalhe/7`. Sem um número, 404, antes do seu código.

## Para que serve

```ramos
O que vou fazer?
Um sistema interno, cadastros, painel -> Razor Pages
Um site com muitas telas parecidas por assunto -> MVC também serve bem
Uma tela muito interativa, com arrastar e atualizar -> Blazor ou JavaScript
Um aplicativo para celular -> Uma API
```

O HTML pronto abre rápido, funciona sem JavaScript e é lido por buscadores.

> [!nao] Propriedade que aceita de tudo
>
> `[BindProperty] public Pedido Pedido { get; set; }` preenche **todos** os campos que vierem no formulário, até os que não estão na tela. Use uma classe só com o que a pessoa pode preencher. Veja [dados demais](/conceitos/mass-assignment-e-excesso-de-dados-no-aspnet).

> [!atencao] Um objeto novo por pedido
>
> O `PageModel` nasce e morre a cada visita. Um campo preenchido no `OnGet` está **vazio** no `OnPost`. O que precisa voltar vai no formulário, ou é buscado outra vez.
