> [!definicao]
>
> Por mais cuidado que se tenha, algo vai estourar. O **tratamento global** é um ponto único que pega **toda exceção que ninguém pegou**, anota no log e devolve uma resposta educada no formato [Problem Details](/conceitos/problem-details-no-aspnet).

> [!analogia] A rede do trapézio
>
> O trapezista treina para não cair. Mesmo assim, há uma **rede** embaixo do picadeiro inteiro. Ninguém estende uma rede para cada salto. E, quando alguém cai, o público ouve "já voltamos"; quem examina o tornozelo é o médico, lá atrás.

```animacao
rede-do-trapezio-cs
```

## A rede

```csharp Tratadores.cs
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

/// <summary>Erros do negócio: a pessoa pode resolver, então contamos o motivo.</summary>
public class RegraQuebrada(string codigo, string motivo) : Exception(motivo)
{
    public string Codigo { get; } = codigo;
}

public class TratarRegras(IProblemDetailsService problemas) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext http, Exception erro, CancellationToken cancelar)
    {
        if (erro is not RegraQuebrada regra) return false; // não é comigo: próximo

        http.Response.StatusCode = StatusCodes.Status409Conflict;
        return await problemas.TryWriteAsync(new()
        {
            HttpContext = http,
            ProblemDetails = new ProblemDetails
            {
                Title = "Não foi possível concluir",
                Detail = regra.Message,
                Extensions = { ["codigo"] = regra.Codigo },
            },
        });
    }
}
```

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<TratarRegras>();

var app = builder.Build();
app.UseExceptionHandler();   // a primeira linha do corredor

app.MapGet("/entregar", string () => throw new RegraQuebrada("PED-11", "O pedido ainda está molhado."));
app.MapGet("/quebrar", string () => throw new InvalidOperationException("Senha do banco: segredo"));

app.Run();
```

```bash
for r in entregar quebrar; do curl -s -w " [%{http_code}]\n" localhost:5000/$r | sed -E 's/,"traceId":"[^"]*"//'; done
```

```text saída
{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.10","title":"Não foi possível concluir","status":409,"detail":"O pedido ainda está molhado.","codigo":"PED-11"} [409]
{"type":"https://tools.ietf.org/html/rfc9110#section-15.6.1","title":"An error occurred while processing your request.","status":500} [500]
```

No primeiro caso, a pessoa recebe o motivo. No segundo, a mensagem da exceção trazia um segredo, e **não saiu**: nenhum tratador disse "é comigo", e o ASP.NET respondeu um 500 neutro. O texto completo ficou no log.

## O caminho de uma exceção

**Do estouro à resposta**

```fluxo
Algo lança uma exceção | Em qualquer ponto depois do UseExceptionHandler
Primeiro tratador | Devolveu true? Acabou
Segundo tratador | Na ordem em que foram registrados
Ninguém tratou | 500 com Problem Details, sem detalhes
Log | O ASP.NET anota com a pilha completa
```

## Qual status para qual exceção

| Exceção | Resposta |
| --- | --- |
| Regra de negócio sua | 409 ou 422, com o motivo |
| Não encontrado | 404 |
| `BadHttpRequestException` (corpo torto) | 400 |
| `OperationCanceledException`, porque a pessoa foi embora | Nada: não há quem leia |
| Falha em outro serviço | 502 ou 503 |
| Qualquer outra | 500, sem detalhes |

## Você ainda precisa de try e catch?

Pouco. Use `try` perto do problema **quando há o que fazer**: tentar de novo, usar um valor guardado, desfazer algo. Pegar só para anotar e devolver 500 é o trabalho da rede. Um `catch` vazio é pior do que nenhum, porque esconde o defeito.

> [!nao] Não funciona em desenvolvimento?
>
> No ambiente `Development`, o ASP.NET mostra a página com o erro completo. Ela só entra em ação para o que escapar do seu `UseExceptionHandler`. Se você vir detalhes demais em uma resposta, confira se a linha está lá e se vem **antes** das outras etapas.

> [!atencao] Repetição no log
>
> O .NET 10 deixou de anotar como erro a exceção que um tratador resolveu. Se você quer registrar também esses casos, anote dentro do próprio tratador, com o nível certo: regra quebrada é `Information`, e não `Error`.
