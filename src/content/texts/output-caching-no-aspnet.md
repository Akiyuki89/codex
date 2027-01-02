> [!definicao]
>
> Os outros caches guardam **dados**. O **output caching** guarda a **resposta inteira**, já em JSON ou HTML. No próximo pedido igual, o ASP.NET devolve a cópia e **nem chama** o seu código.

> [!analogia] A xerox do cardápio
>
> Montar o cardápio do dia leva meia hora. Ninguém o escreve de novo para cada mesa: tira-se **xerox**. Mudou um prato? Joga-se fora a pilha e tira-se outra. Só não se faz xerox da **conta** de um cliente para entregar ao vizinho.

```animacao
xerox-do-cardapio-cs
```

## Ligar

```csharp Program.cs
using Microsoft.AspNetCore.OutputCaching;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOutputCache();

var app = builder.Build();
app.UseOutputCache();

var montagens = 0;

app.MapGet("/cardapio", (string? idioma) => $"cardápio nº {++montagens} ({idioma ?? "pt"})")
   .CacheOutput(p => p
       .Expire(TimeSpan.FromMinutes(10))
       .SetVaryByQuery("idioma")
       .Tag("cardapio"));

app.MapPost("/pratos", async (IOutputCacheStore guardados, CancellationToken cancelar) =>
{
    await guardados.EvictByTagAsync("cardapio", cancelar);
    return "prato novo, xerox no lixo";
});

app.Run();
```

```bash
curl -s localhost:5000/cardapio; echo
curl -s localhost:5000/cardapio; echo
curl -s "localhost:5000/cardapio?idioma=en"; echo
curl -s "localhost:5000/cardapio?idioma=en&origem=anuncio"; echo
curl -s -X POST localhost:5000/pratos; echo
curl -s localhost:5000/cardapio; echo
```

```text saída
cardápio nº 1 (pt)
cardápio nº 1 (pt)
cardápio nº 2 (en)
cardápio nº 2 (en)
prato novo, xerox no lixo
cardápio nº 3 (pt)
```

Cada idioma tem a sua cópia. O parâmetro `origem`, que não está na lista, foi ignorado: a mesma xerox serviu. Sem essa lista, **qualquer** parâmetro inventado criaria uma cópia nova, e encheria a memória.

## O que não é guardado

Por padrão, o ASP.NET se recusa a guardar:

- resposta que não seja 200;
- pedido que não seja `GET` ou `HEAD`;
- resposta que grava *cookie*;
- pedido com usuário autenticado.

O último é a proteção contra a conta do vizinho. Dá para desligar com uma política própria, e quase nunca se deve.

## Três caches de HTTP

| | Quem guarda | Quem controla | Bom para |
| --- | --- | --- | --- |
| Output caching | O seu servidor | Você, e pode apagar a qualquer hora | Páginas e listas públicas |
| Cabeçalho `Cache-Control` | Navegador e CDN | O prazo que você mandou. Não dá para buscar de volta | Imagens, arquivos com versão no nome |
| `ETag` | O navegador, perguntando "mudou?" | O servidor responde 304 se não | Dado que muda sem aviso |

O output caching também trata o `ETag`: se a sua resposta tem um, e o navegador já tem a mesma versão, sai um 304 sem corpo.

## Várias cópias da API

As xerox ficam na memória de cada uma. O pacote `Microsoft.AspNetCore.OutputCaching.StackExchangeRedis` põe tudo no Redis, e o apagar por etiqueta vale para todas.

> [!nao] A ordem no corredor
>
> `UseOutputCache` vem **depois** de `UseCors`, `UseAuthentication` e `UseAuthorization`. Antes deles, a resposta guardada seria entregue sem conferir quem pediu.

> [!atencao] Cinco segundos já ajudam
>
> Uma página inicial com mil acessos por segundo e cache de **cinco segundos** chama o seu código uma vez a cada cinco segundos. Ninguém percebe cinco segundos de atraso em uma lista de notícias.
