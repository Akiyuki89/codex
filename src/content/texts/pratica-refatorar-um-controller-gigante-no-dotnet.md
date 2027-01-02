> [!definicao]
>
> **Refatorar** é melhorar o desenho **sem mudar o que o programa faz**. Nesta prática, pegamos um controller que faz tudo sozinho e o arrumamos em quatro passos. Os mesmos testes passam do começo ao fim.

> [!analogia] A gaveta da cozinha
>
> Ninguém arruma a gaveta virando tudo no chão na hora do almoço. Tira-se uma **foto** de onde está cada coisa. Separa-se só os talheres, fecha, e a cozinha continua servindo. Amanhã, os panos. Em nenhum momento a cozinheira ficou **sem gaveta**.

```animacao
gaveta-da-cozinha-cs
```

## O ponto de partida

```csharp Api/PedidosController.cs
using Microsoft.AspNetCore.Mvc;

[ApiController, Route("pedidos")]
public class PedidosController : ControllerBase
{
    public static readonly Dictionary<int, (string Cliente, decimal Quilos, string Situacao, decimal Total)> Banco = new()
    {
        [1] = ("Ana", 4m, "lavando", 0m), [2] = ("Hotel Sol", 80m, "lavando", 0m), [3] = ("Davi", 1m, "fechado", 15m),
    };

    [HttpPost("{id:int}/fechar")]
    public IActionResult Fechar(int id, [FromQuery] string? cupom)
    {
        if (!Banco.ContainsKey(id)) return NotFound();
        var p = Banco[id];
        if (p.Situacao == "fechado") return Conflict("já fechado");
        var t = p.Quilos * 7m;
        if (p.Quilos > 10) t = t * 0.9m;
        if (t < 15) t = 15;
        if (cupom != null)
        {
            if (cupom == "PRIMEIRA") t = t - t * 0.2m;
            else if (cupom == "DEZ") t = t - 10;
            else return BadRequest("cupom inválido");
        }
        if (t < 0) t = 0;
        Banco[id] = (p.Cliente, p.Quilos, "fechado", t);
        Console.WriteLine($"SMS para {p.Cliente}: R$ {t}");
        return Ok(new { id, total = t });
    }
}
```

São quatro assuntos em um método: HTTP, preço, gravação e aviso. Em um sistema de verdade, seriam quatrocentas linhas.

## Passo 1: a foto

Nada de mexer ainda. Escrevemos testes que **registram o que ele faz hoje**, certo ou errado:

```csharp Testes/FotoTestes.cs
using Microsoft.AspNetCore.Mvc.Testing;

public class FotoTestes : IDisposable
{
    readonly WebApplicationFactory<Program> api = new();   // uma API nova para cada teste

    [Theory]
    [InlineData("1/fechar", "200 {\"id\":1,\"total\":28}")]
    [InlineData("1/fechar?cupom=PRIMEIRA", "200 {\"id\":1,\"total\":22.4}")]
    [InlineData("2/fechar", "200 {\"id\":2,\"total\":504.0}")]
    [InlineData("2/fechar?cupom=DEZ", "200 {\"id\":2,\"total\":494.0}")]
    [InlineData("1/fechar?cupom=NADA", "400 cupom inválido")]
    [InlineData("3/fechar", "409 já fechado")]
    [InlineData("9/fechar", "404")]
    public async Task Continua_igual(string caminho, string esperado)
    {
        Reiniciar();
        var r = await api.CreateClient().PostAsync($"/pedidos/{caminho}", null);
        var corpo = r.IsSuccessStatusCode || (int)r.StatusCode is 400 or 409 ? " " + await r.Content.ReadAsStringAsync() : "";
        Assert.Equal(esperado, $"{(int)r.StatusCode}{corpo}");
    }

    static void Reiniciar() => Api.Dados.Reiniciar();
    public void Dispose() => api.Dispose();
}
```

O `Api.Dados.Reiniciar()` é um gancho provisório, que devolve os três pedidos ao estado inicial.

```text a foto
Test run summary: Passed!
  total: 7
  failed: 0
  succeeded: 7
```

Agora existe uma rede.

## Passo 2: a regra sai primeiro

A conta não precisa de HTTP nem de banco. É a parte mais valiosa e a mais barata de mover:

