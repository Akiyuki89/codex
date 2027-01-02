> [!definicao]
>
> **Cache** é guardar por um tempo o resultado de algo demorado, para **responder na hora** da próxima vez. O `IMemoryCache` guarda na memória do próprio programa: é o mais rápido que existe, e some quando o programa reinicia.

> [!analogia] O preço decorado
>
> No primeiro dia, a atendente consulta a tabela a cada pergunta: "quanto custa lavar um edredom?". No segundo, já **sabe de cabeça**. Ótimo, até a Rute mudar o preço e a atendente continuar dizendo o antigo. Decorar é rápido, e exige combinar **de quanto em quanto tempo** se confere a tabela.

```animacao
preco-decorado-cs
```

## Guardar e reaproveitar

```csharp Program.cs
using System.Diagnostics;
using Microsoft.Extensions.Caching.Memory;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddMemoryCache();
builder.Services.AddSingleton<Tabela>();
var app = builder.Build();

app.MapGet("/precos", async (IMemoryCache cache, Tabela tabela) =>
{
    var t = Stopwatch.StartNew();
    var precos = await cache.GetOrCreateAsync("precos", entrada =>
    {
        entrada.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5);
        return tabela.LerAsync();
    });
    return $"edredom a {precos!["edredom"]:C} | {(t.ElapsedMilliseconds > 100 ? "demorou" : "na hora")} | banco consultado {tabela.Leituras}x";
});

app.MapPut("/precos/edredom/{valor:decimal}", (decimal valor, IMemoryCache cache, Tabela tabela) =>
{
    tabela.Edredom = valor;
    cache.Remove("precos");   // quem muda o dado, limpa a cópia
});

app.Run();

class Tabela
{
    public decimal Edredom { get; set; } = 60m;
    public int Leituras { get; private set; }

    public async Task<Dictionary<string, decimal>> LerAsync()
    {
        Leituras++;
        await Task.Delay(300);   // finge uma consulta demorada
        return new() { ["edredom"] = Edredom };
    }
}
```

```bash
curl -s localhost:5000/precos; echo
curl -s localhost:5000/precos; echo
curl -s -X PUT localhost:5000/precos/edredom/75
curl -s localhost:5000/precos; echo
```

```text saída
edredom a R$ 60,00 | demorou | banco consultado 1x
edredom a R$ 60,00 | na hora | banco consultado 1x
edredom a R$ 75,00 | demorou | banco consultado 2x
```

A segunda chamada nem foi ao banco. Depois da mudança de preço, o `Remove` obrigou a ler de novo.

## Por quanto tempo

| Prazo | Conta | Use para |
| --- | --- | --- |
| `AbsoluteExpirationRelativeToNow` | Desde que foi guardado | Quase tudo |
| `SlidingExpiration` | Desde o **último uso** | Algo pessoal, como a sessão |

Só o deslizante tem uma armadilha: se alguém pergunta sempre, a entrada **nunca** vence e fica velha para sempre. Combine os dois.

Uma pergunta ajuda a escolher o prazo: "se este dado ficar errado por X minutos, **quem reclama**?"

## O que pode ir para o cache

- **Vai bem**: tabela de preços, lista de cidades, configuração, resultado de cálculo caro.
- **Pense duas vezes**: saldo, estoque, permissões. Um acesso retirado continua valendo até a entrada vencer.
- **Cuidado com a chave**: o dado da Ana guardado em `"perfil"` aparece para o Davi. Ponha o dono na chave: `$"perfil:{usuarioId}"`.

## Limites do cache local

- Reiniciou, perdeu.
- Três cópias da API têm **três** caches. O `Remove` de uma não avisa as outras.
- Ocupa memória do programa. Defina um teto com `SizeLimit` e o tamanho de cada entrada.
- Se cem pedidos chegam juntos com o cache vazio, `GetOrCreateAsync` deixa **todos** irem ao banco.

Para os quatro, existe o [HybridCache](/conceitos/hybridcache-e-redis-no-aspnet), que hoje é o ponto de partida para código novo.

> [!nao] Cache para esconder consulta ruim
>
> Uma consulta de quatro segundos continua ruim para o primeiro que chega, e para todos quando o cache vence. Conserte a consulta. Depois veja se ainda precisa de cache.

> [!atencao] Guarde o resultado, e não a entidade
>
> Uma entidade do EF no cache carrega ligações com um `DbContext` que já morreu, e qualquer um pode mudar o objeto guardado. Guarde um `record` com os dados prontos.
