> [!definicao]
>
> **Cache** é a cópia guardada no ponto de presença. Duas decisões mandam nele: **por quanto tempo** ela vale, e o que faz dois pedidos contarem como **o mesmo**. Invalidar é mandar jogar a cópia fora antes da hora.

> [!analogia] A etiqueta de validade
>
> Cada pote na banca tem uma etiqueta: o que é, de quando, até quando. Se ela diz só "suco de laranja", um pote atende todos. Se a etiqueta inclui o **nome do freguês**, cada um precisa do seu, e a banca vive pedindo mais ao centro. E quando a receita muda, ou se recolhem os potes de todas as bancas, ou se lança o "suco, lote 2", e o velho fica esquecido na prateleira.

```animacao
etiqueta-de-validade-aws
```

## A chave: quando dois pedidos são iguais?

No mínimo, o endereço. O que mais entrar na chave multiplica as cópias. Uma simulação:

```py chave.py
import random
random.seed(3)

pedidos = [{"url": f"/cardapio/{random.randint(1, 20)}", "cookie": f"u{random.randint(1, 800)}",
            "utm": random.choice(["zap", "insta", "google", "-"])} for _ in range(5000)]

def acerto(campos):
    vistos, hits = set(), 0
    for p in pedidos:
        chave = tuple(p[c] for c in campos)
        hits += chave in vistos
        vistos.add(chave)
    return 100 * hits / len(pedidos), len(vistos)

for campos in (["url"], ["url", "utm"], ["url", "cookie"]):
    taxa, copias = acerto(campos)
    print(f"{' + '.join(campos):<13} {taxa:5.1f}% de acerto, {copias:>4} cópias".replace(".", ","))
```

```bash
python3 chave.py
```

```text saída
url            99,6% de acerto,   20 cópias
url + utm      98,4% de acerto,   80 cópias
url + cookie   14,8% de acerto, 4261 cópias
```

Um cookie na chave quase acabou com o cache. A **cache policy** define a chave. A **origin request policy** é outra coisa: o que a origem precisa **receber**, sem entrar na chave. Mande o cookie à origem só onde ele é usado, e não guarde esses caminhos.

## O prazo

A origem decide, com o cabeçalho [`Cache-Control`](/conceitos/cache-control-na-pratica), e a política põe limites. As prontas da AWS resolvem quase tudo:

| Política | Mínimo | Sem cabeçalho | Uso |
| --- | --- | --- | --- |
| `CachingOptimized` | 1 s | 24 horas | Arquivos do site |
| `CachingDisabled` | 0 | 0 | API, login, carrinho |
| `UseOriginCacheControlHeaders` | 0 | 0 | Páginas que dizem o próprio prazo |

Repare no mínimo de **1 segundo** da primeira: ela guarda por um segundo até uma resposta marcada `no-store`. Num site público, tanto faz. Numa página com dados de alguém, é vazamento. Use `CachingDisabled` ali.

## A receita que dispensa invalidação

**Como um site publica sem limpar nada**

```fluxo
O programa de build gera app.3f9a1c.js | o nome muda se o conteúdo muda
/assets/* vai com max-age de um ano e immutable | nunca fica velho, porque nunca muda
index.html vai com no-cache | o navegador confere a cada visita
Publicou? | o index.html novo aponta para o nome novo
Quem estava com a página velha aberta | ainda acha os arquivos velhos
```

```bash
aws s3 mb s3://quitanda-site > /dev/null
mkdir -p dist/assets; echo "ok" > dist/index.html; echo "ok" > dist/assets/app.3f9a1c.js

aws s3 cp dist/assets s3://quitanda-site/assets --recursive --only-show-errors \
  --cache-control "public, max-age=31536000, immutable"
aws s3 cp dist/index.html s3://quitanda-site/index.html --only-show-errors --cache-control "no-cache"

for arquivo in index.html assets/app.3f9a1c.js; do
  aws s3api head-object --bucket quitanda-site --key $arquivo --query CacheControl --output text
done
```

```text saída
no-cache
public, max-age=31536000, immutable
```

Envie os `assets` **antes** do `index.html`. Ao contrário, alguém recebe a página nova apontando para um arquivo que ainda não chegou. As saídas são de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

## Invalidar

Para o que não muda de nome, como uma foto trocada:

```bash
aws cloudfront create-invalidation --distribution-id $DIST \
  --paths '/cardapio/*' /index.html --query 'Invalidation.InvalidationBatch.Paths'
```

```json
{
    "Quantity": 2,
    "Items": [
        "/cardapio/*",
        "/index.html"
    ]
}
```

- As primeiras **1.000** do mês são livres. Depois, US$ 0,005 cada. `/cardapio/*` conta como **uma**.
- `/*` limpa tudo, também como uma. Logo depois, todos os pedidos vão à origem de uma vez: cuidado se ela é pequena.
- Leva segundos ou poucos minutos. Não alcança o navegador das pessoas, que tem a cópia dele.
- O caminho diferencia maiúsculas e precisa começar com barra.

## Por etiqueta

O preço da manga aparece na página dela, na lista, na promoção e na busca. Por caminho, você teria de lembrar de todas. Desde abril de 2026, a origem pode mandar um cabeçalho com **etiquetas**, e você invalida pela etiqueta:

```http
HTTP/1.1 200 OK
Cache-Control: public, max-age=86400
Cache-Tag: produto-manga, cardapio
```

Mudou o preço, invalida-se `produto-manga`, e só as páginas que falam dela saem. Cada objeto leva até 50 etiquetas, o nome do cabeçalho é configurável, e não há curinga. Entra na mesma cota de mil.

## Não entrou no cache. Por quê?

```ramos
X-Cache diz Miss toda vez?
A resposta tem Set-Cookie ou Cache-Control: private -> A origem pediu para não guardar
Há cookie ou User-Agent na chave -> Quase cada pessoa vira uma cópia. Tire
O link traz ?v= com a hora -> Cada endereço é novo. Tire, ou não ponha na chave
É POST -> Só GET e HEAD são guardados. OPTIONS, se você ligar
Cada teste cai num ponto diferente -> Repita algumas vezes antes de concluir
Arquivo pouco pedido -> O ponto joga fora o que ninguém usa, mesmo dentro do prazo
```

O cabeçalho `Age` mostra há quantos segundos a cópia está ali.

> [!nao] Erro também vira cópia
>
> Um 404 ou 500 da origem fica guardado por **10 segundos**, no padrão. Arquivo que você acabou de enviar e continua dando 404 costuma ser isto. Ajuste em *custom error responses*.

> [!atencao] O cache que entrega a página de outra pessoa
>
> Se `/minha-conta` entra num comportamento que guarda, o segundo visitante recebe os dados do primeiro. Já aconteceu com empresas grandes. Caminho com login vai sempre em `CachingDisabled`, e a origem ainda manda `Cache-Control: private, no-store`.
