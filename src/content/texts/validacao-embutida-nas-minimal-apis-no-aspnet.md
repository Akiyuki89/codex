> [!definicao]
>
> Até o .NET 9, as minimal APIs não validavam nada sozinhas. Desde o **.NET 10**, a linha `builder.Services.AddValidation()` faz o ASP.NET cobrar os [atributos](/conceitos/validacao-com-atributos-no-aspnet) em **todos** os endpoints.

> [!analogia] O detector na entrada
>
> Antes, cada sala tinha de revistar quem entrava, e uma ou outra esquecia. Agora há um **detector na porta do prédio**. Ninguém chega às salas com algo proibido, e quem trabalha lá dentro pode confiar.

```animacao
detector-na-entrada-cs
```

## Uma linha, três lugares conferidos

```csharp Program.cs
using System.ComponentModel.DataAnnotations;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();

var app = builder.Build();

app.MapGet("/pedidos", ([Range(1, 1000)] int pagina, [StringLength(20)] string? busca) =>
    $"página {pagina}");

app.MapPost("/pedidos", (NovoPedido pedido) => "ok");

app.MapPost("/rascunhos", (NovoPedido pedido) => "rascunho guardado").DisableValidation();

app.Run();

public record NovoPedido(
    [Required] string Cliente,
    [Length(1, 50)] List<Peca> Pecas);

public record Peca(
    [Required] string Tipo,
    [Range(0.1, 20)] decimal Quilos);
```

```bash
json="Content-Type: application/json"
ver() { curl -s -w "\n[%{http_code}]\n" "$@" | sed -E 's/.*"errors":(\{.*\})\}$/\1/'; }

ver "localhost:5000/pedidos?pagina=0"
ver localhost:5000/pedidos -H "$json" -d '{"cliente":"Ana","pecas":[{"tipo":"camisa","quilos":0.3},{"tipo":"tapete","quilos":45}]}'
ver localhost:5000/rascunhos -H "$json" -d '{"cliente":"","pecas":[]}'
```

```text saída
{"pagina":["The field pagina must be between 1 and 1000."]}
[400]
{"Pecas[1].Quilos":["The field Quilos must be between 0,1 and 20."]}
[400]
rascunho guardado
[200]
```

Veja o nome do erro do meio: `Pecas[1].Quilos`. Ele aponta a **segunda** peça da lista. A tela sabe exatamente qual linha pintar de vermelho.

O rascunho passou vazio, porque a validação foi desligada só ali.

## Como funciona por baixo

Um [gerador de código](/conceitos/geradores-de-codigo-fonte-no-dotnet) olha, no build, os tipos usados nos endpoints e escreve as conferências. Nada é descoberto por reflexão enquanto o programa roda. Por isso funciona com [Native AOT](/conceitos/native-aot-em-uma-api-no-dotnet).

Se um tipo não aparece direto em um endpoint e fica de fora, marque-o com `[ValidatableType]`.

## O que ela não faz

| Precisa de… | Use |
| --- | --- |
| Consultar o banco, como "este e-mail já existe?" | O serviço, ou [FluentValidation](/conceitos/fluentvalidation-no-aspnet) |
| Regras diferentes conforme a situação | FluentValidation, ou DTOs separados |
| Conferir o que já está gravado | A regra de negócio, no domínio |

> [!nao] Esqueci a linha
>
> Sem `AddValidation()`, os atributos ficam no código **sem efeito nenhum**, e nada avisa. É o pior tipo de falha: parece protegido. Escreva um teste que manda um pedido errado e espera 400.

> [!atencao] Mudar o formato da resposta
>
> Os erros saem no formato [Problem Details](/conceitos/problem-details-no-aspnet). Para acrescentar um código interno ou traduzir o título, ajuste o `AddProblemDetails` em vez de mexer em cada endpoint.
