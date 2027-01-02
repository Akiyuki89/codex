> [!definicao]
>
> **Upload** é quando o arquivo vem do cliente para o servidor. **Download** é o contrário. No ASP.NET, o que chega por formulário vira um `IFormFile`, e o que sai usa `TypedResults.File`.

> [!analogia] Mudança por caixas
>
> Ninguém leva a casa nas costas. A mudança vai em **caixas**, uma de cada vez, e cada caixa tem etiqueta. Quem recebe confere o tamanho na porta, **cola uma etiqueta própria** e guarda. Confiar na etiqueta de quem mandou é como achar uma caixa escrita "chave do cofre" e colocá-la em cima da chave verdadeira.

```animacao
mudanca-por-caixas-cs
```

## Receber uma foto

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var pasta = Directory.CreateDirectory("fotos").FullName;

app.MapPost("/pedidos/{id:int}/fotos", async (int id, IFormFile foto, CancellationToken cancelar) =>
{
    if (foto.Length is 0 or > 2_000_000)
        return Results.Problem("A foto precisa ter até 2 MB.", statusCode: 400);

    if (foto.ContentType is not ("image/png" or "image/jpeg"))
        return Results.Problem("Aceitamos PNG ou JPEG.", statusCode: 415);

    var nome = $"{id}-{Guid.NewGuid():N}{(foto.ContentType == "image/png" ? ".png" : ".jpg")}";

    await using var destino = File.Create(Path.Combine(pasta, nome));
    await foto.CopyToAsync(destino, cancelar);

    return Results.Ok(new { recebido = foto.FileName, bytes = foto.Length, tipo = foto.ContentType });
})
.DisableAntiforgery(); // API sem cookies; explicação abaixo

app.MapGet("/pedidos/{id:int}/recibo", (int id) =>
    TypedResults.File(
        System.Text.Encoding.UTF8.GetBytes($"Recibo do pedido {id}\nTotal: R$ 38,00\n"),
        "text/plain; charset=utf-8",
        $"recibo-{id}.txt"));

app.Run();
```

```bash
curl -s -F "foto=@mancha.png;type=image/png" localhost:5000/pedidos/7/fotos; echo
curl -s -o /dev/null -w "%{http_code}\n" -F "foto=@lista.exe" localhost:5000/pedidos/7/fotos
```

```text saída
{"recebido":"mancha.png","bytes":32,"tipo":"image/png"}
415
```

O `-F` do `curl` imita um formulário com arquivo. O nome do parâmetro, `foto`, tem de ser igual ao do campo.

## Devolver um arquivo

```bash
curl -si localhost:5000/pedidos/7/recibo | grep -iE "content-(type|disp)|recibo"
```

```text saída
Content-Type: text/plain; charset=utf-8
Content-Disposition: attachment; filename=recibo-7.txt; filename*=UTF-8''recibo-7.txt
Recibo do pedido 7
```

`Content-Disposition: attachment` é o que faz o navegador **baixar** em vez de mostrar. Sem o terceiro argumento, ele tenta abrir na tela.

## O nome que veio de fora é só um palpite

`foto.FileName` foi escrito por quem enviou. Pode ser `../../appsettings.json`. Por isso o exemplo cria o **próprio nome** e usa o da pessoa só para mostrar. O `ContentType` também é declarado por ela: conferir de verdade exige olhar os primeiros bytes. Tudo isso está em [Upload seguro](/conceitos/upload-seguro-no-aspnet).

## Arquivo grande

O ASP.NET não põe o arquivo inteiro na memória: acima de 64 KB, ele usa um arquivo temporário. Mesmo assim, há dois limites a ajustar juntos:

| Limite | Padrão | Onde |
| --- | --- | --- |
| Corpo do pedido | Perto de 28,6 MB | `[RequestSizeLimit]` no endpoint ou no [Kestrel](/conceitos/kestrel-o-servidor-por-dentro-no-aspnet) |
| Formulário | 128 MB | `FormOptions.MultipartBodyLengthLimit` |

Para vídeos e arquivos de gigabytes, o melhor caminho é **não passar pela sua API**: ela entrega um endereço assinado, e o navegador envia direto para o armazenamento. Está em [S3 e Azure Blob](/conceitos/guardar-arquivos-em-s3-e-azure-blob-com-csharp).

> [!nao] DisableAntiforgery
>
> Endpoints com formulário exigem um selo contra [CSRF](/conceitos/xss-e-csrf-no-aspnet), um golpe que usa o cookie da vítima. Uma API que recebe token no cabeçalho pode desligar. Se o login é por **cookie**, não desligue.

> [!atencao] Disco do servidor some
>
> Em contêiner, o que você grava no disco desaparece na próxima versão, e duas cópias da API não enxergam o disco uma da outra. A pasta `fotos` serve para aprender. Em produção, use um armazenamento de objetos.
