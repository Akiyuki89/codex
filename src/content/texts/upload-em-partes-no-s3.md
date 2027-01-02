> [!definicao]
>
> O **upload em partes** (*multipart upload*) divide um arquivo em pedaços, envia vários ao mesmo tempo e pede ao S3 que os junte no fim. Um objeto só aparece no bucket quando a junção termina: até lá, ninguém vê um arquivo pela metade.

> [!analogia] As compras em sacolas
>
> Trazer a compra do mês em **uma caixa** só exige força, e se ela cair na escada você volta ao mercado. Em **sacolas**, três pessoas sobem juntas. Uma rasgou? Busca-se aquela. Na cozinha alguém confere: sacola 1, 2, 3, está completo. Sacola esquecida no corredor fica lá, estragando, até alguém lembrar.

```animacao
compra-em-sacolas-aws
```

## Os limites

| | |
| --- | --- |
| Objeto inteiro | até 50 TB (48,8 TiB) |
| Envio em um pedido só | até 5 GB |
| Número de partes | até 10.000 |
| Tamanho da parte | 5 MiB a 5 GiB (a última pode ser menor) |

A conta que sai daí: partes de 8 MiB param em 80 GB. Arquivo maior pede parte maior.

```py partes.py
MIB, GIB, TIB = 2**20, 2**30, 2**40
for nome, tamanho in [("vídeo de 2 GiB", 2*GIB), ("backup de 500 GiB", 500*GIB), ("acervo de 40 TiB", 40*TIB)]:
    minima = max(8*MIB, -(-tamanho // 10_000))            # cabe em 10.000 partes?
    parte = -(-minima // MIB) * MIB                       # arredonda para MiB inteiro
    print(f"{nome:<18} partes de {parte//MIB:>5} MiB, {-(-tamanho//parte):>6} partes")
```

O resultado:

```text saída
vídeo de 2 GiB     partes de     8 MiB,    256 partes
backup de 500 GiB  partes de    52 MiB,   9847 partes
acervo de 40 TiB   partes de  4195 MiB,   9999 partes
```

## O que acontece por baixo

O `aws s3 cp` divide sozinho. Para ver cada passo, vamos à mão, com um arquivo de 12 MiB cortado em partes de 5:

```bash passo.sh
head -c 12582912 /dev/urandom > video.mp4
split -b 5M -d -a 1 video.mp4 parte.                       # parte.0, parte.1, parte.2

ID=$(aws s3api create-multipart-upload --bucket quitanda-videos --key video.mp4 \
  --query UploadId --output text)

for n in 1 2 3; do                                         # aqui, uma de cada vez
  aws s3api upload-part --bucket quitanda-videos --key video.mp4 --upload-id $ID \
    --part-number $n --body parte.$((n-1)) --query ETag --output text
done

echo "--- na lista comum: $(aws s3 ls s3://quitanda-videos/ | wc -l) arquivos"
echo "--- envios abertos:"
aws s3api list-multipart-uploads --bucket quitanda-videos --query 'Uploads[].Key' --output text

aws s3api list-parts --bucket quitanda-videos --key video.mp4 --upload-id $ID \
  --query '{Parts: Parts[].{PartNumber:PartNumber,ETag:ETag}}' > partes.json
aws s3api complete-multipart-upload --bucket quitanda-videos --key video.mp4 \
  --upload-id $ID --multipart-upload file://partes.json --query ETag
aws s3 ls s3://quitanda-videos/ --human-readable | awk '{print $3, $4, $5}'
```

```text saída

aws: [ERROR]: argument of type 'NoneType' is not a container or iterable
"9b73ae9f5033165fc30dc08d50b9bb00"
"cd8c43b137ce366469784a16cb947918"
"f94ee7e6760ca65ed460fd6c81f05558"
--- na lista comum: 1 arquivos
--- envios abertos:
video.mp4	x	x
"\"0fb970ed1d8a946c8ee875d01f834144-3\""
12.0 MiB video.mp4
```

(De um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack): os códigos mudam a cada vez.)

