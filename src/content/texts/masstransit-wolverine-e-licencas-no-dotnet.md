> [!definicao]
>
> Usar o RabbitMQ direto pede muito código repetido: criar filas, tentar de novo, separar as ruins. Uma **biblioteca de mensageria** faz isso. Você escreve "quando chegar **isto**, faça **aquilo**". Algumas são pagas, e vale saber antes.

> [!analogia] A mudança e a transportadora
>
> Dá para fazer a mudança com o carro: muitas viagens, tudo por sua conta. Ou contratar uma **transportadora**, que traz caixas, caminhão, seguro e gente. Para três caixas, o carro serve. Para uma casa, contrate. E **leia o contrato**: algumas mudaram de preço enquanto os clientes dormiam.

```animacao
mudanca-e-transportadora-cs
```

## Como fica com o Wolverine

```csharp aviso.cs
#:package WolverineFx@7.*
#:package WolverineFx.RuntimeCompilation@7.*
#:property PublishAot=false
using JasperFx.CodeGeneration;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Wolverine;
using Wolverine.ErrorHandling;

var builder = Host.CreateApplicationBuilder(args);
builder.Logging.ClearProviders();
builder.UseWolverine(o =>
{
    o.CodeGeneration.TypeLoadMode = TypeLoadMode.Dynamic;   // monta os handlers ao rodar
    o.Policies.OnException<OperadoraFora>().RetryWithCooldown(TimeSpan.FromMilliseconds(50), TimeSpan.FromMilliseconds(100));
});

using var host = builder.Build();
await host.StartAsync();

await host.MessageBus().InvokeAsync(new PedidoFechado(7, "Ana"));
await host.StopAsync();

public record PedidoFechado(int Id, string Cliente);
public record SmsEnviado(int Id);
public class OperadoraFora() : Exception("sem sinal");

public static class PedidoFechadoHandler      // achado pelo nome: nada a registrar
{
    static int tentativas;
    public static SmsEnviado Handle(PedidoFechado m)
    {
        Console.WriteLine($"tentativa {++tentativas}");
        if (tentativas < 3) throw new OperadoraFora();
        Console.WriteLine($"SMS para {m.Cliente}");
        return new SmsEnviado(m.Id);          // o que o método devolve vira outra mensagem
    }
}

public static class SmsEnviadoHandler
{
    public static void Handle(SmsEnviado m) => Console.WriteLine($"registrado: pedido {m.Id} avisado");
}
```

```bash
dotnet run aviso.cs
```

```text saída
tentativa 1
tentativa 2
tentativa 3
SMS para Ana
registrado: pedido 7 avisado
```

Nenhuma fila foi configurada: ele trabalhou na memória. Para ir ao RabbitMQ, acrescentam-se o pacote `WolverineFx.RabbitMQ` e algumas linhas de configuração. O método `Handle` **não muda**.

## O quadro, em janeiro de 2027

| Biblioteca | Licença | Observação |
| --- | --- | --- |
| **MassTransit 9** | Comercial | A mais usada por anos; virou produto de empresa |
| MassTransit 8 | Apache 2.0 | Continua disponível, com correções de segurança |
| **Wolverine** | MIT | Mediador, fila e outbox juntos |
| **Rebus** | MIT | Pequena e antiga, fácil de ler |
| **CAP** | MIT | Centrada em outbox |
| **NServiceBus** | Comercial | Veterana, com ferramentas de operação |

Confira sempre na página oficial: este é o tipo de informação que envelhece.

## Por que isso aconteceu

Em 2025 e 2026, várias bibliotecas famosas do .NET passaram a cobrar de empresas: MediatR, AutoMapper, MassTransit, FluentAssertions. Os motivos se parecem: **uma ou duas pessoas** mantendo, de graça, algo usado por milhares de empresas.

Três hábitos evitam sustos:

- Prenda a versão **maior** em cada pacote: `[8.5.5,9.0)`.
- Mantenha as suas mensagens como `record` seus, sem herdar nada da biblioteca.
- Deixe a biblioteca na **borda**. O caso de uso não precisa saber que existe uma.

## O que comparar

```ramos
Quantas filas e quanta coisa junto?
Uma fila, um consumidor -> RabbitMQ.Client direto
Várias filas, repetição, outbox -> Wolverine, Rebus ou MassTransit 8
Processos longos, com muitos passos -> As mesmas, pelo suporte a sagas
Exigência de suporte com contrato -> NServiceBus ou MassTransit 9
```

> [!nao] Pago não é ruim
>
> Uma licença pode custar menos que uma semana de alguém cuidando de filas à mão. O erro é **não saber** que está devendo.

> [!atencao] Troca de envelope
>
> Cada biblioteca embrulha a mensagem do seu jeito. Dois sistemas com bibliotecas diferentes precisam combinar o formato do JSON, ou um não lê o do outro.
