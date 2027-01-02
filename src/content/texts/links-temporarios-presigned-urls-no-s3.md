> [!definicao]
>
> Uma **presigned URL** (endereço pré-assinado) é um link comum do S3 com uma **assinatura** e um prazo no fim. Ela deixa alguém sem conta na AWS baixar, ou enviar, **um** arquivo de um bucket privado, por um tempo curto.

> [!analogia] O convite com hora
>
> A festa é fechada. Você dá a um amigo um convite escrito à mão: "deixe entrar no **salão 2**, até as **22h**", e **assina**. O porteiro não liga para você: confere a letra e o relógio. Às 22h05 o convite vira papel. Se ele riscar "salão 2" e escrever "cofre", a assinatura não bate. E, se o convite cair na rua, **quem achar entra**.

```animacao
convite-com-hora-aws
```

## Gerar

Na linha de comando, com prazo em segundos:

```bash
aws s3 presign s3://quitanda-arquivos/notas/881.pdf --expires-in 300
```

No servidor, em JavaScript:

```js link.mjs
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({ region: "sa-east-1" });

export function linkDaNota(pedido, usuario) {
  if (pedido.clienteId !== usuario.id) throw new Error("este pedido não é seu");
  const comando = new GetObjectCommand({
    Bucket: "quitanda-arquivos",
    Key: `notas/${pedido.id}.pdf`,
    ResponseContentDisposition: `attachment; filename="nota-${pedido.id}.pdf"`,
  });
  return getSignedUrl(s3, comando, { expiresIn: 300 });
}
```

A linha mais importante é o `if`. O S3 não sabe quem é o cliente: **quem confere é você**, antes de assinar. O nome do arquivo sai do pedido, e nunca do que o navegador mandou.

## O que há dentro do link

Um link gerado com uma chave de mentira, uma parte por linha:

```text Anatomia
https://quitanda-arquivos.s3.sa-east-1.amazonaws.com/notas/881.pdf
  ?X-Amz-Algorithm=AWS4-HMAC-SHA256
  &X-Amz-Credential=ASIAEXEMPLODOLIVRO%2F20270102%2Fsa-east-1%2Fs3%2Faws4_request
  &X-Amz-Date=20270102T074051Z
  &X-Amz-Expires=300
  &X-Amz-SignedHeaders=host
  &X-Amz-Signature=813c24ce1e9bb76371a47638...
```

- `Credential`: **quem** assinou (só a parte pública da chave), o dia, a região e o serviço.
- `Date` e `Expires`: quando foi feito, e por quantos segundos vale.
- `Signature`: uma conta ([HMAC](/conceitos/hmac-provar-quem-escreveu)) com tudo o que está antes, mais a parte secreta.

## Nenhum pedido vai à AWS

A assinatura sai de uma conta que dá para refazer em poucas linhas:

```py assina.py
import hashlib, hmac, sys
from urllib.parse import urlparse

SEGREDO = "segredo-de-exemplo"

def assina(url):
    u = urlparse(url)
    consulta = "&".join(sorted(p for p in u.query.split("&") if "X-Amz-Signature" not in p))
    p = dict(x.split("=", 1) for x in consulta.split("&"))
    _, dia, regiao, servico, fim = p["X-Amz-Credential"].split("%2F")

    pedido = f"GET\n{u.path}\n{consulta}\nhost:{u.netloc}\n\nhost\nUNSIGNED-PAYLOAD"
    texto = "\n".join(["AWS4-HMAC-SHA256", p["X-Amz-Date"], f"{dia}/{regiao}/{servico}/{fim}",
                       hashlib.sha256(pedido.encode()).hexdigest()])
    chave = ("AWS4" + SEGREDO).encode()
    for parte in (dia, regiao, servico, fim):
        chave = hmac.new(chave, parte.encode(), "sha256").digest()
    return hmac.new(chave, texto.encode(), "sha256").hexdigest()

def confere(nome, url):
    veio = url.split("X-Amz-Signature=")[1]
    print(f"{nome:<22}", "confere" if hmac.compare_digest(assina(url), veio) else "NÃO confere")

url = open("url.txt").read().strip()
confere("link original", url)
confere("outro arquivo", url.replace("881.pdf", "882.pdf"))
confere("prazo esticado", url.replace("Expires=300", "Expires=604800"))
```

O resultado:

```text saída
link original          confere
outro arquivo          NÃO confere
prazo esticado         NÃO confere
```

O código recalculou a mesma assinatura que o SDK da AWS gerou, sem rede. É o que o S3 faz do lado dele. E fica claro por que ninguém estica o prazo: o número faz parte do que foi assinado.

(Duas consequências. Gerar milhares de links não custa nada. E o SDK gera link até para **arquivo que não existe**: o 404 só aparece na hora de abrir.)

## Enviar direto

O caminho inverso evita que um vídeo de 500 MB passe pelo seu servidor:

**Foto enviada pelo cliente**

```fluxo
Navegador | pede: quero enviar uma foto
Servidor | confere o login, inventa o nome e assina um PUT
Navegador | envia o arquivo direto ao S3
Servidor | confere o que chegou e grava no banco
```

```js
import { PutObjectCommand } from "@aws-sdk/client-s3";

const Key = `recebidas/${crypto.randomUUID()}.jpg`;
const url = await getSignedUrl(s3, new PutObjectCommand({
  Bucket: "quitanda-arquivos", Key, ContentType: "image/jpeg",
}), { expiresIn: 120, signableHeaders: new Set(["content-type"]) });

// no navegador
await fetch(url, { method: "PUT", body: arquivo, headers: { "Content-Type": "image/jpeg" } });
```

Um `PUT` assinado **não limita o tamanho**. Para impor um máximo, use o formulário assinado (*presigned POST*), explicado em [entregar arquivos direto no S3](/conceitos/entregar-arquivos-direto-no-s3). E o navegador só consegue se o bucket tiver [CORS](/conceitos/cors-com-s3-cloudfront-e-api-gateway) para o seu site.

Se já houver um objeto com aquele nome, ele é **substituído**. Por isso o nome é inventado pelo servidor.

## Quanto tempo vale

| Quem assinou | Máximo |
| --- | --- |
| Console do S3 | 12 horas |
| Usuário do IAM, por SDK ou linha de comando | 7 dias |
| Papel (Lambda, ECS, EC2) | até a credencial do papel vencer |

A última linha causa o mistério mais comum: "coloquei 7 dias e o link morreu em poucas horas". Dentro da AWS, o programa usa um [papel](/conceitos/aws-sts), e a credencial dele se renova sozinha. O link assinado com a anterior **morre com ela**. Precisa de dias? Mande ao cliente um link do **seu site**, que confere o login e cria um link novo de 5 minutos a cada clique.

O prazo é conferido no início. Um download que começou antes termina, mesmo passando da hora.

## Não abre

```ramos
O que diz o XML?
"Request has expired" -> Passou do prazo, ou o relógio do servidor está errado
SignatureDoesNotMatch -> O método é outro (GET e PUT), mudou o Content-Type, ou o link foi alterado
AccessDenied -> Quem assinou não tem a permissão
ExpiredToken -> O papel que assinou já trocou de credencial
Erro de CORS no navegador -> O link está certo; falta a regra no bucket
```

> [!atencao] O link é a chave
>
> Ele vai parar no histórico do navegador, no registro do proxy e no grupo da família. Use prazos de **minutos**, não grave links no banco nem nos logs, e assine com um papel que só lê aquele prefixo. Não há como cancelar um link só: seria preciso derrubar a credencial que o assinou.
