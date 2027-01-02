> [!definicao]
>
> O CloudFront pode exigir uma **assinatura** antes de entregar. A sua API, que sabe quem comprou, escreve uma regra ("a pasta da aula 7, até 16h"), assina com uma **chave privada**, e o navegador a leva em **cookies**.

> [!analogia] O carimbo na mão
>
> No baile, a bilheteria confere o ingresso uma vez e **carimba a mão**. Na porta, no bar e no palco, cada segurança só olha o carimbo; ninguém liga para a bilheteria. O carimbo tem a data de hoje e o nome do salão. Contar ao amigo onde fica a festa não carimba a mão dele.

```animacao
carimbo-na-mao-aws
```

## Por que cookies

| | Endereço assinado | Cookies assinados |
|---|---|---|
| Serve para | um arquivo: um PDF, uma foto | muitos arquivos de uma pasta |
| No HLS | o índice precisaria ser reescrito com um endereço por pedaço | o índice fica como está |
| Exige | nada | vídeo em um subdomínio do mesmo site |

Uma aula de 30 minutos tem 300 pedaços por qualidade. O cookie vai junto em cada pedido sem o tocador saber.

## Assinar

```js api/liberar.js
// o CloudFront troca três letras do base64, porque + = / têm outro sentido em cookies e endereços
const paraCookie = (b) => b.toString("base64").replace(/[+=/]/g, (c) => ({ "+": "-", "=": "_", "/": "~" })[c]);

/** Cookies que abrem só a pasta deste vídeo, por quatro horas. */
export function liberar({ video, chavePrivada, idDaChave, agora = Date.now() }) {
  const vence = Math.floor(agora / 1000) + 4 * 3600;
  const regra = JSON.stringify({
    Statement: [{
      Resource: `https://videos.quitanda.example/v/${video}/*`,
      Condition: { DateLessThan: { "AWS:EpochTime": vence } },
    }],
  });
  const assinatura = createSign("RSA-SHA256").update(regra).sign(chavePrivada);
  const para = `Domain=quitanda.example; Path=/v/${video}/; Max-Age=14400; Secure; HttpOnly; SameSite=Lax`;
  return [
    `CloudFront-Policy=${paraCookie(Buffer.from(regra))}; ${para}`,
    `CloudFront-Signature=${paraCookie(assinatura)}; ${para}`,
    `CloudFront-Key-Pair-Id=${idDaChave}; ${para}`,
    `CloudFront-Hash-Algorithm=SHA256; ${para}`,
  ];
}
```

Quem chama `liberar` primeiro confere a compra no banco. Sem essa pergunta, tudo abaixo é enfeite.

Há três limites na regra: **esta** aula, por **quatro horas**, e com cookies que só viajam para aquela pasta. Uma aula por vez mantém os cookies pequenos e impede que um pagamento abra o curso todo.

`HttpOnly` esconde do JavaScript da página, e `Secure` só deixa viajar por HTTPS.

## O que está assinado não muda

```text Cookies feitos com uma chave de teste, e duas tentativas de alterar
CloudFront-Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly92…
CloudFront-Signature=f61LWucgwluRRkc~zCthOrxfE4t…
CloudFront-Key-Pair-Id=K2EXEMPLO
CloudFront-Hash-Algorithm=SHA256

regra original:           aceita
trocando aula-7 por 8:    recusada
esticando o prazo:        recusada
```

A regra viaja **aberta**: qualquer um decodifica e lê. O que ninguém consegue é trocar `aula-7` por `aula-8` e manter a assinatura válida. Ela foi feita com a chave privada, que está no [Secrets Manager](/conceitos/aws-secrets-manager). O CloudFront tem a pública.

O `CloudFront-Hash-Algorithm` é novo, de abril de 2026. Sem ele, o CloudFront supõe SHA-1, um resumo antigo que muitas auditorias recusam.

## A porta

```hcl infra/entrega.tf
resource "aws_cloudfront_public_key" "aulas" {
  name        = "quitanda-aulas-2027-01"
  encoded_key = var.chave_publica
}

