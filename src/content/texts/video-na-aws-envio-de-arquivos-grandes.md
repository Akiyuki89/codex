> [!definicao]
>
> O **envio em partes** (*multipart upload*) divide o arquivo em pedaços numerados, mandados em qualquer ordem. No fim, o S3 os junta. É o que permite mandar 20 GB por uma internet que cai.

> [!analogia] A mudança em caixas numeradas
>
> Levar a casa inteira em uma viagem só: se o caminhão quebra, volta tudo. Com **caixas numeradas**, quatro carros vão e vêm. A caixa 7 caiu? Manda outra 7. Na casa nova, alguém confere a lista antes de dizer "chegou tudo". E quem desiste da mudança no meio precisa buscar as caixas que ficaram no corredor.

```animacao
caixas-numeradas-aws
```

## Quem faz o quê

**Um envio, passo a passo**

```fluxo
Navegador pede | "vou mandar um vídeo de 8 GB"
API inicia | escolhe o nome, o S3 devolve o número do envio
API assina | um endereço por pedaço, válido por uma hora
Navegador manda | quatro pedaços ao mesmo tempo, direto ao S3
API conclui | confere o que chegou e pede a junção
```

Os bytes nunca passam pela API. Uma Lambda não aguentaria: o pedido dela tem limite de 6 MB.

## Na API

```js api/envio.js
const MB = 1024 * 1024;

export const TAMANHO_MAXIMO = 20 * 1024 * MB; // 20 GB: uma aula de 4 horas em alta qualidade
const ACEITOS = new Set(["video/mp4", "video/quicktime", "video/x-matroska"]);

/** Pedaços de 16 MB, ou maiores se passarem de 10 mil. */
export const tamanhoDoPedaco = (bytes) => Math.max(16 * MB, Math.ceil(bytes / 10_000 / MB) * MB);

export async function iniciar({ professor, tipo, bytes }) {
  if (!ACEITOS.has(tipo)) throw new Error("tipo de arquivo não aceito");
  if (!(bytes > 0 && bytes <= TAMANHO_MAXIMO)) throw new Error("tamanho não aceito");
  const video = randomUUID();
  const Key = `${professor}/${video}`; // o nome do arquivo da pessoa nunca vira caminho
  const { UploadId } = await s3.send(new CreateMultipartUploadCommand({ Bucket, Key, ContentType: tipo }));
  return { video, envio: UploadId, pedaco: tamanhoDoPedaco(bytes) };
}
```

O nome do arquivo da pessoa **não** vira caminho no S3. Ele pode ter `../`, acento, ou ser igual ao de outra pessoa. O caminho é o professor, que vem do login, e um número sorteado.

O S3 aceita até **10 mil** pedaços, de 5 MB a 5 GB cada; só o último pode ser menor. A função `tamanhoDoPedaco` usa 16 MB e aumenta quando o arquivo passaria do limite.

```js api/envio.js, assinar
export const assinar = ({ professor, video, envio, numeros }) =>
```

Cada endereço vale para **um** pedaço de **um** envio. Vazou? Serve para regravar aquele pedaço durante uma hora, e nada mais.

## No navegador

```js front/enviar.js
export async function enviar(arquivo, api, { aoAndar, guardado } = {}) {
  const e = guardado ?? (await api.iniciar({ tipo: arquivo.type, bytes: arquivo.size }));
  const total = Math.ceil(arquivo.size / e.pedaco);
  const prontos = new Set((guardado ? await api.recebidos(e) : []).map((p) => p.PartNumber));
  const falta = Array.from({ length: total }, (_, i) => i + 1).filter((n) => !prontos.has(n));

  const mandar = async (numero) => {
    const corte = arquivo.slice((numero - 1) * e.pedaco, numero * e.pedaco);
    for (let tentativa = 1; ; tentativa++) {
      try {
        const [{ url }] = await api.assinar({ ...e, numeros: [numero] });
        const r = await fetch(url, { method: "PUT", body: corte });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        prontos.add(numero);
        return aoAndar?.(prontos.size / total);
      } catch (erro) {
        if (tentativa === 5) throw erro;
        await new Promise((ok) => setTimeout(ok, Math.random() * 500 * 2 ** tentativa));
      }
    }
  };
  const ajudante = async () => { while (falta.length) await mandar(falta.shift()); };
  await Promise.all(Array.from({ length: JUNTOS }, ajudante));
  await api.concluir({ ...e, bytes: arquivo.size });
  return e.video;
}
```

