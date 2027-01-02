> [!definicao]
>
> O navegador não deixa uma página ler respostas de **outro endereço**, a menos que esse endereço autorize. A autorização é um cabeçalho, `Access-Control-Allow-Origin`. **CORS** é o nome desse acordo. Na AWS, o cabeçalho pode faltar na origem, ser apagado no caminho ou ficar preso em um cache.

> [!analogia] O bilhete do colégio
>
> A criança só sai com outra pessoa se houver um **bilhete assinado** com o nome dela. A tia chega, a professora gosta dela, e mesmo assim não libera: sem bilhete, não. Se o nome está com uma letra diferente, também não. E se a secretaria **arquivou** uma cópia sem assinatura, todo mundo recebe a cópia ruim.

```animacao
bilhete-do-colegio-aws
```

## O sintoma

```text no console do navegador
Access to fetch at 'https://fotos.quitanda.example/cesta.jpg' from origin
'https://loja.quitanda.example' has been blocked by CORS policy: No
'Access-Control-Allow-Origin' header is present on the requested resource.
```

No `curl`, a mesma URL responde 200. Os dois estão certos. A regra é do **navegador**, para proteger quem está logado em outros sites. O `curl` não tem isso. O [artigo sobre CORS](/conceitos/cors-visto-pelo-navegador) conta a parte do navegador; aqui fica a parte da AWS.

## S3: a regra do bucket

```json cors.json
{
  "CORSRules": [
    {
      "AllowedOrigins": ["https://loja.quitanda.example"],
      "AllowedMethods": ["GET"],
      "AllowedHeaders": ["content-type"],
      "MaxAgeSeconds": 3600
    }
  ]
}
```

Antes de certos pedidos, o navegador manda uma **pergunta prévia** (*preflight*), com o método `OPTIONS`. Em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), fazemos a mesma pergunta de quatro jeitos:

```bash perguntas.sh
. ./.f     # o endereço do bucket
pergunta() {
  printf '%-32s %-4s ' "$1" "$2"
  curl -s -i -X OPTIONS "$FOTOS/cesta.jpg" -H "Origin: $1" -H "Access-Control-Request-Method: $2" |
    tr -d '\r' | awk 'NR==1 {s=$2} /^Access-Control-Allow-Origin/ {o=$2} END {print s, (o ? "liberado para " o : "sem cabeçalho")}'
}
pergunta https://loja.quitanda.example  GET
pergunta https://loja.quitanda.example/ GET
pergunta http://loja.quitanda.example   GET
pergunta https://loja.quitanda.example  PUT
```

```py cache.py
import re, urllib.request

endereco = re.search(r"FOTOS=(\S+)", open(".f").read())[1] + "/cesta.jpg"
LOJA = "https://loja.quitanda.example"

def visita(guardado, chave, origem):
    if chave not in guardado:                                        # não está no cache: vai ao S3
        pedido = urllib.request.Request(endereco, headers={"Origin": origem} if origem else {})
        guardado[chave] = urllib.request.urlopen(pedido).headers.get("Access-Control-Allow-Origin")
    return "liberado" if guardado[chave] == LOJA else "BLOQUEADO"

print("cache só pelo caminho")
g = {}
visita(g, "/cesta.jpg", None)                                        # alguém abre a foto direto, sem Origin
print("  a loja pede a mesma foto:", visita(g, "/cesta.jpg", LOJA))

print("cache pelo caminho e pela origem")
g = {}
visita(g, ("/cesta.jpg", None), None)
print("  a loja pede a mesma foto:", visita(g, ("/cesta.jpg", LOJA), LOJA))
```

```text saída
https://loja.quitanda.example    GET  200 liberado para https://loja.quitanda.example
https://loja.quitanda.example/   GET  403 sem cabeçalho
http://loja.quitanda.example     GET  403 sem cabeçalho
https://loja.quitanda.example    PUT  403 sem cabeçalho
```

