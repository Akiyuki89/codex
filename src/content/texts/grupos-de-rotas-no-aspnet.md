> [!definicao]
>
> Um **grupo de rotas** reúne endpoints que começam igual e seguem as mesmas regras. Você escreve o prefixo, o login exigido e os limites **uma vez**, e todos os de dentro herdam.

> [!analogia] A ala dos funcionários
>
> Em vez de pôr uma fechadura em cada armário, a Rute pôs **uma porta com crachá na entrada da ala**. Armário novo? Já nasce protegido. Se fosse uma fechadura por armário, bastaria esquecer uma para o estoque aparecer na rua.

```animacao
ala-dos-funcionarios-cs
```

## Sem repetir

```csharp Program.cs
var app = WebApplication.Create(args);

var api = app.MapGroup("/api");

var pedidos = api.MapGroup("/pedidos").WithTags("Pedidos");
pedidos.MapGet("/", () => "lista");
pedidos.MapGet("/{id:int}", (int id) => $"pedido {id}");

var gerencia = api.MapGroup("/gerencia").AddEndpointFilter(SoComCracha);
gerencia.MapGet("/caixa", () => "R$ 1.240,00");
gerencia.MapGet("/salarios", () => "planilha");

app.Run();

static async ValueTask<object?> SoComCracha(EndpointFilterInvocationContext c, EndpointFilterDelegate proximo) =>
    c.HttpContext.Request.Headers["X-Cracha"] == "rute"
        ? await proximo(c)
        : Results.Unauthorized();
```

```bash
ver() { curl -s -w " [%{http_code}]\n" "$@"; }
ver localhost:5000/api/pedidos/7
ver localhost:5000/api/gerencia/caixa
ver localhost:5000/api/gerencia/salarios
ver localhost:5000/api/gerencia/caixa -H "X-Cracha: rute"
```

```text saída
pedido 7 [200]
 [401]
 [401]
R$ 1.240,00 [200]
```

Ninguém escreveu proteção em `/salarios`. Ela veio da porta da ala.

O crachá em texto puro serve só para mostrar a herança. Em um sistema de verdade use [autenticação](/conceitos/autenticacao-e-autorizacao-no-aspnet) e, no grupo, `RequireAuthorization()`.

## O que um grupo pode carregar

| Chamada no grupo | Efeito em todos |
| --- | --- |
| `.RequireAuthorization("Gerente")` | Exige a permissão |
| `.RequireRateLimiting("padrao")` | Limita pedidos |
| `.RequireCors("site")` | Aplica a regra de CORS |
| `.AddEndpointFilter<T>()` | Roda um filtro |
| `.CacheOutput()` | Guarda respostas |
| `.WithTags("Pedidos")` | Agrupa na documentação |
| `.ProducesProblem(500)` | Documenta uma resposta comum |

Um endpoint pode abrir exceção: dentro de um grupo protegido, `.AllowAnonymous()` libera só aquele.

## Parâmetro no prefixo

O prefixo também aceita buracos, e a função recebe o valor:

```csharp trecho
var doCliente = app.MapGroup("/clientes/{clienteId:int}/pedidos");

doCliente.MapGet("/", (int clienteId) => …);
doCliente.MapGet("/{id:int}", (int clienteId, int id) => …);
```

> [!nao] Barra no lugar errado
>
> `MapGroup("/pedidos")` com `MapGet("lista")`, sem a barra, funciona e fica `/pedidos/lista`. Misturar os dois jeitos confunde quem procura o endereço no código. Escolha um: prefixo começa com barra e não termina com ela.

> [!atencao] Negar por padrão
>
> Mais seguro ainda é proteger **tudo** e liberar o que é público. Uma política de reserva (`FallbackPolicy`) faz isso, e está em [papéis, claims e policies](/conceitos/papeis-claims-e-policies-no-dotnet).