Leia o meio. As três partes estavam no S3, e a lista comum dizia **zero** arquivos. Guarde isso para a hora da fatura.

## O ETag com traço

O código final termina em `-3`: foram três partes. Em envio simples sem chave KMS, o ETag é o MD5 do arquivo. Em partes, é o **MD5 dos MD5**:

```py etag.py
import hashlib
dados = open("original.mp4", "rb").read(); parte = 5 * 2**20
md5 = [hashlib.md5(dados[i:i+parte]).digest() for i in range(0, len(dados), parte)]
print("MD5 do arquivo:", hashlib.md5(dados).hexdigest())
print("ETag esperado: ", f"{hashlib.md5(b''.join(md5)).hexdigest()}-{len(md5)}")
```

O resultado:

```text saída
MD5 do arquivo: 329b84326d41b40b7bcb9d7484b1cb44
ETag esperado:  0fb970ed1d8a946c8ee875d01f834144-3
```

Por isso, comparar o ETag com o MD5 do arquivo local dá diferente, e não quer dizer arquivo corrompido. Para conferir de verdade, use as somas de verificação do S3. Os SDKs atuais mandam uma em cada envio, e a CRC-64/NVME cobre o arquivo inteiro.

## Parte pequena demais

```text Duas partes de 1.000 bytes

aws: [ERROR]: An error occurred (EntityTooSmall) when calling the CompleteMultipartUpload operation: Your proposed upload is smaller than the minimum allowed size
```

O erro só aparece **na junção**, depois de tudo enviado. Só a última parte pode ter menos de 5 MiB.

## No código

Ninguém escreve o laço à mão. O SDK tem um ajudante:

```js
import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { createReadStream } from "node:fs";

const envio = new Upload({
  client: new S3Client({ region: "sa-east-1" }),
  params: { Bucket: "quitanda-videos", Key: "video.mp4", Body: createReadStream("video.mp4") },
  partSize: 16 * 1024 * 1024,
  queueSize: 4,                 // partes ao mesmo tempo
});
envio.on("httpUploadProgress", (p) => console.log(p.loaded));
await envio.done();
```

Memória usada: mais ou menos `partSize × queueSize`, aqui 64 MB. Em uma Lambda de 128 MB, isso importa. E em linha de comando:

```bash
aws configure set default.s3.multipart_chunksize 64MB
aws configure set default.s3.max_concurrent_requests 20
```

Para o **navegador** enviar em partes, com um link assinado para cada uma e retomada depois que a rede cai, veja o [projeto de vídeo](/conceitos/video-na-aws-envio-de-arquivos-grandes).

## O corredor cheio de sacolas

O envio que não termina deixa as partes guardadas, **cobradas** e fora da lista comum. Há buckets com mais lixo assim do que arquivos. Uma regra resolve para sempre:

```json abandonados.json
{
  "Rules": [{
    "ID": "envios-abandonados", "Status": "Enabled", "Filter": {},
    "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 7 }
  }]
}
```

```bash
aws s3api put-bucket-lifecycle-configuration --bucket quitanda-videos \
  --lifecycle-configuration file://abandonados.json
```

O [Storage Lens](/conceitos/inventario-storage-lens-e-operacoes-em-lote-no-s3) mostra quantos bytes estão nessa situação na conta toda.

## Quando vale

```ramos
Qual o tamanho?
Menos de 16 MB -> Um envio simples
Entre 16 e 100 MB -> Simples; em partes, se a rede é ruim
Mais de 100 MB -> Em partes
Mais de 5 GB -> Só em partes
Milhares de arquivos pequenos -> Não é isto: envie vários ao mesmo tempo
```

Cada parte é um pedido pago. Um arquivo de 1 GB em partes de 5 MiB são perto de 200 pedidos, e em partes de 64 MiB são 16.

> [!atencao] Distância manda
>
> Partes em paralelo ajudam quando o gargalo é a **distância**, não a sua internet. Se o escritório sobe 50 Mb/s, quatro partes juntas dividem os mesmos 50. Para clientes longe da região, o *Transfer Acceleration* faz o envio entrar pelo ponto da AWS mais perto deles, com custo por GB.
