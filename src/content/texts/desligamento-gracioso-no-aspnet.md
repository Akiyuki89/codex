> [!definicao]
>
> Toda publicação nova **desliga** a versão antiga. Com **desligamento gracioso**, ela para de aceitar pedidos novos, **termina** os que estão no meio e só então sai. Sem isso, cada publicação corta alguém no meio da compra.

> [!analogia] O fim do expediente
>
> Às seis, a loja vira a placa para **fechado**. Ninguém novo entra. Quem já está no balcão é atendido até o fim. O funcionário guarda o caixa, apaga a luz e tranca. O contrário é o dono desligar o disjuntor às seis em ponto, com a cliente **segurando a sacola**.

```animacao
fim-do-expediente-cs
```

## O que acontece

```fluxo
SIGTERM -> Para de aceitar -> Termina os pedidos -> Para os serviços -> Sai
```

O sistema avisa com o sinal **SIGTERM**. É o que mandam o `docker stop`, o Kubernetes, o systemd e o Ctrl+C (este, um parente, o SIGINT). Passado o prazo, vem o **SIGKILL**, que mata na hora.

## Ver acontecer

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.Configure<HostOptions>(o => o.ShutdownTimeout = TimeSpan.FromSeconds(20));
builder.Services.AddHostedService<Fila>();
var app = builder.Build();

app.Lifetime.ApplicationStarted.Register(() => Console.WriteLine("aberta"));
app.Lifetime.ApplicationStopping.Register(() => Console.WriteLine("fechando: placa virada"));
app.Lifetime.ApplicationStopped.Register(() => Console.WriteLine("fechada: luz apagada"));

app.MapGet("/nota", async () => { await Task.Delay(1500); return "nota fiscal inteira"; });
app.Run();

class Fila : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken parar)
    {
        for (var item = 1; !parar.IsCancellationRequested; item++)
        {
            await Task.Delay(400, CancellationToken.None);   // termina o item que começou
            if (parar.IsCancellationRequested) Console.WriteLine("fila: terminei o item que estava na mão");
        }
    }
}
```

```bash
curl -s -w " (%{http_code})\n" localhost:5000/nota &    # um pedido demorado…
sleep 0.5
kill -TERM $PID_DA_API                                  # …e a ordem de desligar no meio dele
sleep 0.3
curl -s -o /dev/null -w "pedido novo: %{http_code}\n" localhost:5000/nota
wait
```

```text de quem chama
pedido novo: 000
o que já estava: nota fiscal inteira (200)
```

```text da API
aberta
fechando: placa virada
fila: terminei o item que estava na mão
fechada: luz apagada
```

O pedido que estava no meio recebeu a nota **inteira**. O novo levou `000`: a porta já estava fechada, e o balanceador manda essa pessoa para outra cópia.

## O prazo

São 30 segundos por padrão. Quem manda mais é o de **fora**: o `docker stop` espera 10, e o Kubernetes, 30. Se o seu prazo for maior que o deles, o SIGKILL chega antes. Deixe o de dentro um pouco **menor**.

## A corrida do Kubernetes

O Kubernetes manda o SIGTERM e, **ao mesmo tempo**, começa a tirar o endereço da lista. Por alguns segundos, ainda chegam pedidos novos a uma porta que já fechou. A receita é esperar um pouco antes de fechar:

```yaml trecho
lifecycle:
  preStop:
    sleep: { seconds: 5 }
```

Ele espera cinco segundos **antes** do SIGTERM. Tempo para o mundo saber.

## Cuidados no código

- Passe o `CancellationToken` do pedido às consultas. Ele avisa quando **o cliente** foi embora.
- Em serviços de fundo, não corte um item no meio: use o `parar` para **não começar** outro.
- No Dockerfile, `ENTRYPOINT ["dotnet", "Api.dll"]`, com colchetes. Sem eles, quem recebe o sinal é o shell, e o programa nunca sabe.

> [!nao] Desligamento sem educação existe
>
> Falta de energia, falta de memória, SIGKILL. O desligamento gracioso evita erros na **rotina**. Para o resto, transações, [outbox](/conceitos/outbox-em-csharp) e idempotência.

> [!atencao] Teste uma vez
>
> Rode uma carga pequena e publique no meio dela. Se aparecer um 502, alguma das peças acima está faltando. É um teste de cinco minutos que quase ninguém faz.
