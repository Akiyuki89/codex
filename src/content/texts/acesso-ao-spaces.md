> [!definicao]
>
> O acesso ao Spaces usa um **par de chaves**: uma identificação e um segredo. Cada par pode valer só para **alguns buckets** e só para **ler**, ou para ler e gravar. Para um visitante, você gera um **link assinado**, que vence sozinho.

> [!analogia] A chave do quarto e o bilhete de visita
>
> O hóspede recebe a chave do **quarto dele**, não a do hotel inteiro. Um amigo que veio buscar um casaco ganha um **bilhete** que diz: “pode entrar no 302 até as 15h”. Depois disso o bilhete não abre mais nada.

```animacao
chave-do-quarto-digitalocean
```

## Criar uma chave limitada

```hcl chave.tf
resource "digitalocean_spaces_key" "api" {
  name = "quiosque-api"

  grant {
    bucket     = digitalocean_spaces_bucket.fotos.name
    permission = "readwrite"
  }
}
```

```bash
doctl spaces keys create quiosque-api \
  --grants 'bucket=quiosque-fotos;permission=readwrite'
doctl spaces keys list
```

| Permissão | Pode |
| --- | --- |
| `read` | Ler e listar |
| `readwrite` | Ler, gravar e apagar |
| `fullaccess` | Tudo, em todos os buckets, inclusive criar e configurar |

O segredo aparece **uma vez**. No Terraform, ele fica gravado no [estado](/conceitos/estado-do-terraform), que precisa ser guardado como segredo.

## O link que vence

Com o bucket privado, a sua API decide quem vê o quê e entrega um link temporário:

```js link.js
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const spaces = new S3Client({
  endpoint: "https://nyc3.digitaloceanspaces.com",
  region: "us-east-1",
});

export function linkDaNota(pedidoId) {
  const comando = new GetObjectCommand({
    Bucket: "quiosque-fotos",
    Key: `notas/${pedidoId}.pdf`,
  });
  return getSignedUrl(spaces, comando, { expiresIn: 300 });
}
```

Quem recebe o link baixa por 300 segundos. Não precisa de chave, e o segredo nunca sai do servidor.

## Envio direto do navegador

O caminho comum faz o arquivo passar duas vezes: do navegador para a sua API, e dela para o Spaces. Com um link assinado de **envio**, ele vai direto.

**Envio sem passar pela API**

```fluxo
O navegador avisa: quero enviar uma foto
A API confere o usuário e devolve um link assinado
O navegador envia o arquivo direto ao Spaces
O navegador avisa a API que terminou
A API confere o arquivo e grava o endereço no banco
```

O navegador só aceita falar com outro endereço se ele autorizar. Essa autorização se chama **CORS**:

```hcl cors.tf
resource "digitalocean_spaces_bucket_cors_configuration" "fotos" {
  bucket = digitalocean_spaces_bucket.fotos.id
  region = "nyc3"

  cors_rule {
    allowed_methods = ["GET", "PUT"]
    allowed_origins = ["https://quiosque.example.com"]
    allowed_headers = ["Content-Type"]
    max_age_seconds = 3600
  }
}
```

## Público ou privado

| Conteúdo | Escolha |
| --- | --- |
| Foto de produto, logotipo | Objeto público, com [CDN](/conceitos/cdn-do-spaces) |
| Nota fiscal, documento, exame | Privado, com link assinado |
| Backup | Privado, em bucket e chave separados |

> [!sim] Uma chave por programa
>
> Se a chave do site vazar, você troca só ela, e o backup continua rodando. Dê um nome que diga quem usa.

> [!nao] Chave no código do navegador
>
> Tudo o que vai para o navegador é público. Uma chave `readwrite` ali deixa qualquer pessoa apagar o seu bucket. No navegador só vai link assinado.

> [!atencao] Chave limitada e política não combinam
>
> Um bucket com **política** (*bucket policy*) não aceita chave limitada, e o contrário também. Escolha um dos dois jeitos por bucket. Na maioria dos casos, a chave limitada basta.
