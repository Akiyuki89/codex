> [!definicao]
>
> **FluentValidation** é uma biblioteca em que as regras moram em uma **classe só delas**, escritas em cadeia, quase como uma frase. Ela brilha quando a regra tem "se", "quando" ou precisa perguntar algo ao banco.

> [!analogia] A inspetora
>
> A plaquinha na máquina funciona para "até 8 quilos". Mas "se for noivo, só com prova marcada; se for hotel, pode passar de 50 peças" não cabe em uma placa. A lavanderia contrata uma **inspetora**, que conhece todas as condições e carrega a própria prancheta.

```animacao
inspetora-com-prancheta-cs
```

## Uma classe de regras

```csharp NovoPedidoRegras.cs
using FluentValidation;

public record NovoPedido(string Cliente, string Tipo, int Pecas, DateOnly? Prova);

public class NovoPedidoRegras : AbstractValidator<NovoPedido>
{
    public NovoPedidoRegras(ICadastro cadastro)
    {
        RuleFor(p => p.Cliente)
            .NotEmpty().WithMessage("Diga o nome do cliente.")
            .MustAsync(cadastro.ExisteAsync).WithMessage("Não conhecemos {PropertyValue}. Cadastre primeiro.");

        RuleFor(p => p.Pecas)
            .InclusiveBetween(1, 50)
            .When(p => p.Tipo != "hotel")
            .WithMessage("Só hotéis mandam mais de 50 peças.");

        RuleFor(p => p.Prova)
            .NotNull()
            .When(p => p.Tipo == "noivo")
            .WithMessage("Traje de noivo precisa de prova marcada.");
    }
}

public interface ICadastro
{
    Task<bool> ExisteAsync(string nome, CancellationToken cancelar);
}

public class CadastroDeMentira : ICadastro
{
    public async Task<bool> ExisteAsync(string nome, CancellationToken cancelar)
    {
        await Task.Delay(5, cancelar); // aqui seria uma consulta ao banco
        return nome is "Ana" or "Hotel Sol";
    }
}
```

## Ligar com um filtro

Um filtro genérico serve para qualquer tipo que tenha regras registradas:

```csharp Program.cs
using FluentValidation;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddScoped<ICadastro, CadastroDeMentira>();
builder.Services.AddValidatorsFromAssemblyContaining<NovoPedidoRegras>();

var app = builder.Build();

app.MapPost("/pedidos", (NovoPedido p) => "aceito").AddEndpointFilter<Validar<NovoPedido>>();
app.Run();

class Validar<T>(IValidator<T> regras) : IEndpointFilter where T : class
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext c, EndpointFilterDelegate proximo)
    {
        var alvo = c.Arguments.OfType<T>().First();
        var resultado = await regras.ValidateAsync(alvo, c.HttpContext.RequestAborted);

        return resultado.IsValid
            ? await proximo(c)
            : TypedResults.ValidationProblem(resultado.ToDictionary());
    }
}
```

```bash
mandar() { curl -s localhost:5000/pedidos -H "Content-Type: application/json" -d "$1" | sed -E 's/.*"errors":(\{.*\})\}$/\1/'; echo; }

mandar '{"cliente":"Ana","tipo":"comum","pecas":80}'
mandar '{"cliente":"Hotel Sol","tipo":"hotel","pecas":80}'
mandar '{"cliente":"Zeca","tipo":"noivo","pecas":1}'
```

```text saída
{"Pecas":["Só hotéis mandam mais de 50 peças."]}
aceito
{"Cliente":["Não conhecemos Zeca. Cadastre primeiro."],"Prova":["Traje de noivo precisa de prova marcada."]}
```

Oitenta peças foram recusadas para a Ana e aceitas para o hotel. A mesma quantidade, com condição diferente.

## O que dá para escrever

| Trecho | Faz |
| --- | --- |
| `.NotEmpty()`, `.Length(2, 80)`, `.EmailAddress()` | As conferências de sempre |
| `.Must(p => …)` | Uma condição sua |
| `.MustAsync(…)` | Condição que consulta algo |
| `.When(…)`, `.Unless(…)` | Só em certas situações |
| `RuleForEach(p => p.Itens).SetValidator(new ItemRegras())` | Cada item da lista |
| `.WithErrorCode("PED-01")` | Código para a tela ou o suporte |
| `RuleLevelCascadeMode = CascadeMode.Stop` | Para na primeira falha do campo |

## Atributos ou FluentValidation?

```ramos
Qual eu uso?
Só obrigatório, faixa e tamanho -> Atributos, com AddValidation
Condições entre campos -> FluentValidation
Precisa consultar o banco -> FluentValidation, com MustAsync
Quero testar as regras sozinhas -> FluentValidation
```

Testar é chamar a classe: `new NovoPedidoRegras(cadastro).TestValidateAsync(pedido)`, do espaço `FluentValidation.TestHelper`.

> [!nao] Tutorial antigo
>
> Muitos ensinam `AddFluentValidationAutoValidation`, do pacote `FluentValidation.AspNetCore`. Ele foi descontinuado pelos autores, entre outros motivos porque não roda regras assíncronas. Use o filtro acima, ou chame o validador no serviço.

> [!atencao] Conferir no banco não é garantia
>
> Entre o `MustAsync` dizer "este e-mail está livre" e a gravação, outra pessoa pode ter cadastrado o mesmo. A validação dá uma mensagem bonita. Quem garante é o **índice único** do banco.
