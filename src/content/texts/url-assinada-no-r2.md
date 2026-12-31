> [!definicao]
>
> Uma **URL assinada** é um endereço com **permissão embutida**. O seu Worker escolhe a ação (enviar ou baixar), o nome do arquivo e o prazo, e assina com uma chave secreta. O navegador usa o endereço e fala **direto com o R2**. Passado o prazo, o endereço morre.

> [!analogia] O vale com carimbo
>
> A gerente escreve: "vale um bolo de chocolate, até as 18h", e carimba. O balconista não conhece você, mas **conhece o carimbo**. Se você rabiscar "dois bolos", o carimbo não confere. E quem achar o vale no chão come o seu bolo.

```animacao
vale-com-carimbo-cloudflare
```

## O caminho

**Enviar sem passar pelo Worker**

```fluxo
O navegador pede ao Worker: quero enviar uma foto
O Worker confere quem é, o tipo e o tamanho
O Worker assina uma URL que vale 5 minutos e a devolve
O navegador faz PUT do arquivo nessa URL, direto no R2
O navegador avisa o Worker que terminou, e o Worker confere e anota
```

## O Worker que assina

O binding do R2 não sabe assinar. Quem assina é uma biblioteca pequena, a `aws4fetch`, no mesmo padrão do S3:

```js index.js
import { AwsClient } from "aws4fetch";

const TIPOS = { "image/jpeg": "jpg", "image/png": "png" };

export default {
  async fetch(request, env) {
    const { tipo } = await request.json();
    if (!TIPOS[tipo]) return Response.json({ erro: "tipo não aceito" }, { status: 415 });

    const r2 = new AwsClient({ accessKeyId: env.R2_ID, secretAccessKey: env.R2_SEGREDO, service: "s3", region: "auto" });
    const chave = `entrada/${crypto.randomUUID()}.${TIPOS[tipo]}`;
    const url = new URL(`${env.R2_ENDERECO}/album/${chave}`);
    url.searchParams.set("X-Amz-Expires", env.VALIDADE);                       // em segundos

    const assinado = await r2.sign(new Request(url, { method: "PUT", headers: { "content-type": tipo } }), {
      aws: { signQuery: true, allHeaders: true },                              // o tipo entra na assinatura
    });
    return Response.json({ chave, url: assinado.url });
  },
};
```

Em produção, `R2_ENDERECO` é `https://NUMERO-DA-CONTA.r2.cloudflarestorage.com`, e as chaves são [segredos](/conceitos/variaveis-e-segredos-em-workers). No computador, o Wrangler oferece um **R2 local que entende o mesmo protocolo**, com chaves inventadas:

```json wrangler.jsonc
{
  "name": "assinador",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "vars": {
    "R2_ENDERECO": "http://127.0.0.1:5300/cdn-cgi/local/r2/s3",
    "R2_ID": "id-de-mentira",
    "R2_SEGREDO": "segredo-de-mentira",
    "VALIDADE": "3"
  },
  "r2_buckets": [
    {
      "binding": "ALBUM",
      "bucket_name": "album",
      "local_dev": {
        "experimental_s3_credentials": { "accessKeyId": "id-de-mentira", "secretAccessKey": "segredo-de-mentira" }
      }
    }
  ]
}
```

O prazo é de **3 segundos** só para dar tempo de ver o endereço vencer.

```text pedir a URL e usá-la de quatro jeitos
http://127.0.0.1:5300/cdn-cgi/local/r2/s3/album/entrada/....png
   X-Amz-Expires=3
   X-Amz-Date=...
   X-Amz-Algorithm=AWS4-HMAC-SHA256
   X-Amz-Credential=id-de-mentira...
   X-Amz-SignedHeaders=content-type%3Bhost
   X-Amz-Signature=19f3ce23...

PUT certo:               200
outro nome de arquivo:   403
outro tipo:              403
depois do prazo:         403
```

Só o primeiro passou. O nome, o tipo e o prazo fazem parte da conta que gerou a assinatura.

## No navegador

```js trecho do front
const { chave, url } = await (await fetch("/api/assinar", {
  method: "POST", body: JSON.stringify({ tipo: arquivo.type }),
})).json();

const r = await fetch(url, { method: "PUT", headers: { "content-type": arquivo.type }, body: arquivo });
if (!r.ok) throw new Error("o envio falhou");
await fetch("/api/enviado", { method: "POST", body: JSON.stringify({ chave }) });
```

O R2 é **outro endereço**, então o navegador exige permissão de [CORS](/conceitos/same-origin-policy-e-cors) no balde. Este é o formato que as páginas da documentação de dezembro de 2026 mostram no painel:

```json cors.json
[
  {
    "AllowedOrigins": ["https://exemplo.com.br"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["Content-Type"],
    "MaxAgeSeconds": 3600
  }
]
```

Sem isso, o `curl` funciona e o site falha, com um erro de CORS no console.

## Regras para dormir em paz

| Regra | Por quê |
| --- | --- |
| Prazo curto: 5 minutos para enviar | O endereço vaza em registro e em conversa |
| O nome é escolhido pelo Worker | Senão alguém troca o arquivo de outra pessoa |
| Pasta `entrada/` separada | Só vai para `fotos/` depois de conferido |
| Chave com permissão só naquele balde | Se vazar, o estrago é menor |

O prazo máximo é de **7 dias**.

> [!nao] O tamanho não está garantido
>
> A assinatura acima não limita os bytes. Depois do envio, use `env.ALBUM.head(chave)` no Worker, veja o `size` e apague o que passou do combinado. Uma [regra de ciclo de vida](/conceitos/ciclo-de-vida-no-r2) limpa o que ficou esquecido em `entrada/`.

> [!atencao] Não dá para cancelar uma URL
>
> Depois de assinada, ela vale até o prazo. O único jeito de matar antes é **trocar a chave de acesso**, e aí todas as outras morrem junto. Prefira prazo curto a prazo longo com arrependimento.
