> [!definicao]
>
> **Armazenamento de objetos** é um serviço que guarda arquivos por um **nome** (a chave) e os devolve quando você pede. Na Amazon é o **S3**; na Microsoft, o **Azure Blob Storage**. A API guarda a foto lá, e no banco fica só a chave.

> [!analogia] O guarda-volumes da estação
>
> Você não entra no trem com três malas. Deixa no **guarda-volumes**, recebe um **canhoto** e segue leve. No banco vai o canhoto, e não a mala. E quando quer que um amigo retire, dá a ele um **bilhete que vale por uma hora**, sem entregar a chave do armário.

```animacao
guarda-volumes-da-estacao-cs
```

## Com a linguagem do S3

Aqui o servidor é o MinIO, que roda no seu computador e fala a mesma língua do S3. Na Amazon, some o `ServiceURL`, e o resto do código é igual.

```csharp arquivos.cs
#:package AWSSDK.S3@4.*
#:property PublishAot=false
using System.Text;
using Amazon.S3;
using Amazon.S3.Model;

using var s3 = new AmazonS3Client("rute", "segredo123", new AmazonS3Config
{
    ServiceURL = "http://localhost:9000",
    ForcePathStyle = true,
    AuthenticationRegion = "us-east-1",
});

const string balde = "lavanderia";
try { await s3.PutBucketAsync(balde); } catch (BucketAlreadyOwnedByYouException) { }

// 1. guardar
var chave = $"pedidos/7/{Guid.CreateVersion7()}.txt";
await s3.PutObjectAsync(new PutObjectRequest
{
    BucketName = balde, Key = chave,
    InputStream = new MemoryStream(Encoding.UTF8.GetBytes("mancha de café na manga")),
    ContentType = "text/plain; charset=utf-8",
});

// 2. ler
using (var objeto = await s3.GetObjectAsync(balde, chave))
using (var leitor = new StreamReader(objeto.ResponseStream))
    Console.WriteLine($"lido: {await leitor.ReadToEndAsync()}");

// 3. um bilhete que vale dois segundos
var bilhete = s3.GetPreSignedURL(new GetPreSignedUrlRequest
{
    BucketName = balde, Key = chave, Expires = DateTime.UtcNow.AddSeconds(2), Protocol = Protocol.HTTP,
});

using var http = new HttpClient();
Console.WriteLine($"com o bilhete: {(int)(await http.GetAsync(bilhete)).StatusCode}");
Console.WriteLine($"sem o bilhete: {(int)(await http.GetAsync(bilhete.Split('?')[0])).StatusCode}");
await Task.Delay(3000);
Console.WriteLine($"bilhete vencido: {(int)(await http.GetAsync(bilhete)).StatusCode}");
```

O resultado:

```text saída
lido: mancha de café na manga
com o bilhete: 200
sem o bilhete: 403
bilhete vencido: 403
```

O arquivo nunca foi público. Quem tinha o bilhete entrou, e só enquanto ele valia.

## Enviar sem passar pela API

Um vídeo de 500 MB atravessando a API ocupa memória e rede duas vezes. Com uma URL assinada de **envio**, o navegador manda direto:

**Envio direto**

```fluxo
O navegador pede licença | POST /fotos, com nome, tipo e tamanho
A API confere e assina | Devolve a URL de envio, válida por poucos minutos
O navegador envia | Direto para o armazenamento
O navegador avisa | A API confere que o arquivo chegou e grava a chave no banco
```

## Azure Blob

Os trechos abaixo seguem a documentação oficial, sem uma conta real:

```csharp trecho
var servico = new BlobServiceClient(new Uri("https://lavanderia.blob.core.windows.net"), new DefaultAzureCredential());
var caixa = servico.GetBlobContainerClient("pedidos");

await caixa.GetBlobClient("7/foto.jpg").UploadAsync(fluxo, overwrite: false);
```

O pacote é o `Azure.Storage.Blobs`. O `DefaultAzureCredential`, do pacote `Azure.Identity`, usa a identidade do servidor, sem senha no código. O emulador para o seu computador se chama **Azurite**.

| No S3 | No Azure |
| --- | --- |
| Bucket | Container |
| Objeto, com chave | Blob, com nome |
| URL assinada | SAS |
| IAM role | Identidade gerenciada |

## Boas escolhas

- **Nome gerado por você**, com Guid. O nome original vai em uma coluna do banco. Dois clientes mandam `foto.jpg` no mesmo dia.
- **Bucket fechado**. Público, só o que é mesmo público, e com uma CDN na frente.
- **Regra de vida**: apagar sozinho o que tem mais de um ano, ou mover para uma camada mais barata.
- **Uma interface sua**, como `IGuardaArquivos`, com uma versão para a nuvem e outra para testes.

> [!nao] Foto no banco
>
> Uma coluna com a imagem dentro funciona com dez fotos. Com cem mil, o backup passa de minutos para horas, e cada consulta descuidada arrasta megabytes. Guarde a chave.

> [!atencao] Apagar é em dois tempos
>
> Se apagar a linha e falhar ao apagar o arquivo, sobra lixo. Ao contrário, sobra um pedido sem foto. Apague primeiro a linha, e deixe o arquivo para uma tarefa de limpeza: lixo custa centavos, e foto perdida custa um cliente.
