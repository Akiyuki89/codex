> [!definicao]
>
> **Log** é uma anotação que o programa faz sobre o que está acontecendo. Em um servidor não há tela para olhar, então o log é **a sua única testemunha**. No ASP.NET, quem anota é o `ILogger`.

> [!analogia] O caderno da noite
>
> A lavanderia funciona de madrugada com um ajudante. De manhã, a Rute abre o caderno. Se ele anotou "deu problema", não serve. Se anotou "**02h14, máquina 3, pedido 88, parou no enxágue**", ela resolve em cinco minutos. E não precisa anotar que respirou.

```animacao
caderno-da-noite-cs
```

## Anotar

```csharp Program.cs
var app = WebApplication.Create(args);

app.MapPost("/lavar/{pedido:int}", (int pedido, int pecas, ILogger<Program> log) =>
{
    log.LogDebug("Conferindo etiquetas do pedido {Pedido}", pedido);
    log.LogInformation("Lavagem do pedido {Pedido} começou com {Pecas} peças", pedido, pecas);

    if (pecas > 30)
        log.LogWarning("Pedido {Pedido} passou do limite: {Pecas} peças", pedido, pecas);

    try
    {
        if (pedido == 88) throw new InvalidOperationException("parou no enxágue");
    }
    catch (InvalidOperationException erro)
    {
        log.LogError(erro, "Lavagem do pedido {Pedido} falhou", pedido);
        return Results.Problem("Não foi possível lavar agora.");
    }

    return Results.Ok();
});

app.Run();
```

```bash
curl -s -X POST "localhost:5000/lavar/7?pecas=40"
curl -s -X POST "localhost:5000/lavar/88?pecas=5"
```

```text saída
info: Program[0]
      Lavagem do pedido 7 começou com 40 peças
warn: Program[0]
      Pedido 7 passou do limite: 40 peças
info: Program[0]
      Lavagem do pedido 88 começou com 5 peças
fail: Program[0]
      Lavagem do pedido 88 falhou
      System.InvalidOperationException: parou no enxágue
         at Program.<>c.<<Main>$>b__0_0(Int32 pedido, Int32 pecas, ILogger`1 log) in Program.cs:line 13
```

A linha do `LogDebug` não apareceu: o nível dela está abaixo do mínimo. `Program` é a **categoria**, que diz de onde veio a anotação.

## Os seis níveis

| Nível | Quando | Exemplo |
| --- | --- | --- |
| `Trace` | Passo a passo, só para investigar | Cada linha de um cálculo |
| `Debug` | Detalhe útil a quem programa | Valor intermediário |
| `Information` | O que o negócio fez | Pedido criado |
| `Warning` | Estranho, e seguiu em frente | Tentou de novo e deu certo |
| `Error` | Um pedido falhou | Não gravou |
| `Critical` | O serviço está em risco | Banco fora do ar |

Quem escolhe o mínimo é a configuração, e dá para mudar por categoria:

```json appsettings.json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning",
      "Lavanderia.Pagamentos": "Debug"
    }
  }
}
```

## Campos com nome, e não texto colado

Estas duas linhas imprimem a mesma frase:

```csharp trecho
log.LogInformation("Pedido {Pedido} criado", id);   // certo
log.LogInformation($"Pedido {id} criado");          // evite
```

Na primeira, `Pedido` viaja como um **campo**. A ferramenta de logs consegue procurar `Pedido = 88` e somar quantos houve. Na segunda, tudo vira uma frase morta, e o texto é montado mesmo quando o nível está desligado. Isso se chama **log estruturado**, e o próximo passo está em [Serilog](/conceitos/logs-estruturados-com-serilog-no-aspnet).

Os campos são preenchidos pela **ordem**, e não pelo nome: o primeiro buraco recebe o primeiro valor.

## Um contexto para várias linhas

```csharp trecho
using (log.BeginScope("Pedido {Pedido}", pedido))
{
    // toda anotação daqui leva o número do pedido junto
}
```

> [!nao] Dados pessoais no diário
>
> Log é lido por muita gente e guardado por meses. Nunca anote senha, token, cartão, CPF ou o corpo inteiro do pedido. Anote o **identificador** e deixe o dado no banco.

> [!atencao] Uma exceção, uma anotação
>
> Anotar o mesmo erro em cada camada enche o diário de repetições e confunde quem conta. Deixe a exceção subir e anote **uma vez**, no [tratamento global](/conceitos/tratamento-global-de-excecoes-com-iexceptionhandler-no-aspnet).
