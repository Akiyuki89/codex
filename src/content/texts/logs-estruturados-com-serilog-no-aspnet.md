> [!definicao]
>
> **Serilog** é uma biblioteca que recebe os registros do seu programa e os manda para algum lugar: a tela, um arquivo, um serviço de busca. O ponto forte é guardar cada registro como uma **ficha com campos**, em JSON, em vez de uma frase solta.

> [!analogia] O caderno e a ficha
>
> No caderno, está escrito "a Ana trouxe umas camisas na terça". Quantas camisas em janeiro? Alguém vai ler o caderno **inteiro**. Na ficha, há quadradinhos: cliente, peça, quantidade, dia. A mesma pergunta se responde **somando uma coluna**. Dá o mesmo trabalho para preencher, e só uma delas serve no aperto.

```animacao
caderno-e-ficha-cs
```

## Ligar

```csharp Program.cs
using Serilog;
using Serilog.Context;
using Serilog.Events;
using Serilog.Formatting.Compact;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSerilog(log => log
    .MinimumLevel.Information()
    .MinimumLevel.Override("Microsoft.AspNetCore", LogEventLevel.Warning)   // menos conversa da casa
    .Enrich.FromLogContext()
    .Enrich.WithProperty("servico", "pedidos")
    .WriteTo.Console(new RenderedCompactJsonFormatter()));

var app = builder.Build();
app.UseSerilogRequestLogging();                                             // uma linha por pedido

app.MapPost("/pedidos/{id:int}/coleta", (int id, string cliente, ILogger<Program> log) =>
{
    using (LogContext.PushProperty("pedido", id))                           // vale para tudo aqui dentro
    {
        log.LogInformation("Coleta marcada para {Cliente}", cliente);
        if (id == 8) log.LogWarning("Sem vaga, entrou na espera {@Vaga}", new { Dia = "terça", Posicao = 3 });
    }
    return Results.NoContent();
});
app.Run();
```

```bash
curl -s -X POST "localhost:5000/pedidos/7/coleta?cliente=Ana"
curl -s -X POST "localhost:5000/pedidos/8/coleta?cliente=Davi"
```

```json log
{"@t":"2027-01-01T22:42:06.5382380Z","@m":"Coleta marcada para \"Ana\"","Cliente":"Ana","RequestPath":"/pedidos/7/coleta","pedido":7,"servico":"pedidos"}
{"@t":"2027-01-01T22:42:06.5407045Z","@m":"HTTP \"POST\" \"/pedidos/7/coleta\" responded 204 in 5.0989 ms","RequestMethod":"POST","RequestPath":"/pedidos/7/coleta","StatusCode":204,"Elapsed":5.098943,"servico":"pedidos"}
{"@t":"2027-01-01T22:42:06.5473355Z","@m":"Coleta marcada para \"Davi\"","Cliente":"Davi","RequestPath":"/pedidos/8/coleta","pedido":8,"servico":"pedidos"}
{"@t":"2027-01-01T22:42:06.5493769Z","@m":"Sem vaga, entrou na espera { Dia: \"terça\", Posicao: 3 }","@l":"Warning","Vaga":{"Dia":"terça","Posicao":3},"RequestPath":"/pedidos/8/coleta","pedido":8,"servico":"pedidos"}
{"@t":"2027-01-01T22:42:06.5499973Z","@m":"HTTP \"POST\" \"/pedidos/8/coleta\" responded 204 in 2.7507 ms","RequestMethod":"POST","RequestPath":"/pedidos/8/coleta","StatusCode":204,"Elapsed":2.750667,"servico":"pedidos"}
```

Tiramos da impressão alguns campos técnicos, para caber na tela. Veja que `pedido` aparece nas linhas de dentro, **sem** ninguém ter escrito o número na mensagem.

## Chaves, e não cifrão

```csharp trecho
log.LogInformation("Coleta marcada para {Cliente}", cliente);   // ✔ vira o campo Cliente
log.LogInformation($"Coleta marcada para {cliente}");           // ✘ vira uma frase só
```

As duas mostram o mesmo texto na tela. Só a primeira deixa você buscar `Cliente = "Ana"`, e agrupar todas as coletas pelo **modelo** da mensagem.

O `{@Vaga}`, com arroba, guarda o objeto **aberto em campos**. Sem ela, guarda só o `ToString()`.

## Para onde mandar

O destino se chama **sink**, e cada um é um pacote:

| Onde roda | Destino |
| --- | --- |
| Container ou nuvem | **Console**, em JSON. A plataforma recolhe |
| Servidor comum | Arquivo com rodízio, e um coletor |
| Na sua máquina | Console colorido, ou o **Seq** |
| Já usa OpenTelemetry | O sink OpenTelemetry |

Não grave log direto no banco de dados da loja. No dia do problema, o log multiplica, e derruba o que ainda estava de pé.

## Os níveis na configuração

Com o pacote `Serilog.Settings.Configuration`, que já vem junto, o nível muda sem compilar:

```json trecho de appsettings.json
"Serilog": { "MinimumLevel": { "Default": "Information",
  "Override": { "Microsoft.AspNetCore": "Warning", "Lavanderia.Pagamentos": "Debug" } } }
```

## O que não pode aparecer

Senha, token, cartão, CPF e corpo inteiro de pedido. O log é lido por muita gente, copiado para outros sistemas e guardado por meses. O perigo maior é o `{@Usuario}`, que abre o objeto **inteiro**. Registre o **id**.

## Preciso mesmo dele?

O [ILogger](/conceitos/logs-com-ilogger-no-aspnet) sozinho já escreve JSON, com `AddJsonConsole`. Para quem só joga no console e usa OpenTelemetry, pode bastar. O Serilog ganha pelos destinos, pela linha única por pedido e pelos enriquecedores. Como o código só conhece `ILogger`, trocar depois custa pouco.

> [!nao] Nível errado custa dinheiro
>
> `Information` para fatos do negócio, `Warning` para o estranho que se resolveu, `Error` para o que alguém precisa olhar. Se ninguém vai olhar, não é `Error`.

> [!atencao] O último suspiro
>
> Erros na partida acontecem **antes** de o log estar pronto. Envolva o `Program.cs` em um `try`, registre com `Log.Fatal`, e chame `Log.CloseAndFlush()` no `finally`. Sem isso, a mensagem que explicava a queda morre junto.
