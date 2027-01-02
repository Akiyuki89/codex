> [!definicao]
>
> **Razor** é um jeito de escrever HTML com **lacunas** preenchidas por C#. O sinal **`@`** marca onde entra o código. O servidor preenche tudo e manda ao navegador um HTML **pronto**, sem nenhum C# dentro.

> [!analogia] O convite impresso
>
> A gráfica faz o convite com espaços: "Querida **______**, esperamos você às **______**". Na hora, alguém preenche cada um. Quem recebe vê um convite **inteiro**, e nunca a lacuna. E se o nome vier com um rabisco estranho, quem preenche **copia as letras**, e não obedece ao que o rabisco manda fazer.

```animacao
convite-impresso-cs
```

## A página

```razor Pages/Index.cshtml
@page
@{
    var cliente = "Ana <b>Silva</b>";
    var pecas = new[] { ("camisa", 9m), ("vestido", 38m) };
}
<h1>Oi, @cliente</h1>
@if (pecas.Length == 0)
{
    <p>Nada por aqui.</p>
}
else
{
    <ul>
    @foreach (var (nome, preco) in pecas)
    {
        <li class="@(preco > 20 ? "caro" : null)">@nome: R$ @preco.ToString("0.00")</li>
    }
    </ul>
}
<p>Total: @(pecas.Sum(p => p.Item2) * 1.1m)</p>
<p>Dúvidas? rute@lavanderia.example ou @@rute</p>
```

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddRazorPages();
var app = builder.Build();
app.MapRazorPages();
app.Run();
```

```bash
curl -s localhost:5000/
```

```html saída
<h1>Oi, Ana &lt;b&gt;Silva&lt;/b&gt;</h1>
    <ul>
        <li>camisa: R$ 9,00</li>
        <li class="caro">vestido: R$ 38,00</li>
    </ul>
<p>Total: 51,7</p>
<p>Dúvidas? rute@lavanderia.example ou @rute</p>
```

Quatro coisas para notar:

- O nome veio com `<b>`, e a página mostrou as **letras**, sem obedecer. Essa codificação é automática e protege contra [XSS](/conceitos/xss-e-csrf-no-aspnet).
- O atributo `class` **sumiu** quando o valor era nulo.
- Contas e expressões com espaço pedem parênteses: `@(…)`.
- Um e-mail é reconhecido sozinho. Um arroba solto se escreve `@@`.

## Os sinais

| Escreve | Para |
| --- | --- |
| `@nome` | Mostrar um valor |
| `@(a + b)` | Mostrar uma conta |
| `@{ … }` | Rodar código sem mostrar |
| `@if`, `@foreach` | Decidir e repetir |
| `@* … *@` | Comentar, sem ir para o navegador |
| `@Html.Raw(x)` | Mostrar **sem** codificar. Só para HTML que você mesmo gerou |

## A moldura

Cabeçalho, menu e rodapé ficam em **um** arquivo, o layout:

```razor trecho de Pages/Shared/_Layout.cshtml
<!doctype html>
<html lang="pt-BR">
<head><title>@ViewData["Title"] | Lavanderia da Rute</title></head>
<body>
    <nav>…</nav>
    <main>@RenderBody()</main>
    @await RenderSectionAsync("Scripts", required: false)
</body>
</html>
```

`RenderBody()` é onde entra cada página. Dois arquivos pequenos completam:

| Arquivo | Vale para todas as páginas da pasta |
| --- | --- |
| `_ViewStart.cshtml` | Qual layout usar |
| `_ViewImports.cshtml` | Os `using` e os tag helpers |

O sublinhado no começo avisa: **não é uma página** que se visita.

## Onde o Razor aparece

| Nome | Arquivo | O que é |
| --- | --- | --- |
| [Razor Pages](/conceitos/razor-pages-no-aspnet) | `.cshtml` | Uma página por arquivo |
| [MVC](/conceitos/mvc-com-views-no-aspnet) | `.cshtml` | Controller escolhe a view |
| [Blazor](/conceitos/o-que-e-blazor-e-os-modos-de-renderizacao) | `.razor` | Componentes que podem reagir a cliques |

A escrita é quase a mesma. Muda quem chama e o que acontece depois.

> [!nao] Conta na página
>
> `@(pecas.Sum(…) * 1.1m)` ficou ali para mostrar a sintaxe. Em um sistema, a taxa é regra, e regra não mora em HTML. A página recebe o total **pronto**.

> [!atencao] Dentro de um script
>
> `<script>var nome = '@nome'</script>` usa a codificação de **HTML**, que não serve para JavaScript. Ponha o valor em um atributo `data-nome="@nome"` e leia de lá.