O endereço é pedido **na hora** de mandar, inclusive nas repetições. Se todos fossem assinados no começo, os últimos venceriam em uma internet lenta.

## Conferir antes de juntar

```js api/envio.js, concluir
export async function concluir({ professor, video, envio, bytes }) {
  const partes = await recebidos({ professor, video, envio }); // pergunta ao S3, não ao navegador
  const total = partes.reduce((s, p) => s + p.Size, 0);
  if (total !== bytes) throw new Error(`faltam pedaços: ${total} de ${bytes} bytes`);
  await s3.send(new CompleteMultipartUploadCommand({
    Bucket, Key: `${professor}/${video}`, UploadId: envio,
    MultipartUpload: { Parts: partes.map(({ PartNumber, ETag }) => ({ PartNumber, ETag })) },
  }));
}
```

O navegador diz "acabou". A API pergunta ao S3 o que ele tem, soma os tamanhos e só então pede a junção. Aba com defeito, pedaço esquecido, pessoa curiosa no console: todos param aqui.

## O teste

Um arquivo de 70 MB, com a rede caindo três vezes. Depois, um envio abandonado no terceiro pedaço e retomado:

```text saída
pedaços: 5 de 16 MB, falhas de rede: 3, envios feitos: 8
arquivo inteiro e igual: sim
concluir antes da hora:  faltam pedaços: 50331648 de 73400320 bytes
retomado, mandou só: 2 pedaços, igual: sim
20 GB viram 1280 pedaços; 300 GB pediriam pedaços de 31 MB
```

Oito envios para cinco pedaços: três repetidos. Na retomada, só os dois que faltavam. Para isso funcionar depois de fechar o navegador, a página guarda `video`, `envio` e `pedaco` no armazenamento local, e pede que a pessoa escolha o mesmo arquivo.

## A configuração do bucket

```hcl infra/main.tf
# o navegador manda os pedaços direto para cá
resource "aws_s3_bucket_cors_configuration" "originais" {
  bucket = aws_s3_bucket.b["originais"].id
  cors_rule {
    allowed_origins = ["https://app.quitanda.example"]
    allowed_methods = ["PUT"]
    allowed_headers = ["*"]
    max_age_seconds = 3600
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "originais" {
  bucket = aws_s3_bucket.b["originais"].id

  # envio abandonado no meio ocupa espaço e não aparece na listagem
  rule {
    id     = "envios-pela-metade"
    status = "Enabled"
    filter {}
    abort_incomplete_multipart_upload { days_after_initiation = 3 }
  }

  rule {
    id     = "original-vai-para-o-frio"
    status = "Enabled"
    filter {}
    transition {
      days          = 30
      storage_class = "GLACIER_IR"
    }
  }
}
```

O **CORS** deixa o site mandar para o S3, que é outro endereço. Ele não é a proteção: quem protege é a assinatura.

A regra dos **três dias** é a mais esquecida. Um envio pela metade não aparece na listagem do console, mas é cobrado até alguém apagar. Contas antigas guardam terabytes assim.

```bash
aws s3api list-multipart-uploads --bucket quitanda-aulas-originais-123456789012 \
  --query 'Uploads[].[Key,Initiated]' --output table
```

Rode esse comando nos seus buckets hoje.

A seguir, [converter](/conceitos/video-na-aws-converter-e-empacotar-os-videos).

> [!atencao] Confiar no tipo do arquivo
>
> O navegador diz `video/mp4` porque o nome termina em `.mp4`. Um arquivo qualquer renomeado passa. O primeiro programa a **abrir** o conteúdo é o MediaConvert, isolado, e se não for um vídeo ele recusa. Nunca devolva ao público o arquivo original como chegou.
