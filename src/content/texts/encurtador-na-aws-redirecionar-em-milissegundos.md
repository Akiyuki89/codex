> [!definicao]
>
> **Redirecionar** é responder "vá para lá", com o código 302 e um endereço. O trabalho é mínimo. O que demora é a **viagem**, e por isso a resposta precisa morar perto de quem clica.

> [!analogia] O porteiro, o síndico e a administradora
>
> "Onde é o salão de festas?" O **porteiro** sabe as perguntas do dia e responde sem se levantar. O que ele ouviu há um minuto, repete de cabeça. Só o que é raro vai para a **administradora**, do outro lado da cidade. Perguntar tudo a ela daria a mesma resposta, com uma hora de atraso.

```animacao
porteiro-que-sabe-aws
```

## Camada 1: a campanha mora na borda

Os links impressos são poucos e muito usados. Eles ficam em um **KeyValueStore**, uma tabela pequena copiada para todos os pontos de presença:

```js borda/ir.js
import cf from "cloudfront";

const campanhas = cf.kvs(); // guardado nos próprios pontos de presença

async function handler(event) {
  const codigo = event.request.uri.slice(1);
  try {
    const destino = await campanhas.get(codigo);
    return {
      statusCode: 302,
      statusDescription: "Found",
      headers: { location: { value: destino }, "cache-control": { value: "public, max-age=60" } },
    };
  } catch (_) {
    return event.request; // não é de campanha: segue para o cache e, se preciso, para a Lambda
  }
}
```

```text A função, rodada no Node com dois caminhos
/natal    302 → https://quitanda.example/natal
/x7KpQ2a  segue para a origem
```

O `catch` não trata um defeito: é o caminho normal de quem não é campanha.

Os limites explicam o que cabe aqui. A função tem até **10 KB** e não fala com a internet. A loja tem até **5 MB**, com chaves de 512 bytes e valores de 1 KB. Com 120 bytes por link, são cerca de 40 mil. Para todos os links da empresa, não serve; para as campanhas, sobra.

Gravar na loja usa uma API própria:

```bash
aws cloudfront-keyvaluestore describe-key-value-store --kvs-arn $LOJA --query ETag
aws cloudfront-keyvaluestore put-key --kvs-arn $LOJA --if-match $ETAG \
  --key natal --value https://quitanda.example/natal
```

O `ETag` evita que duas pessoas gravem por cima uma da outra. A mudança leva alguns segundos para chegar a todos os lugares.

## Camada 2: o cache

O que não é campanha segue para o cache. A chave usa **só o caminho**:

```hcl infra/borda.tf
resource "aws_cloudfront_cache_policy" "links" {
  name        = "quitanda-links"
  min_ttl     = 0
  default_ttl = 60
  max_ttl     = 300
  parameters_in_cache_key_and_forwarded_to_origin { # só o caminho: ?utm=… não cria outra cópia
    cookies_config { cookie_behavior = "none" }
    headers_config { header_behavior = "none" }
    query_strings_config { query_string_behavior = "none" }
  }
}
```

Cada aplicativo de mensagens gruda um pedaço no fim do endereço, como `?fbclid=…`, diferente para cada pessoa. Se ele entrasse na chave, nenhum clique aproveitaria o anterior.

## Camada 3: a Lambda

```py ir.py
def ir(evento, _):
    codigo = evento["rawPath"].strip("/")
    item = tabela.get_item(Key={"codigo": codigo}).get("Item")
    if not item or item.get("bloqueado") or item.get("vence", float("inf")) < time.time():
        return responder(404, {"cache-control": "public, max-age=30", "content-type": "text/plain; charset=utf-8"}, "Este link não existe ou venceu.")
    return responder(302, {"location": item["destino"], "cache-control": "public, max-age=60", "referrer-policy": "strict-origin-when-cross-origin"})

def responder(codigo, cabecalhos, corpo=""):
    return {"statusCode": codigo, "headers": cabecalhos, "body": corpo}
```

O resultado:

```text saída
/natal       302 https://quitanda.example/natal | public, max-age=60
/nao-existe  404 Este link não existe ou venceu. | public, max-age=30
/natal       404 depois de bloquear
```

O **404 também vai para o cache**, por 30 segundos. Um robô testando códigos inventados bate na borda, e não na sua tabela. Link vencido, bloqueado ou inexistente dá a mesma resposta: quem está adivinhando não aprende nada.

`referrer-policy` esconde do destino o caminho de onde a pessoa veio.

## Trancar a porta dos fundos

A Lambda tem um endereço próprio. Aberto, permitiria pular o CloudFront, o cache e a contagem.

```hcl infra/borda.tf
# a Lambda ganha um endereço, e só esta distribuição consegue chamar
resource "aws_lambda_function_url" "ir" {
  function_name      = aws_lambda_function.f["ir"].function_name
  authorization_type = "AWS_IAM"
}

resource "aws_lambda_permission" "cloudfront" {
  for_each      = toset(["lambda:InvokeFunctionUrl", "lambda:InvokeFunction"])
  function_name = aws_lambda_function.f["ir"].function_name
  action        = each.key
  principal     = "cloudfront.amazonaws.com"
  source_arn    = aws_cloudfront_distribution.links.arn
}

resource "aws_cloudfront_origin_access_control" "links" {
  name                              = "quitanda-links"
  origin_access_control_origin_type = "lambda"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}
```

Com `AWS_IAM` e o controle de acesso de origem, o CloudFront **assina** cada pedido, e a Lambda recusa os outros. Desde outubro de 2025 são necessárias as **duas** permissões, `InvokeFunctionUrl` e `InvokeFunction`. Com uma só, a resposta é 403.

## Quanto cada camada demora

Não medimos: depende de onde está a pessoa. A ordem de grandeza vem da distância. Um ponto de presença na mesma cidade responde em poucos milésimos. De Manaus a São Paulo, a luz na fibra leva dezenas de milésimos para ir e voltar, e isso antes de a Lambda acordar.

Na sua conta, olhe no relatório do CloudFront a **taxa de acerto** do cache e o tempo por país.

A seguir, [contar os cliques](/conceitos/encurtador-na-aws-contar-cliques-sem-travar).

> [!atencao] 301 por engano
>
> "Movido para sempre" é levado a sério: o navegador guarda e nunca mais pergunta. Descobriu que o destino estava errado? Quem já clicou continua indo ao lugar errado, mesmo com o link corrigido. Em um encurtador, sempre 302.
