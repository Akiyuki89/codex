> [!definicao]
>
> Um **tag helper** parece um atributo de HTML, e o **servidor** o entende: `asp-page="/Pedidos"` vira o endereço certo. Para pedaços de tela que se repetem, há as **partials**, só desenho, e os **view components**, que buscam os próprios dados.

> [!analogia] O carimbo, o adesivo e o quadro de avisos
>
> O **carimbo** completa o papel: você deixa o espaço, e ele põe data e número. O **adesivo** é um desenho pronto, colado onde quiser. O **quadro de avisos** tem uma funcionária só dele: ela vai buscar as novidades e atualiza, e a sala onde está pendurado **nem precisa saber**.

```animacao
carimbo-e-quadro-cs
```

## Os prontos

| Escreve | Sai |
| --- | --- |
| `<a asp-page="/Pedidos/Detalhe" asp-route-id="7">` | `<a href="/Pedidos/Detalhe/7">` |
| `<input asp-for="Novo.Cliente">` | Nome, id, valor e regras de validação |
| `<span asp-validation-for="Novo.Cliente">` | A mensagem de erro daquele campo |
| `<link href="~/site.css" asp-append-version="true">` | O endereço com uma marca que muda com o arquivo |
| `<environment include="Development">` | Só naquele ambiente |

O primeiro tem um ganho discreto: renomeou a rota, e os links se acertam.

## O seu, e um componente

```csharp Ajudantes.cs
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Razor.TagHelpers;

namespace Lavanderia;

[HtmlTargetElement("dinheiro")]
public class DinheiroTagHelper : TagHelper
{
    public decimal Valor { get; set; }

    public override void Process(TagHelperContext contexto, TagHelperOutput saida)
    {
        saida.TagName = "span";
        saida.TagMode = TagMode.StartTagAndEndTag;
        saida.Attributes.SetAttribute("class", Valor < 0 ? "negativo" : "dinheiro");
        saida.Content.SetContent($"R$ {Valor:0.00}");      // SetContent codifica; SetHtmlContent, não
    }
}

public class AtrasadosViewComponent(Banco banco) : ViewComponent
{
    public IViewComponentResult Invoke(int maximo) => View(banco.Atrasados.Take(maximo).ToList());
}

public class Banco { public List<string> Atrasados { get; } = ["Ana", "Rui", "Bia"]; }
```

```razor Pages/Index.cshtml
@page
@addTagHelper *, Microsoft.AspNetCore.Mvc.TagHelpers
@addTagHelper *, Lavanderia
<p>Saldo: <dinheiro valor="-12.5m" /></p>
<partial name="_Cartao" model='"Ana"' />
<vc:atrasados maximo="2" />
```

```razor Pages/Shared/_Cartao.cshtml
@model string
<article><h2>@Model</h2></article>
```

```razor Pages/Shared/Components/Atrasados/Default.cshtml
@model List<string>
<aside>Atrasados: @string.Join(", ", Model)</aside>
```

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddRazorPages();
builder.Services.AddSingleton<Lavanderia.Banco>();
var app = builder.Build();
app.MapRazorPages();
app.Run();
```

```bash
curl -s localhost:5000/
```

```html saída
<p>Saldo: <span class="negativo">R$ -12,50</span></p>
<article><h2>Ana</h2></article>
<aside>Atrasados: Ana, Rui</aside>
```

A página pediu "até 2 atrasados" e **não sabe** de onde eles vieram. O componente recebeu o banco por injeção.

O `@addTagHelper` é o que liga tudo. Ponha no `_ViewImports.cshtml`, e vale para todas as páginas. Esquecido, a etiqueta vai **crua** para o navegador, sem erro nenhum.

## Qual usar

```ramos
O pedaço que se repete…
Só formata um valor ou completa uma etiqueta -> Tag helper
É HTML, com dados que a página já tem -> Partial
Precisa buscar dados por conta própria -> View component
Reage a cliques sem recarregar -> Blazor ou JavaScript
```

## Uma lista que se atualiza sozinha

Uma ideia útil: um endereço que devolve só a **partial**, e um pouco de JavaScript que troca aquele pedaço da tela:

```csharp trecho
public PartialViewResult OnGetLista() => Partial("_Lista", banco.Pedidos);
```

A biblioteca **htmx** faz essa troca com atributos no HTML, sem escrever JavaScript. Combina muito bem com Razor.

> [!nao] Partial dentro de laço
>
> Cem linhas, cem partials. Funciona, e cada uma tem um custo. Para tabelas grandes, escreva a linha no próprio laço.

> [!atencao] Lógica no tag helper
>
> Ele formata. Se começa a consultar o banco para decidir a cor, virou um componente disfarçado, difícil de achar depois.
