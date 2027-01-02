> [!definicao]
>
> **Validar** é conferir se o que chegou faz sentido **antes** de usar. Os **atributos de validação** são etiquetas entre colchetes que você põe em cima de cada propriedade, dizendo o que ela aceita.

> [!analogia] As regras na porta da máquina
>
> Na porta da máquina há uma plaquinha: "até 8 quilos, nada de couro, confira os bolsos". Quem trabalha ali lê a placa antes de ligar. A regra está **colada na máquina**, e não em um manual no escritório. Com os atributos, a regra está colada no campo.

```animacao
placa-da-maquina-cs
```

## Etiquetas nos campos

```csharp NovoPedido.cs
using System.ComponentModel.DataAnnotations;

public class NovoPedido : IValidatableObject
{
    [Required(ErrorMessage = "Diga o nome do cliente.")]
    [StringLength(80, MinimumLength = 2, ErrorMessage = "O nome precisa ter de 2 a 80 letras.")]
    public string? Cliente { get; init; }

    [EmailAddress(ErrorMessage = "Este e-mail não parece certo.")]
    public string? Email { get; init; }

    [Required, Range(1, 50, ErrorMessage = "Aceitamos de {1} a {2} peças.")]
    public int? Pecas { get; init; }

    public DateOnly? Retirada { get; init; }
    public bool Entregar { get; init; }
    public string? Endereco { get; init; }

    // regra que olha dois campos ao mesmo tempo
    public IEnumerable<ValidationResult> Validate(ValidationContext contexto)
    {
        if (Entregar && string.IsNullOrWhiteSpace(Endereco))
            yield return new("Para entregar, precisamos do endereço.", [nameof(Endereco)]);
    }
}
```

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();

var app = builder.Build();
app.MapPost("/pedidos", (NovoPedido p) => $"recebido: {p.Cliente}, {p.Pecas} peças");
app.Run();
```

```bash
mandar() { curl -s localhost:5000/pedidos -H "Content-Type: application/json" -d "$1" | python3 -c '
import sys, json
t = sys.stdin.read()
try: print(*[f"{c}: {e[0]}" for c, e in json.loads(t)["errors"].items()], sep="\n")
except ValueError: print(t)'; echo; }

mandar '{"cliente":"A","email":"ana","pecas":90,"entregar":true}'
mandar '{"cliente":"Ana","pecas":3,"entregar":true}'
mandar '{"cliente":"Ana","pecas":3}'
```

```text saída
Cliente: O nome precisa ter de 2 a 80 letras.
Email: Este e-mail não parece certo.
Pecas: Aceitamos de 1 a 50 peças.

Endereco: Para entregar, precisamos do endereço.

recebido: Ana, 3 peças
```

Cada campo veio com a sua frase, pronta para aparecer ao lado do campo na tela.

## Os atributos do dia a dia

| Atributo | Confere |
| --- | --- |
| `[Required]` | Veio, e não está vazio |
| `[StringLength(80, MinimumLength = 2)]` | Tamanho do texto |
| `[Range(1, 50)]` | Número na faixa |
| `[EmailAddress]`, `[Url]`, `[Phone]` | Cara de e-mail, de endereço, de telefone |
| `[RegularExpression(@"\d{5}-\d{3}")]` | Um desenho de texto |
| `[Compare("Senha")]` | Igual a outro campo |
| `[AllowedValues("P", "M", "G")]` | Um da lista |
| `[Length(1, 10)]` | Quantidade de itens da lista |

Quase todos **aceitam nulo**. `[Range(1, 50)]` em um campo que não veio passa. Quem exige a presença é o `[Required]`.

## O seu próprio atributo

Uma regra que se repete em vários lugares vira etiqueta também:

```csharp trecho
public class NoFuturoAttribute : ValidationAttribute
{
    protected override ValidationResult? IsValid(object? valor, ValidationContext contexto) =>
        valor is DateOnly dia && dia <= DateOnly.FromDateTime(DateTime.Today)
            ? new ValidationResult("Escolha um dia a partir de amanhã.")
            : ValidationResult.Success;
}
```

## A ordem das conferências

O `Validate` do `IValidatableObject` só roda quando os atributos **passaram todos**. Por isso a falta do endereço só apareceu no segundo pedido, embora os dois pedissem entrega. Não é defeito: não adianta comparar dois campos quando um deles está quebrado.

> [!nao] A tela já valida
>
> O JavaScript do navegador pode ser desligado, e qualquer pessoa chama a API pelo `curl`. Validar na tela é **gentileza**. Validar no servidor é **segurança**. Faça os dois, e confie só no segundo.

> [!atencao] E-mail válido não é e-mail que existe
>
> `[EmailAddress]` aceita `a@b`. Nenhuma expressão garante que a caixa existe. Se isso importa, mande uma mensagem com um link de confirmação.