Só a primeira passa. Uma **barra no fim** ou um `http` no lugar de `https` já é outra origem. O erro da barra é dos mais comuns, porque ela vem junto quando se copia o endereço do navegador.

Falta mais uma: se o seu código lê um cabeçalho da resposta, como o `ETag`, liste-o em `ExposeHeaders`.

## CloudFront: o cabeçalho preso no cache

Este é o que enlouquece: funciona para uns, falha para outros, e volta ao normal sozinho.

O S3 só manda o cabeçalho de CORS quando o pedido traz `Origin`. Alguém abre a foto direto, sem `Origin`. O CloudFront guarda essa resposta, **sem o cabeçalho**. Depois a loja pede a mesma foto e recebe a cópia guardada. Imitamos o cache com um dicionário, buscando no S3 do emulador:

```text saída do cache.py
cache só pelo caminho
  a loja pede a mesma foto: BLOQUEADO
cache pelo caminho e pela origem
  a loja pede a mesma foto: liberado
```

Há dois consertos, e o segundo costuma ser melhor:

1. **Incluir `Origin` na chave do cache**, com uma *cache policy*. Uma cópia por origem.
2. **Mandar o próprio CloudFront escrever o cabeçalho**, com uma *response headers policy*. Ele responde certo mesmo com a cópia antiga.

```hcl no Terraform
resource "aws_cloudfront_response_headers_policy" "fotos" {
  name = "quitanda-cors"
  cors_config {
    access_control_allow_credentials = false
    origin_override                  = true
    access_control_allow_origins { items = ["https://loja.quitanda.example"] }
    access_control_allow_methods { items = ["GET", "HEAD"] }
    access_control_allow_headers { items = ["content-type"] }
  }
}
```

Confira também se o comportamento do CloudFront aceita o método `OPTIONS`. Depois do conserto, **invalide** o cache, ou as cópias ruins seguem ali até vencer.

## API Gateway: quem responde?

```ramos
Qual API e qual integração?
HTTP API, com CORS ligado nela -> o gateway responde à pergunta prévia e põe os cabeçalhos
REST API com integração proxy -> a sua Lambda precisa devolver os cabeçalhos
REST API, pergunta prévia -> crie o método OPTIONS, sem autorização
Function URL -> configure o CORS na própria URL, e tire do código
```

A terceira linha derruba muita gente. O navegador manda o `OPTIONS` **sem o token de login**. Se o autorizador exige token em tudo, a pergunta recebe 401 e o pedido de verdade nem sai.

## O CORS que não é CORS

A função quebra, o gateway devolve 502 sem cabeçalhos, e o navegador diz "blocked by CORS". A pessoa passa a tarde mexendo na configuração, e o defeito era um `KeyError`.

Abra a aba **Rede** e olhe o **código** da resposta. Se for 4xx ou 5xx, conserte esse erro primeiro. Na REST API, ponha os cabeçalhos também nas *gateway responses* `DEFAULT_4XX` e `DEFAULT_5XX`, para que o erro verdadeiro apareça na tela.

## Conferir sem navegador

```bash exemplo para a sua conta
curl -s -D - -o /dev/null https://fotos.quitanda.example/cesta.jpg \
  -H 'Origin: https://loja.quitanda.example' | grep -iE '^HTTP|access-control|x-cache|age'
```

`X-Cache: Hit from cloudfront` sem `access-control-allow-origin` é o cache com a cópia ruim. Com `Miss` e sem o cabeçalho, a falta vem da origem.

## Sem CORS nenhum

Há uma saída que evita o assunto: servir site e API **no mesmo endereço**. No CloudFront, `/` vai para o S3 e `/api/*` vai para a API. Para o navegador, é um lugar só, e não há pergunta prévia. Cada tela ganha um pedido a menos.

> [!atencao] O asterisco com login
>
> `Access-Control-Allow-Origin: *` serve para fotos públicas. Com cookies, o navegador **recusa** o asterisco. E o "conserto" que copia de volta qualquer origem que chegar é pior: qualquer site passa a ler os dados de quem está logado no seu. Use uma lista de endereços.
