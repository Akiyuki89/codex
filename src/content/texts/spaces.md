> [!definicao]
>
> O **Spaces** guarda **arquivos na nuvem**, que você envia e busca por endereço web. O arquivo se chama **objeto**, e o balde onde ele fica se chama **bucket**. A API é compatível com a do [Amazon S3](/conceitos/amazon-s3).

> [!analogia] O guarda-volumes da rodoviária
>
> Você entrega a mala e recebe um **número**. Não importa em que prateleira ela ficou. Para pegar de volta, você mostra o número. O guarda-volumes cresce para os lados e aceita malas de todo tipo, mas não deixa você abrir a mala lá dentro e trocar uma camisa: tira a mala inteira e devolve a mala inteira.

```animacao
guarda-volumes-digitalocean
```

## As palavras

| Palavra | O que é | Exemplo |
| --- | --- | --- |
| **Bucket** | O balde, com nome único | `quiosque-fotos` |
| **Objeto** | O arquivo | Uma foto |
| **Chave** (*key*) | O nome completo do objeto | `produtos/coco.jpg` |
| **Endpoint** | O endereço da região | `nyc3.digitaloceanspaces.com` |

Não existem pastas de verdade. A barra em `produtos/coco.jpg` faz parte do nome, e o painel só desenha como pasta.

## Criar

```hcl spaces.tf
resource "digitalocean_spaces_bucket" "arquivos" {
  name   = "quiosque-arquivos"
  region = "nyc3"
  acl    = "private"
}
```

O provider precisa de uma **chave do Spaces**, separada do token da API. Ela vai em `SPACES_ACCESS_KEY_ID` e `SPACES_SECRET_ACCESS_KEY`. O [próximo tópico](/conceitos/acesso-ao-spaces) mostra como criar.

## Enviar e buscar

O `doctl` cuida de chaves, mas **não** envia arquivos. Use uma ferramenta de S3:

```bash
export AWS_ACCESS_KEY_ID="$SPACES_ACCESS_KEY_ID"
export AWS_SECRET_ACCESS_KEY="$SPACES_SECRET_ACCESS_KEY"
aws s3 cp coco.jpg s3://quiosque-arquivos/produtos/coco.jpg \
  --endpoint-url https://nyc3.digitaloceanspaces.com --region us-east-1
aws s3 ls s3://quiosque-arquivos/produtos/ \
  --endpoint-url https://nyc3.digitaloceanspaces.com --region us-east-1
```

No código, a única diferença para o S3 é o `endpoint`:

```js enviar.js
import { readFile } from "node:fs/promises";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const spaces = new S3Client({
  endpoint: "https://nyc3.digitaloceanspaces.com",
  region: "us-east-1",
  credentials: {
    accessKeyId: process.env.SPACES_ACCESS_KEY_ID,
    secretAccessKey: process.env.SPACES_SECRET_ACCESS_KEY,
  },
});

await spaces.send(
  new PutObjectCommand({
    Bucket: "quiosque-arquivos",
    Key: "produtos/coco.jpg",
    Body: await readFile("coco.jpg"),
    ContentType: "image/jpeg",
  }),
);
```

O `region` do SDK é só uma exigência da biblioteca. Quem decide o lugar é o `endpoint`.

## Preço

Conferido em 27/12/2026.

| | Standard | Cold Storage |
| --- | --- | --- |
| Base | US$ 5 por mês, com 250 GiB | Sem base |
| GiB guardado | US$ 0,02 a mais | US$ 0,007 |
| GiB lido de volta | — | US$ 0,01 |
| Tempo mínimo | — | 30 dias por objeto |
| CDN e site público | Sim | Não |

A saída inclui 1 TiB por mês, e depois custa US$ 0,01 por GiB. A cobrança começa no **primeiro bucket** e termina quando o **último** é destruído. Bucket Cold só nasce pelo painel, e um tipo não vira o outro.

## Limites

- Até 100 buckets por conta, e até 800 operações por segundo em cada um.
- Envio direto de até 5 GB; em partes, até 5 TB.
- Não muda de região: crie outro e copie com o `rclone`.
- **Sem backup embutido**.

> [!sim] Bom uso
>
> Envio de usuário, vídeo, relatório em PDF, backup de banco e os arquivos de um site estático.

> [!nao] Usar como banco de dados
>
> Ler e regravar um arquivo JSON a cada visita é lento e perde dados quando dois gravam juntos. Isso é trabalho de banco.

> [!atencao] Nome com ponto
>
> Um bucket chamado `fotos.quiosque` quebra o HTTPS no navegador, porque o certificado não cobre nomes com ponto. Use hífen.
