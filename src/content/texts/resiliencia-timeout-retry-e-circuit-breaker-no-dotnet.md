> [!definicao]
>
> Outra API vai demorar, falhar ou sumir. **Resiliência** é decidir **antes** o que fazer: até quando esperar (**timeout**), quantas vezes tentar (**retry**) e quando parar de insistir (**circuit breaker**). No .NET, uma linha liga as três.

> [!analogia] Ligar para o encanador
>
> Você liga, e chama, chama… **desliga** depois de um minuto. Espera um pouco e tenta **de novo**. Depois mais um tempo. Na quinta vez, conclui: "hoje ele não atende", e **para de ligar** por uma hora, para viver a sua vida. Ligar duzentas vezes seguidas não o faria atender, e ainda travaria a linha dele.

```animacao
ligar-para-o-encanador-cs
```

## Uma linha

```csharp trecho de Program.cs
builder.Services.AddHttpClient<Transportadora>(…).AddStandardResilienceHandler();
```

É o pacote `Microsoft.Extensions.Http.Resilience`, feito sobre a biblioteca **Polly**. O padrão, de fora para dentro:

| Camada | Padrão |
| --- | --- |
| Limite de pedidos ao mesmo tempo | 1000 |
| Prazo **total**, com as tentativas | 30 s |
| Novas tentativas | 3, esperando cada vez mais, com sorteio |
| Circuito | Abre com 10% de falhas, a partir de 100 pedidos em 30 s |
| Prazo de **cada** tentativa | 10 s |

Ele tenta de novo em erros 5xx, 408, 429 e falhas de rede. Em um 404, não: repetir não faria o pedido existir.

## Ver as três em ação

```csharp resiliencia.cs
#:package Polly.Core@8.*
using Polly;
using Polly.CircuitBreaker;
using Polly.Retry;

var chamadas = 0;
var tubo = new ResiliencePipelineBuilder<string>()
    .AddRetry(new RetryStrategyOptions<string>
    {
        ShouldHandle = new PredicateBuilder<string>().Handle<HttpRequestException>(),
        MaxRetryAttempts = 2, Delay = TimeSpan.FromMilliseconds(50), BackoffType = DelayBackoffType.Exponential, UseJitter = true,
    })
    .AddCircuitBreaker(new CircuitBreakerStrategyOptions<string>
    {
        ShouldHandle = new PredicateBuilder<string>().Handle<HttpRequestException>(),
        FailureRatio = 0.5, MinimumThroughput = 5, SamplingDuration = TimeSpan.FromSeconds(10), BreakDuration = TimeSpan.FromMilliseconds(800),
        OnOpened = _ => { Console.WriteLine("   circuito ABERTO"); return default; },
        OnClosed = _ => { Console.WriteLine("   circuito fechado de novo"); return default; },
    })
    .AddTimeout(TimeSpan.FromSeconds(1))
    .Build();

var noAr = false;
for (var pedido = 1; pedido <= 4; pedido++) await Cotar(pedido);
noAr = true;                       // a transportadora voltou
await Cotar(5);
await Task.Delay(900);
await Cotar(6);

async Task Cotar(int pedido)
{
    var antes = chamadas;
    string resposta;
    try
    {
        resposta = await tubo.ExecuteAsync(async cancelar =>
        {
            chamadas++;
            await Task.Delay(10, cancelar);
            return noAr ? "R$ 12,00" : throw new HttpRequestException("503");
        });
    }
    catch (BrokenCircuitException) { resposta = "nem liguei: use a tabela fixa"; }
    catch (HttpRequestException e) { resposta = $"falhou ({e.Message})"; }
    Console.WriteLine($"pedido {pedido}: {resposta}, {chamadas - antes} ligações");
}
```

```bash
dotnet run resiliencia.cs
```

```text saída
pedido 1: falhou (503), 3 ligações
   circuito ABERTO
pedido 2: nem liguei: use a tabela fixa, 2 ligações
pedido 3: nem liguei: use a tabela fixa, 0 ligações
pedido 4: nem liguei: use a tabela fixa, 0 ligações
pedido 5: nem liguei: use a tabela fixa, 0 ligações
   circuito fechado de novo
pedido 6: R$ 12,00, 1 ligações
```

O circuito abriu na quinta falha, no meio do pedido 2. Nos pedidos 3 a 5, **zero** ligações. Aberto, ele responde na hora, sem gastar conexão nem castigar quem já está caído. Passado o descanso, ele deixa **um** passar como teste e, com a resposta boa, volta ao normal.

## Repetir pode dobrar

O pedido de pagamento chegou, e a **resposta** se perdeu. Tentar de novo cobra duas vezes. A regra:

```ramos
Posso tentar de novo?
GET, PUT, DELETE -> Sim
POST com chave de idempotência -> Sim, com a mesma chave
POST sem chave -> Não
```

O padrão repete **todos** os métodos. Desligue para os perigosos:

```csharp trecho
.AddStandardResilienceHandler(o => o.Retry.DisableForUnsafeHttpMethods());
```

## Por que o sorteio

Caiu por dez segundos. Mil clientes esperam exatamente dois segundos e voltam **juntos**: derrubam de novo. O sorteio, chamado de *jitter*, espalha a volta.

## Prazo dentro de prazo

O cliente da sua API desiste em 10 segundos. Se a sua chamada para fora espera 30, você trabalha para quem **já foi embora**. Cada prazo deve ser menor que o de quem está esperando por ele. E passe o `CancellationToken` adiante.

## Quando tudo falha

Tenha um **plano B** por escrito: a tabela fixa de fretes, o último valor em cache, "calculamos depois". Às vezes o plano é dizer não, com clareza.

> [!nao] Camadas que se multiplicam
>
> Três tentativas no navegador, três na sua API e três na parceira são **27** pedidos por clique. Repita em **uma** camada só, em geral a mais próxima de quem falha.

> [!atencao] O HttpClient também tem prazo
>
> `http.Timeout`, de 100 segundos por padrão, vale para o conjunto, com as tentativas dentro. Com a resiliência ligada, deixe que **ela** cuide dos prazos.
