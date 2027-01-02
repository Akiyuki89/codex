> [!definicao]
>
> **Limite de requisições** (*rate limiting*) é dizer "no máximo tantas chamadas em tanto tempo". Ele segura quem tenta adivinhar senhas, o parceiro com um laço errado e o robô que copia o site. O ASP.NET traz isso pronto.

> [!analogia] A roleta do metrô
>
> A roleta deixa passar **uma pessoa por vez**. Quem vem com calma nem percebe. Quando cem empurram juntas, ela mantém o ritmo, e a plataforma não transborda. Uma roleta por **catraca**: o aperto em uma não trava a da entrada preferencial.

```animacao
roleta-do-metro-cs
```

## Cinco por dez segundos, por pessoa

```csharp Program.cs
using System.Globalization;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.OnRejected = (c, _) =>
    {
        if (c.Lease.TryGetMetadata(MetadataName.RetryAfter, out var espera))
            c.HttpContext.Response.Headers.RetryAfter = ((int)Math.Ceiling(espera.TotalSeconds)).ToString(CultureInfo.InvariantCulture);
        return ValueTask.CompletedTask;
    };

    o.AddPolicy("por-pessoa", http => RateLimitPartition.GetFixedWindowLimiter(
        http.User.Identity?.Name ?? http.Request.Headers["X-Parceiro"].FirstOrDefault() ?? http.Connection.RemoteIpAddress?.ToString() ?? "?",
        _ => new() { PermitLimit = 5, Window = TimeSpan.FromSeconds(10) }));
});

var app = builder.Build();
app.UseRateLimiter();
app.MapGet("/precos", () => "tabela").RequireRateLimiting("por-pessoa");
app.Run();
```

```bash
chamar() { curl -s -o /dev/null -w "%{http_code} " localhost:5000/precos -H "X-Parceiro: $1"; }

echo "SabaoSA: $(for i in 1 2 3 4 5 6 7; do chamar SabaoSA; done)"
echo "FreteJa: $(chamar FreteJa)"
curl -s -i localhost:5000/precos -H "X-Parceiro: SabaoSA" | tr -d '\r' | grep -i retry-after
```

```text saída
SabaoSA: 200 200 200 200 200 429 429 
FreteJa: 200 
Retry-After: 10
```

O excesso de um parceiro não atrapalhou o outro: cada um tem a sua **partição**. O `Retry-After` diz quantos segundos esperar, e um cliente bem-feito obedece.

## Os quatro jeitos de contar

| Limitador | Conta assim | Bom para |
| --- | --- | --- |
| Janela fixa | 5 a cada 10 segundos, e zera | Começar |
| Janela deslizante | O mesmo, sem o salto na virada | Evitar 5 no fim e 5 no começo |
| Balde de fichas | Fichas pingam, e dá para juntar algumas | Aceitar rajadas curtas |
| Concorrência | Quantas **ao mesmo tempo** | Operação pesada, como gerar PDF |

O balde de fichas costuma ser o mais justo para gente: quem ficou parado pode abrir cinco telas de uma vez.

## Limites diferentes para endereços diferentes

```csharp trecho
app.MapPost("/entrar", Entrar).RequireRateLimiting("login");         // bem apertado
app.MapGet("/relatorio", Gerar).RequireRateLimiting("dois-por-vez"); // concorrência
app.MapGet("/saude", () => "ok").DisableRateLimiting();
```

Há também o `GlobalLimiter`, que vale para tudo, além da política do endereço.

## Na memória de cada um

Com três cópias da API, o limite de 5 vira, na prática, até 15. Para abuso grosseiro, não importa. Para cota de contrato, conte em um lugar só: há bibliotecas que guardam o contador no Redis.

E um ataque de volume de verdade, com milhares de máquinas, precisa ser parado **antes** de chegar: na CDN, no balanceador ou no provedor. Quando a sua API responde 429, ela já gastou rede e processador.

> [!nao] Limitar por IP
>
> Uma empresa inteira, ou uma cidade na rede de celular, pode sair pelo **mesmo** IP. Um limite apertado por IP derruba inocentes. E, atrás de um proxy, o IP que você vê é o **do proxy**, a não ser que configure `UseForwardedHeaders`. Nesse caso, todos dividem um limite só.

> [!atencao] Avise antes
>
> Comece medindo sem bloquear. Veja quanto os clientes normais usam, ponha o limite umas três vezes acima e publique o número na documentação.