resource "aws_cloudfront_key_group" "aulas" {
  name  = "quitanda-aulas"
  items = [aws_cloudfront_public_key.aulas.id]
}

default_cache_behavior {
  target_origin_id           = "prontos"
  viewer_protocol_policy     = "https-only"
  allowed_methods            = ["GET", "HEAD", "OPTIONS"]
  cached_methods             = ["GET", "HEAD"]
  cache_policy_id            = "658327ea-f89d-4fab-a63d-7e88639e58f6" # CachingOptimized
  origin_request_policy_id   = "88a5eaf4-2fd4-4709-b370-b4c650ea3fcf" # CORS-S3Origin
  response_headers_policy_id = aws_cloudfront_response_headers_policy.aulas.id
  trusted_key_groups         = [aws_cloudfront_key_group.aulas.id] # sem cookie assinado, 403
}

# o tocador roda em app.quitanda.example e precisa mandar os cookies para cá
resource "aws_cloudfront_response_headers_policy" "aulas" {
  name = "quitanda-aulas"
  cors_config {
    origin_override                  = true
    access_control_allow_credentials = true
    access_control_allow_origins { items = ["https://app.quitanda.example"] }
    access_control_allow_methods { items = ["GET", "HEAD"] }
    access_control_allow_headers { items = ["Range"] }
  }
}
```

`trusted_key_groups` liga a exigência. O grupo aceita mais de uma chave: para trocar, ponha a nova **ao lado** da antiga, passe a assinar com a nova, espere as quatro horas e retire a antiga.

O cache não muda por pessoa. O pedaço 42 da aula 7 é guardado uma vez e serve aos 2 mil alunos, cada um com o seu cookie. O CloudFront confere a assinatura **antes** de olhar o cache.

O tocador roda em `app.quitanda.example` e busca em `videos.quitanda.example`. Para os cookies irem junto, ele precisa de `withCredentials`, e a resposta precisa citar o site exato. Com `*` no lugar do site, o navegador recusa.

```js No tocador, com hls.js
const hls = new Hls({ xhrSetup: (pedido) => { pedido.withCredentials = true; } });
hls.loadSource("https://videos.quitanda.example/v/aula-7/aula.m3u8");
hls.attachMedia(document.querySelector("video"));
```

## Os 403 e o que dizem

O corpo da resposta traz um código. Os três mais comuns, pela documentação:

| Código | Significa |
|---|---|
| `MissingKey` | o cookie não chegou: domínio, `Path`, `withCredentials` ou HTTP |
| `AccessDenied` | chegou e não vale: venceu, outra pasta, ou a origem recusou |
| `InvalidKey` | o número da chave não está no grupo |

`AccessDenied` também aparece para um arquivo que **não existe**, porque o bucket não conta a diferença a quem não pode listar.

## Até onde a proteção vai

- **Endereço no grupo da família**: não abre.
- **Cookie copiado junto**: abre até vencer. Encurte o prazo e renove com o tocador aberto.
- **Mesma conta em dez aparelhos**: conte as sessões na API, ao liberar.
- **Gravar a tela**: cookie nenhum impede. Filmes de estúdio usam **DRM**, que encripta até a tela e custa licença. Para um curso, o nome do aluno em letra discreta sobre o vídeo desanima mais, e por menos.

## Desmontar

Desligue a distribuição e espere ela sair do ar. Depois esvazie os buckets, inclusive as versões, e rode `terraform destroy`. Os originais no Glacier têm permanência mínima de 90 dias: apagar antes cobra o que faltava.

O próximo projeto é [a fila de trabalhos pesados](/conceitos/workers-na-aws-o-caso).

> [!atencao] Esconder no lugar de proteger
>
> Nome de arquivo sorteado e comprido não é proteção. Ele aparece na aba de rede do navegador, no histórico e no primeiro print enviado ao suporte. A pergunta "esta pessoa pode?" precisa ser feita a cada pedido, e é isso que a assinatura faz.
