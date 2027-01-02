> [!definicao]
>
> Um bom formulário faz três coisas quando algo está errado: diz **qual** campo, diz **o quê** e **não apaga** o resto. O ASP.NET faz as três, a partir de atributos na classe.

> [!analogia] A professora que devolve a prova
>
> Ela não rasga a prova e manda fazer outra. Devolve **a mesma folha**, com as respostas lá e um círculo vermelho **ao lado** da questão errada: "faltou a unidade". Você conserta só aquilo. Há também o colega que olha antes e avisa "esqueceu o nome". Ajuda muito, e **quem dá a nota** continua sendo ela.

```animacao
prova-devolvida-cs
```

## Da classe à tela

```csharp Pages/Novo.cshtml.cs
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace Lavanderia.Pages;

public class NovoModel : PageModel
{
    [BindProperty] public Formulario Novo { get; set; } = new();

    public IActionResult OnPost()
    {
        if (Novo.Coleta is { DayOfWeek: DayOfWeek.Sunday })                     // regra que os atributos não sabem
            ModelState.AddModelError("Novo.Coleta", "Domingo a loja está fechada");

        if (!ModelState.IsValid) return Page();                                 // a mesma página, com tudo que foi digitado
        return RedirectToPage("/Index");
    }

    public class Formulario
    {
        [Display(Name = "Nome"), Required(ErrorMessage = "Diga o seu nome"), StringLength(80)]
        public string? Cliente { get; set; }

        [Range(1, 50, ErrorMessage = "De 1 a 50 quilos")]
        public int Quilos { get; set; } = 1;

        [DataType(DataType.Date)] public DateOnly? Coleta { get; set; }
    }
}
```

```razor Pages/Novo.cshtml
@page
@model Lavanderia.Pages.NovoModel
@addTagHelper *, Microsoft.AspNetCore.Mvc.TagHelpers
<form method="post" asp-antiforgery="false">
    <label asp-for="Novo.Cliente"></label>
    <input asp-for="Novo.Cliente" autocomplete="name">
    <span asp-validation-for="Novo.Cliente"></span>
    <input asp-for="Novo.Quilos"><span asp-validation-for="Novo.Quilos"></span>
    <input asp-for="Novo.Coleta"><span asp-validation-for="Novo.Coleta"></span>
    <button>Abrir</button>
</form>
```

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddRazorPages(o => o.Conventions.ConfigureFilter(new Microsoft.AspNetCore.Mvc.IgnoreAntiforgeryTokenAttribute()));   // só para testar com curl
var app = builder.Build();
app.MapRazorPages();
app.Run();
```

```bash
echo "--- ao abrir"; curl -s localhost:5000/Novo | grep 'Novo_Cliente'
echo "--- com erros"; curl -s localhost:5000/Novo -d Novo.Cliente= -d Novo.Quilos=80 -d Novo.Coleta=2027-01-10 | grep -oE '(value="(80|2027[^"]*)"|class="field-validation-error"[^>]*>[^<]*)'
```

```html saída
--- ao abrir
    <label for="Novo_Cliente">Nome</label>
    <input autocomplete="name" type="text" data-val="true" data-val-length="The field Nome must be a string with a maximum length of 80." data-val-length-max="80" data-val-required="Diga o seu nome" id="Novo_Cliente" maxlength="80" name="Novo.Cliente" value="">
--- com erros
class="field-validation-error" data-valmsg-for="Novo.Cliente" data-valmsg-replace="true">Diga o seu nome
value="80"
class="field-validation-error" data-valmsg-for="Novo.Quilos" data-valmsg-replace="true">De 1 a 50 quilos
value="2027-01-10"
class="field-validation-error" data-valmsg-for="Novo.Coleta" data-valmsg-replace="true">Domingo a loja est&#xE1; fechada
```

O 80 e a data **voltaram preenchidos**, cada erro ficou no seu campo, e o do domingo, que é regra da loja, apareceu do mesmo jeito que os outros. O `&#xE1;` é só o "á": o Razor escreve os acentos assim, e o navegador mostra a letra.

Veja também os `data-val-…`: o tag helper copiou as regras da classe para o HTML.

## O colega que avisa antes

Esses atributos são lidos por dois scripts que vêm no modelo do projeto, na partial `_ValidationScriptsPartial`. Com eles, o erro aparece **antes** de enviar.

Quem quer menos peso usa o que o navegador já traz: `required`, `min`, `maxlength`. E nos dois casos, **nada disso protege**: qualquer um manda um POST sem passar pela tela.

## Acessível

- Todo campo com `<label asp-for>`. O texto sumindo dentro do campo não substitui.
- Ligue o erro ao campo com `aria-describedby`.
- Um resumo no alto, com `asp-validation-summary="All"`, ajuda em formulário longo.
- Cor sozinha não basta: o texto precisa dizer o que houve.

## Armadilhas

| Sintoma | Causa |
| --- | --- |
| Número nunca acusa "obrigatório" | `int` vazio vira zero. Use `int?` com `[Required]` |
| `1,5` é recusado | O navegador manda ponto, e o servidor espera a cultura dele. Defina uma cultura só |
| Mudei o valor no `OnPost`, e a tela mostra o antigo | O que foi digitado tem preferência. Use `ModelState.Remove` naquele campo |
| Campo escondido com o preço | A pessoa muda. Busque o preço no servidor |

> [!nao] Mensagens em português
>
> Muitas mensagens padrão vêm em inglês. Escreva `ErrorMessage` nos atributos, ou registre um tradutor em `AddDataAnnotationsLocalization`. As de conversão, como "não é um número", ficam em `ModelBindingMessageProvider`.

> [!atencao] Não desligue a proteção
>
> O exemplo tira o token para caber em um teste com `curl`. Em um projeto de verdade, deixe como vem de fábrica.
