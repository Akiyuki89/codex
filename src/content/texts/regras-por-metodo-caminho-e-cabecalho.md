> [!definicao]
>
> Quando a conversa é HTTP, a regra enxerga dentro dela: o **método** (`GET`, `DELETE`), o **caminho** (`/pedidos/42`) e os **cabeçalhos**. Dá para liberar a leitura e trancar o resto.

> [!analogia] As pulseiras do parque
>
> A pulseira **azul** entra e olha. A **verde** também anda nos brinquedos. A **dourada** abre a sala de máquinas. O fiscal de cada portão lê a cor e sabe o que aquela pessoa pode fazer **ali**, e não só se ela pode entrar no parque.

```animacao
pulseiras-do-parque-istio
```

## Três permissões no mesmo serviço

O `pedidos` tem três tipos de pedido: ver, criar e mexer na área de administração.

```yaml regras.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: pedidos
spec:
  selector: { matchLabels: { app: pedidos } }
  action: ALLOW
  rules:
    # 1. qualquer um do namespace pode ver um pedido, e só um nível abaixo
    - from: [{ source: { namespaces: ["default"] } }]
      to:
        - operation:
            methods: ["GET"]
            paths: ["/anything/pedidos/{*}"]
    # 2. só o site cria
    - from: [{ source: { serviceAccounts: ["site"] } }]
      to:
        - operation:
            methods: ["POST"]
            paths: ["/anything/pedidos"]
    # 3. a administração pede também um cabeçalho
    - from: [{ source: { serviceAccounts: ["site"] } }]
      to: [{ operation: { paths: ["/anything/admin/*"] } }]
      when:
        - key: request.headers[x-turno]
          values: ["plantao"]
```

```bash
t() { kubectl exec deploy/site -- curl -s -o /dev/null -w "%{http_code}  $*\n" "$@"; }

t pedidos/anything/pedidos/42
t pedidos/anything/pedidos/42/cartao
t -X POST pedidos/anything/pedidos
t -X DELETE pedidos/anything/pedidos/42
t pedidos/anything/admin/caixa
t -H x-turno:plantao pedidos/anything/admin/caixa
```

```text saída
200  pedidos/anything/pedidos/42
403  pedidos/anything/pedidos/42/cartao
200  -X POST pedidos/anything/pedidos
403  -X DELETE pedidos/anything/pedidos/42
403  pedidos/anything/admin/caixa
200  -H x-turno:plantao pedidos/anything/admin/caixa
```

Linha por linha: ver o pedido 42 passou. O `/cartao`, um nível a mais, não: `{*}` vale por **um pedaço só**. Criar passou, apagar não foi escrito em lugar nenhum e ficou de fora. A administração só abriu com o cabeçalho.

## As quatro formas de escrever um caminho

| Escrita | Bate com |
| --- | --- |
| `/pedidos` | Só esse, letra por letra |
| `/pedidos/*` | Tudo o que começa assim |
| `*/imprimir` | Tudo o que termina assim |
| `/pedidos/{*}/itens` | Um pedaço qualquer no lugar das chaves |
| `/arquivos/{**}` | Um ou mais pedaços |

Um asterisco solto no meio, como `/pedidos/*/itens`, é lido **ao pé da letra**, e a regra nunca bate. É para isso que servem as chaves.

## O caminho com disfarce

`/admin/../publico`, `//admin` e `/%61dmin` podem levar ao mesmo lugar no seu programa. O proxy arruma parte disso antes de comparar, e o quanto ele arruma é uma escolha do mesh:

```text saída
  "url": "http://pedidos/anything/pedidos/42",
```

O `..` já foi resolvido quando a regra leu. Barras duplas, porém, **não** são unidas de fábrica. Se o seu programa trata `//admin` como `/admin`, a documentação recomenda subir o nível em `meshConfig.pathNormalization.normalization`, com `MERGE_SLASHES` ou `DECODE_AND_MERGE_SLASHES`.

É mais um motivo para usar **ALLOW com caminhos escritos**: um disfarce que ninguém previu cai no "não está na lista", e é recusado.

```ramos
O caminho chegou com um disfarce
Regra ALLOW com a lista do que pode -> não bate, 403: erro para o lado seguro
Regra DENY com a lista do que não pode -> não bate, passa: erro para o lado perigoso
```

## Cabeçalho não é crachá

O `x-turno: plantao` do exemplo foi escrito pelo próprio `curl`. Ele serve para **separar caminhos**, junto com uma identidade. Sozinho, não protege nada: quem quiser entrar escreve o mesmo cabeçalho. Para saber quem é a **pessoa**, use um token assinado, em [Regras a partir do JWT](/conceitos/regras-a-partir-do-jwt-no-istio).

> [!nao] Esquecer o `/` do fim
>
> `paths: ["/admin/*"]` não cobre `/admin`, sem a barra. Quase todo programa responde nos dois endereços. Escreva `["/admin", "/admin/*"]`.

> [!atencao] De quem, o quê e onde
>
> Método e caminho separam ler de apagar. `*` só nas pontas, `{*}` no meio. Prefira ALLOW com caminhos escritos, e não trate cabeçalho como identidade.
