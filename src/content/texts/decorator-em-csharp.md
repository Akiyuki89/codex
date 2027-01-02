> [!definicao]
>
> Um **decorator** é uma classe que **embrulha** outra com a **mesma interface**. Quem usa não percebe a diferença. Ele faz algo antes ou depois, como guardar em cache ou medir o tempo, e chama a de dentro.

> [!analogia] O casaco
>
> Você vai sair, e está frio. Ninguém opera o próprio corpo para ter pelo: **veste um casaco**. Continua sendo você, passa na mesma porta e cumprimenta do mesmo jeito. Choveu? Uma capa **por cima** do casaco. E a ordem importa: casaco por cima da capa molhada não esquenta.

```animacao
casaco-e-capa-cs
```

## Embrulhar uma consulta cara

```csharp embrulhos.cs
using System.Diagnostics;

ICotacao puro = new CotacaoDaTransportadora();
ICotacao comCache = new CotacaoComCache(puro);
ICotacao completo = new CotacaoMedida(comCache);

foreach (var cep in new[] { "01000", "01000", "20000", "01000" }) completo.Frete(cep);

interface ICotacao { decimal Frete(string cep); }

class CotacaoDaTransportadora : ICotacao   // lenta: pergunta a outra empresa
{
    public decimal Frete(string cep) { Thread.Sleep(200); return cep.StartsWith('0') ? 12m : 25m; }
}

class CotacaoComCache(ICotacao dentro) : ICotacao
{
    readonly Dictionary<string, decimal> guardadas = [];
    public decimal Frete(string cep)
    {
        if (guardadas.TryGetValue(cep, out var valor)) return valor;
        return guardadas[cep] = dentro.Frete(cep);
    }
}

class CotacaoMedida(ICotacao dentro) : ICotacao
{
    public decimal Frete(string cep)
    {
        var inicio = Stopwatch.GetTimestamp();
        var valor = dentro.Frete(cep);
        var lento = Stopwatch.GetElapsedTime(inicio) > TimeSpan.FromMilliseconds(100);
        Console.WriteLine($"{cep}: R$ {valor:0.00}  {(lento ? "perguntou (lento)" : "na hora")}");
        return valor;
    }
}
```

```bash
dotnet run embrulhos.cs
```

```text saída
01000: R$ 12,00  perguntou (lento)
01000: R$ 12,00  na hora
20000: R$ 25,00  perguntou (lento)
01000: R$ 12,00  na hora
```

Três classes pequenas, e nenhuma sabe das outras. A da transportadora continua cuidando **só** de perguntar.

## No contêiner

O .NET não traz um comando pronto. Dá para fazer à mão:

```csharp trecho de Program.cs
builder.Services.AddSingleton<CotacaoDaTransportadora>();
builder.Services.AddSingleton<ICotacao>(s =>
    new CotacaoMedida(new CotacaoComCache(s.GetRequiredService<CotacaoDaTransportadora>())));
```

Ou com o pacote **Scrutor**, que acrescenta o `Decorate`:

```csharp trecho com Scrutor
builder.Services.AddSingleton<ICotacao, CotacaoDaTransportadora>();
builder.Services.Decorate<ICotacao, CotacaoComCache>();
builder.Services.Decorate<ICotacao, CotacaoMedida>();   // o último fica por fora
```

Leia de baixo para cima: o pedido entra na medida, passa pelo cache e só então chega à transportadora.

## A ordem

| Por fora | Por dentro | Efeito |
| --- | --- | --- |
| Medida | Cache | Mede o que a **pessoa** sente |
| Cache | Medida | Mede só as idas à transportadora |
| Cache | Tentar de novo | Guarda a resposta que deu certo |
| Tentar de novo | Cache | Uma falha guardada seria repetida |

Nenhuma é errada. São perguntas diferentes.

## Quem mais funciona assim

- Os **middlewares** do ASP.NET: cada um embrulha o próximo.
- `DelegatingHandler`, para o `HttpClient`.
- `Stream`: `new GZipStream(new FileStream(…))` é um casaco sobre o arquivo.

## Decorator ou outra coisa?

```ramos
O que quero acrescentar?
Um cuidado em uma interface -> Decorator
O mesmo cuidado em todos os casos de uso -> Pipeline de comportamentos
Um cuidado em toda requisição -> Middleware
Mudar o que a peça faz -> Não é decorator: é outra implementação
```

> [!nao] Interface larga
>
> Para decorar uma interface de quinze métodos e cuidar de um, você escreve quatorze que só repassam. Interfaces [pequenas](/conceitos/segregacao-de-interfaces-em-csharp) tornam o decorator agradável.

> [!atencao] Cache pede validade
>
> O exemplo guarda para sempre e cresce sem limite. Em um sistema de verdade, use o [cache do .NET](/conceitos/cache-em-memoria-no-aspnet), com prazo e tamanho.