```csharp Api/Preco.cs
namespace Api;

public static class Preco
{
    public static decimal? Calcular(decimal quilos, string? cupom)   // nulo: cupom desconhecido
    {
        var total = Math.Max(quilos * 7m * (quilos > 10 ? 0.9m : 1m), 15m);
        decimal? comCupom = cupom switch
        {
            null => total,
            "PRIMEIRA" => total * 0.8m,
            "DEZ" => total - 10m,
            _ => null,
        };
        return comCupom is { } valor ? Math.Max(valor, 0m) : null;
    }
}
```

## Passo 3: gravar e avisar ganham um dono

```csharp Api/FecharPedido.cs
namespace Api;

public record Pedido(int Id, string Cliente, decimal Quilos, string Situacao, decimal Total);

public interface IPedidos { Pedido? Achar(int id); void Gravar(Pedido p); }
public interface IAvisos { void Fechou(Pedido p); }

public abstract record Fechamento
{
    public record Feito(decimal Total) : Fechamento;
    public record NaoExiste : Fechamento;
    public record Recusado(int Codigo, string Motivo) : Fechamento;
}

public class FecharPedido(IPedidos pedidos, IAvisos avisos)
{
    public Fechamento Executar(int id, string? cupom)
    {
        if (pedidos.Achar(id) is not { } pedido) return new Fechamento.NaoExiste();
        if (pedido.Situacao == "fechado") return new Fechamento.Recusado(409, "já fechado");
        if (Preco.Calcular(pedido.Quilos, cupom) is not { } total) return new Fechamento.Recusado(400, "cupom inválido");

        var fechado = pedido with { Situacao = "fechado", Total = total };
        pedidos.Gravar(fechado);
        avisos.Fechou(fechado);
        return new Fechamento.Feito(total);
    }
}
```

Os dois adaptadores, `PedidosNaMemoria` e `AvisosNoConsole`, recebem o dicionário e o `Console.WriteLine` que já existiam, sem nada de novo.

## Passo 4: o controller volta a ser uma porta

```csharp Api/PedidosController.cs
using Api;
using Microsoft.AspNetCore.Mvc;

[ApiController, Route("pedidos")]
public class PedidosController(FecharPedido caso) : ControllerBase
{
    [HttpPost("{id:int}/fechar")]
    public IActionResult Fechar(int id, [FromQuery] string? cupom) => caso.Executar(id, cupom) switch
    {
        Fechamento.Feito f => Ok(new { id, total = f.Total }),
        Fechamento.NaoExiste => NotFound(),
        Fechamento.Recusado r => StatusCode(r.Codigo, r.Motivo),
        _ => throw new InvalidOperationException(),
    };
}
```

```bash
sed -i 's/^builder.Logging/builder.Services.AddSingleton<Api.IPedidos, Api.PedidosNaMemoria>();\nbuilder.Services.AddSingleton<Api.IAvisos, Api.AvisosNoConsole>();\nbuilder.Services.AddScoped<Api.FecharPedido>();\nbuilder.Logging/' Api/Program.cs
rm Api/Dados.cs && sed -i '/Reiniciar/d' Testes/FotoTestes.cs
dotnet test
```

O gancho provisório foi embora: sem o `static`, cada API nasce com os próprios dados. E os **mesmos sete casos**:

```text depois da mudança
Test run summary: Passed!
  total: 7
  failed: 0
  succeeded: 7
```

## O que mudou

| | Antes | Depois |
| --- | --- | --- |
| Testar a conta | Subir a API | `Preco.Calcular(80m, "DEZ")` |
| Cupom novo | Mexer no controller | Uma linha em `Preco` |
| Fechar por uma fila | Copiar o método | Chamar `FecharPedido` |
| Trocar o SMS | Mexer no controller | Outro `IAvisos` |

## No sistema de verdade

- Um passo por *pull request*. Cada um vai para a produção sozinho.
- Achou um defeito no caminho? **Anote e siga.** Corrija em outro *pull request*, com a foto atualizada de propósito.
- Não arrume o que ninguém vai mexer. Comece pelo arquivo que **mais muda**: `git log --format= --name-only | sort | uniq -c | sort -rn | head`.

> [!nao] Reescrever do zero
>
> É tentador. O método feio de quatrocentas linhas tem quarenta correções que ninguém documentou. A reescrita perde trinta delas, e descobre uma por uma, com clientes.

> [!atencao] Pare no meio
>
> Depois do passo 2, o código já está muito melhor. Não há obrigação de ir até o 4 em todo controller. Arrumar tem de caber no dia.
