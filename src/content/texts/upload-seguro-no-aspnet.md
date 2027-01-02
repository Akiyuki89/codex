> [!definicao]
>
> Receber arquivos é aceitar um **pacote de estranho**. O nome, a extensão e o tipo são só **o que a pessoa escreveu na etiqueta**. Um upload seguro olha o conteúdo, usa nomes próprios e guarda em um lugar de onde nada é executado.

> [!analogia] O pacote na portaria
>
> Na etiqueta está escrito "livros". O porteiro cuidadoso não acredita na etiqueta: **pesa** (tamanho), passa no **raio X** (conteúdo) e guarda na sala de pacotes com um **número dele**, e não com o nome que veio. E nunca põe o pacote direto dentro do apartamento de alguém.

```animacao
pacote-na-portaria-cs
```

## As conferências

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(k => k.Limits.MaxRequestBodySize = 5 * 1024 * 1024);   // 5 MB no total
var app = builder.Build();

var pasta = Path.Combine(Path.GetTempPath(), "fotos-da-lavanderia");   // fora de wwwroot
Directory.CreateDirectory(pasta);

app.MapPost("/fotos", async (IFormFile foto, CancellationToken cancelar) =>
{
    if (foto.Length is 0 or > 2 * 1024 * 1024) return Results.Problem("Até 2 MB.", statusCode: 413);

    await using var entrada = foto.OpenReadStream();
    if (await Tipos.DescobrirAsync(entrada, cancelar) is not { } extensao)
        return Results.Problem("Só aceitamos foto em JPG, PNG ou WebP.", statusCode: 415);

    var nome = $"{Guid.CreateVersion7()}{extensao}";   // nosso nome, nossa extensão
    await using (var saida = new FileStream(Path.Combine(pasta, nome), FileMode.CreateNew))
        await entrada.CopyToAsync(saida, cancelar);

    return Results.Ok(new { guardadoComo = extensao, nomeOriginal = Path.GetFileName(foto.FileName) });
}).DisableAntiforgery();   // só nesta demonstração, sem login

app.Run();

static class Tipos
{
    static readonly (string Extensao, byte[] Inicio)[] conhecidos =
    [
        (".jpg", [0xFF, 0xD8, 0xFF]),
        (".png", [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
        (".webp", "RIFF"u8.ToArray()),
    ];

    public static async Task<string?> DescobrirAsync(Stream arquivo, CancellationToken cancelar)
    {
        var inicio = new byte[12];
        var lidos = await arquivo.ReadAtLeastAsync(inicio, 12, throwOnEndOfStream: false, cancelar);
        arquivo.Position = 0;

        foreach (var (extensao, marca) in conhecidos)
            if (inicio.AsSpan(0, lidos).StartsWith(marca))
                return extensao != ".webp" || inicio.AsSpan(8).StartsWith("WEBP"u8) ? extensao : null;
        return null;
    }
}
```

```bash
printf '\x89PNG\r\n\x1a\n resto da imagem' > mancha.png
echo 'isto é um texto' > disfarce.png
head -c 3000000 /dev/zero > grande.png

for f in mancha.png disfarce.png grande.png; do
  printf "%-13s" $f; curl -s -w " [%{http_code}]\n" localhost:5000/fotos -F "foto=@$f;type=image/png" | grep -oE '"(detail|guardadoComo)":"[^"]*"|\[[0-9]+\]' | paste -sd' '
done
rm -f mancha.png disfarce.png grande.png
```

```text saída
mancha.png   "guardadoComo":".png" [200]
disfarce.png "detail":"Só aceitamos foto em JPG, PNG ou WebP." [415]
grande.png   "detail":"Até 2 MB." [413]
```

O arquivo de texto chegou com nome de PNG **e** declarado como `image/png`. Foi recusado pelos primeiros bytes, que todo formato tem e que são difíceis de errar por acidente.

## Por que cada cuidado

| Cuidado | Sem ele |
| --- | --- |
| Nome gerado por você | Um nome com `../` pode tentar sair da pasta |
| Fora de `wwwroot` | O arquivo ganha um endereço público na hora |
| Extensão escolhida por você | Um `.html` enviado vira uma página **no seu domínio** |
| Limite no Kestrel e no endpoint | Um arquivo gigante enche a memória ou o disco |
| Conferir o conteúdo | Qualquer coisa entra com nome de foto |
| `FileMode.CreateNew` | Um arquivo apaga outro em silêncio |

## Ao devolver o arquivo

Sirva por um endpoint que **confere o dono**, com estes dois cabeçalhos:

```csharp trecho
http.Response.Headers.XContentTypeOptions = "nosniff";   // o navegador não adivinha o tipo
return Results.File(caminho, "application/octet-stream", fileDownloadName: nomeOriginal);
```

O `fileDownloadName` faz o navegador **baixar** em vez de abrir na página. Mostrar na tela, só tipos de imagem que você conferiu.

## Um degrau acima

- **Reprocessar a imagem**: abrir e salvar de novo com uma biblioteca joga fora qualquer coisa escondida, e também a localização gravada na foto.
- **Antivírus**: para documentos, um serviço como o ClamAV examina antes de liberar. Enquanto isso, o arquivo fica em quarentena.
- **Outro domínio**: servir arquivos de usuários em um endereço separado impede que um deles toque no cookie do site.
- **Cota por pessoa**: cem arquivos de 2 MB por dia ainda são 200 MB.

> [!nao] SVG é código
>
> Um SVG parece imagem e pode trazer scripts dentro. Recuse, ou converta para PNG no servidor.

> [!atencao] Arquivo compactado
>
> Um ZIP pequeno pode virar centenas de gigabytes ao abrir. Antes de extrair, some o tamanho declarado, limite a quantidade de itens e confira o caminho de **cada** nome de dentro.
