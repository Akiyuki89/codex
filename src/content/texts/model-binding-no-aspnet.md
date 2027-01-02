> [!definicao]
>
> **Model binding** é o trabalho de transformar os textos do pedido em **objetos C#**. Nos controllers ele faz mais do que nas minimal APIs: lê também formulários com campos dentro de campos e anota cada erro em uma lista chamada `ModelState`.

> [!analogia] Passar a limpo
>
> O cliente preencheu a ficha à caneta, com letra ruim. A atendente **passa a limpo**: "4 camisas" vira o número 4, "amanhã" não vira data nenhuma. Ela não joga a ficha fora no primeiro problema. Vai até o fim e **anota todos os campos ilegíveis** para perguntar de uma vez.

```animacao
passar-a-limpo-cs
```

## Todos os erros de uma vez

```csharp Controllers/EntregasController.cs
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("entregas")]
public class EntregasController : ControllerBase
{
    [HttpPost("{pedido:int}")]
    public IActionResult Agendar(int pedido, [FromQuery] DateOnly dia, [FromForm] Endereco endereco) =>
        Ok($"pedido {pedido}, {dia:dd/MM}, {endereco.Rua}, {endereco.Numero}, CEP {endereco.Cep}");
}

public class Endereco
{
    [Required] public string Rua { get; set; } = "";
    [Range(1, 99999)] public int Numero { get; set; }
    [RegularExpression(@"\d{5}-\d{3}")] public string Cep { get; set; } = "";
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
curl -s "localhost:5000/entregas/7?dia=2027-01-12" -d "Rua=das Flores&Numero=12&Cep=01000-000"; echo
curl -s "localhost:5000/entregas/7?dia=2027-01-12" -d "Numero=zero&Cep=123" | python3 -m json.tool --no-ensure-ascii
```

```text saída
pedido 7, 12/01, das Flores, 12, CEP 01000-000
{
    "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
    "title": "One or more validation errors occurred.",
    "status": 400,
    "errors": {
        "Cep": [
            "The field Cep must match the regular expression '\\d{5}-\\d{3}'."
        ],
        "Rua": [
            "The Rua field is required."
        ],
        "Numero": [
            "The value 'zero' is not valid for Numero."
        ]
    },
}
```

A ação nem foi chamada na segunda vez. O cliente recebeu a lista completa e conserta tudo em uma só tentativa.

## De onde vem cada coisa

| Atributo | Origem | Sem atributo, com `[ApiController]` |
| --- | --- | --- |
| `[FromRoute]` | O endereço | Nome igual ao da rota |
| `[FromQuery]` | Depois do `?` | Tipos simples |
| `[FromBody]` | JSON do corpo | Classes e records |
| `[FromForm]` | Formulário | `IFormFile` |
| `[FromHeader]` | Cabeçalho | Nunca: diga sempre |
| `[FromServices]` | Injeção de dependência | Tipos registrados |

Só **um** parâmetro pode vir do corpo. O corpo é lido uma vez, como uma carta que se abre e se lê em voz alta.

## ModelState à mão

Quando a regra precisa do banco, você mesmo acrescenta um erro e usa o mesmo formato de resposta:

```csharp trecho
if (await banco.Clientes.AnyAsync(c => c.Email == novo.Email))
{
    ModelState.AddModelError(nameof(novo.Email), "Já existe um cliente com este e-mail.");
    return ValidationProblem(ModelState);
}
```

## Receber só o que se pode preencher

O *binding* preenche **toda propriedade pública** que encontrar. Se a ação recebe a própria entidade do banco, com uma propriedade `Desconto`, qualquer pessoa pode mandar `"desconto": 100` no JSON, mesmo que a tela não mostre o campo. Por isso a ação recebe uma classe feita para ela, um [DTO](/conceitos/dtos-e-mapeamento-no-aspnet). O assunto tem nome e artigo: [mass assignment](/conceitos/mass-assignment-e-excesso-de-dados-no-aspnet).

> [!nao] int que vira zero
>
> Um `int Quantidade` que não veio no JSON chega como `0`, e `[Required]` não reclama, porque zero é um valor. Use `int?` com `[Required]`, ou a palavra `required` do C#, para perceber a falta.

> [!atencao] Datas
>
> `2027-01-12` é lida igual no mundo todo. `12/01/2027` é 12 de janeiro aqui e 1º de dezembro nos Estados Unidos, e a configuração do servidor decide qual. Em API, use sempre ano-mês-dia.
