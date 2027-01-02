> [!definicao]
>
> Os middlewares rodam **na ordem em que aparecem** no `Program.cs`. Trocar duas linhas não dá erro de compilação, mas pode desligar uma proteção ou deixar tudo lento.

> [!analogia] A ordem das mesas
>
> Imagine que a mesa de **conferir quem é** vem depois da mesa de **entregar a roupa**. Ninguém reclamou, o corredor continua funcionando, e qualquer um leva o terno do vizinho. Nada parece quebrado. É por isso que esse erro é tão perigoso: **ele não faz barulho**.

```animacao
mesas-fora-de-ordem-cs
```

## A ordem recomendada

**Do começo ao fim do corredor**

```fluxo
Tratamento de erros | UseExceptionHandler: o primeiro vê os erros de todos
HTTPS | UseHsts e UseHttpsRedirection
Arquivos públicos | UseStaticFiles: responde cedo e sai
Rotas | UseRouting: descobre quem vai atender
CORS | UseCors: outro site pode chamar?
Quem é | UseAuthentication
Pode? | UseAuthorization
Limites | UseRateLimiter
Cache de resposta | UseOutputCache
O seu código | Os endpoints
```

O `UseRouting` você quase nunca escreve. O ASP.NET põe no começo sozinho, a menos que você peça outro lugar.

## Ver o erro acontecer

Duas etapas: uma descobre quem é, outra barra quem não tem nome. Na primeira versão, na ordem trocada:

```csharp Program.cs
var app = WebApplication.Create(args);
var certa = app.Configuration["Ordem"] == "certa";

if (certa) app.Use(QuemE);
app.Use(SoComNome);
if (!certa) app.Use(QuemE);

app.MapGet("/cofre", (HttpContext http) => $"Entre, {http.Items["nome"]}.");
app.Run();

static async Task QuemE(HttpContext http, RequestDelegate next)
{
    http.Items["nome"] = http.Request.Headers["X-Nome"].FirstOrDefault();
    await next(http);
}

static async Task SoComNome(HttpContext http, RequestDelegate next)
{
    if (http.Items["nome"] is null) { http.Response.StatusCode = 401; return; }
    await next(http);
}
```

```bash
curl -s -w " [%{http_code}]\n" localhost:5000/cofre -H "X-Nome: Rute"
```

Com as mesas trocadas, nem a Rute entra:

```text ordem trocada
 [401]
```

Com a ordem certa:

```text ordem certa
Entre, Rute. [200]
```

Aqui o erro barrou demais, e isso se percebe. No caso contrário, uma etapa de proteção depois do conteúdo **não barra nada**, e ninguém nota.

## Erros de ordem mais comuns

| Ordem errada | O que acontece |
| --- | --- |
| `UseAuthorization` antes de `UseAuthentication` | Ninguém é reconhecido: tudo dá 401 |
| `UseStaticFiles` antes do login, com arquivos privados | Os arquivos ficam públicos |
| `UseCors` depois de uma etapa que já responde | O navegador reclama de CORS, e a culpa parece ser de outra coisa |
| `UseExceptionHandler` no meio | Erros das primeiras etapas escapam crus |
| `UseOutputCache` antes da autorização | Alguém pode receber a resposta guardada de outra pessoa |

> [!nao] "Funciona sem UseAuthentication"
>
> Em projetos novos, chamar `AddAuthentication` e `AddAuthorization` já põe as duas etapas no lugar certo. Se você escrever só **uma** delas à mão, passa a ser responsável pela ordem das duas.

> [!atencao] Teste a porta fechada
>
> Para cada endereço protegido, escreva um teste que chama **sem login** e espera 401. É o único jeito de descobrir que uma linha mudou de lugar. Veja [testar autenticação](/conceitos/testar-autenticacao-no-aspnet).
