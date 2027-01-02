> [!definicao]
>
> **Compressão** é apertar a resposta antes de enviar: o JSON chega menor, e o navegador o desdobra. **HTTP/2** e **HTTP/3** são versões mais novas da conversa entre navegador e servidor, que levam vários pedidos ao mesmo tempo. As duas coisas servem para quem está **longe**, ou no celular.

> [!analogia] A mala e a estrada
>
> Roupa na mala: tirando o ar com um saco a vácuo, cabe o triplo. Com uma **garrafa**, o saco não ajuda em nada: ela já está do menor tamanho. E, para levar dez malas, há a estrada de uma pista, em que uma espera a outra, e a de **várias pistas**.

```animacao
mala-e-estrada-cs
```

## Ligar a compressão

```csharp Program.cs
using System.IO.Compression;
using Microsoft.AspNetCore.ResponseCompression;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddResponseCompression(o =>
{
    o.EnableForHttps = true;                                        // leia o aviso no fim
    o.Providers.Add<BrotliCompressionProvider>();
    o.Providers.Add<GzipCompressionProvider>();
});
builder.Services.Configure<BrotliCompressionProviderOptions>(o => o.Level = CompressionLevel.Fastest);

var app = builder.Build();
app.UseResponseCompression();                                       // antes de quem responde

app.MapGet("/pedidos", () => Enumerable.Range(1, 500).Select(i => new
{
    id = i, cliente = $"Cliente {i}", servico = i % 2 == 0 ? "lavar" : "passar", valor = i * 3.5m
}));
app.MapGet("/foto", () => Results.Bytes(Foto.Bytes, "image/jpeg"));
app.Run();

static class Foto { public static readonly byte[] Bytes = System.Security.Cryptography.RandomNumberGenerator.GetBytes(40_000); }
```

```bash
peso() { curl -s -o /dev/null -D - -w '%{size_download}' -H "Accept-Encoding: $2" localhost:5000/$1 | tr -d '\r' |
  awk -v n="$1 pedindo '$2'" '/^[Cc]ontent-[Ee]ncoding/ {c=$2} END {printf "%-26s %7d bytes  %s\n", n, $0, c ? c : "sem compressão"}'; }
peso pedidos ""
peso pedidos gzip
peso pedidos "br, gzip"
peso foto "br, gzip"
```

```text saída
pedidos pedindo ''           33720 bytes  sem compressão
pedidos pedindo 'gzip'        6285 bytes  gzip
pedidos pedindo 'br, gzip'    3787 bytes  br
foto pedindo 'br, gzip'      40000 bytes  sem compressão
```

O navegador diz o que sabe abrir, no cabeçalho `Accept-Encoding`. O servidor escolhe, e avisa em `Content-Encoding`. A foto passou **direto**: já é comprimida, e tentar de novo só gastaria processador.

## Quem deve comprimir

```ramos
Há algo na frente da sua API?
Nginx, Cloudflare ou outra CDN -> Deixe com eles
Só o Kestrel -> UseResponseCompression
Arquivos de wwwroot -> MapStaticAssets já comprime na publicação
```

Comprimir gasta processador a cada resposta. Com um proxy, a conta vai para quem foi feito para isso. E a resposta que a API guarda em [cache](/conceitos/output-caching-no-aspnet) já pode ser guardada comprimida.

## HTTP/1.1, 2 e 3

| | 1.1 | 2 | 3 |
| --- | --- | --- | --- |
| Pedidos na mesma conexão | Um por vez | Muitos | Muitos |
| Anda sobre | TCP | TCP | **QUIC**, sobre UDP |
| Um pacote perdido atrasa | Aquele pedido | **Todos** | Só o dono dele |
| Trocou de Wi-Fi para 5G | Reconecta | Reconecta | Continua |
| Precisa de HTTPS | Não | Nos navegadores, sim | Sempre |

O HTTP/2 já vem ligado no Kestrel, com HTTPS. O 3 precisa ser pedido:

```csharp trecho
builder.WebHost.ConfigureKestrel(k => k.ListenAnyIP(443, porta =>
{
    porta.Protocols = HttpProtocols.Http1AndHttp2AndHttp3;
    porta.UseHttps();
}));
```

No Linux, instale a biblioteca **`libmsquic`**. E abra a porta 443 também para **UDP**: esquecer isso é o motivo mais comum de "não funcionou". O navegador começa no 2, recebe um aviso no cabeçalho `alt-svc`, e passa para o 3 nas próximas.

## Na prática

Se há uma CDN na frente, ela **já fala** HTTP/3 com o navegador, e HTTP/1.1 ou 2 com a sua API. Você ganha o benefício sem mexer em nada. Ligar o HTTP/3 no Kestrel vale quando ele atende o público direto.

## Entre os seus serviços

Dentro da mesma rede, sem perda de pacotes, o HTTP/3 quase não muda nada. O HTTP/2 muda, com [gRPC](/conceitos/grpc-com-aspnet): muitas chamadas pequenas ao mesmo tempo.

> [!nao] Zstandard
>
> É um formato mais novo, rápido como o gzip e quase tão pequeno quanto o Brotli. O .NET 11 o inclui na compressão de respostas. No .NET 10, não há suporte pronto.

> [!atencao] O aviso do HTTPS
>
> Comprimir, na **mesma** resposta, um segredo e um texto que o visitante controla pode deixar o segredo ser descoberto pelo **tamanho**. Por isso vem desligado em HTTPS. Para uma API em JSON que não devolve tokens, o risco é pequeno. Para páginas com o código antifalsificação, pense antes.
