> [!definicao]
>
> Uma **API** é um conjunto de endereços que **programas** usam para conversar. A da DigitalOcean recebe pedidos [HTTP](/conceitos/http) e responde em **JSON**. O painel, o doctl e o Terraform usam a mesma porta.

> [!analogia] A janela do drive-thru
>
> Dentro da lanchonete há mesa, cardápio colorido e garçom: é o painel. No **drive-thru** há só uma janela e um jeito certo de pedir: “um número 3, sem cebola”. Sem enfeite e muito rápido. Carros, motos e robôs pedem do mesmo jeito.

```animacao
janela-do-drive-thru-digitalocean
```

## Um pedido sem senha

A API de preços é aberta, então dá para testar agora, sem conta:

```bash
curl -s 'https://api.digitalocean.com/v2/catalog/skus?skus=1-DR-DROPL-00105&skus=1-SP-BLOCK-VOLUM' |
  jq -r '.skus[] | "\(.display_name): US$ \(.prices[0].monthly_cap)"'
```

Em 27 de dezembro de 2026, a resposta foi:

```text
Shared Regular Droplets - 1VCPU 1GB RAM 25GB: US$ 6.00
Volumes: US$ 0.10
```

São o Droplet de 1 GB por mês e o GiB de volume por mês. Essa API está em *public preview*: o formato ainda pode mudar.

## Um pedido com token

```bash
curl -s -H "Authorization: Bearer $DIGITALOCEAN_TOKEN" \
  "https://api.digitalocean.com/v2/droplets?per_page=20"
```

Criar usa `POST`, com os dados no corpo:

```bash
curl -s -X POST https://api.digitalocean.com/v2/droplets \
  -H "Authorization: Bearer $DIGITALOCEAN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "web-1",
    "region": "nyc3",
    "size": "s-1vcpu-1gb",
    "image": "ubuntu-26-04-x64",
    "tags": ["web"]
  }'
```

A resposta chega **antes** de o servidor estar pronto. Ela traz um `id` para você perguntar depois se terminou.

## O que a resposta quer dizer

| Código | Significado |
| --- | --- |
| `200`, `201`, `202`, `204` | Deu certo; `202` é “aceitei, estou fazendo” |
| `401` | Token ausente, errado ou vencido |
| `403` | Token sem o [escopo](/conceitos/tokens-da-digitalocean) necessário |
| `404` | Não existe, ou é de outro time |
| `422` | O pedido foi entendido, mas tem um valor inválido |
| `429` | Rápido demais: espere o tempo do cabeçalho `retry-after` |

## Bibliotecas oficiais

| Linguagem | Nome | Instalar |
| --- | --- | --- |
| Python | **PyDo** | `pip install pydo` |
| TypeScript | **DoTs** | `npm install @digitalocean/dots` |
| Go | **Godo** | `go get github.com/digitalocean/godo` |

```py listar.py
import os

from pydo import Client

cliente = Client(token=os.environ["DIGITALOCEAN_TOKEN"])

resposta = cliente.droplets.list(per_page=100)
for droplet in resposta["droplets"]:
    print(droplet["name"], droplet["region"]["slug"], droplet["status"])
```

## E para assistentes de IA

A DigitalOcean mantém servidores **MCP**, o padrão que liga assistentes de IA a ferramentas. Um endereço só, `https://mcp.digitalocean.com/mcp`, dá acesso aos serviços. Entre por **OAuth**, e não com um token colado no arquivo. E comece com permissão de leitura: um assistente com poder de apagar apaga.

> [!sim] Peça por páginas
>
> As listas vêm em pedaços. Leia o campo `links.pages.next` até ele sumir. Quem lê só a primeira página jura que o vigésimo primeiro servidor não existe.

> [!nao] Laço apertado perguntando “já terminou?”
>
> São 250 pedidos por minuto. Espere alguns segundos entre as perguntas, e aumente a espera a cada volta.

> [!atencao] A API não desfaz
>
> Um `DELETE` não abre janela de confirmação. Em scripts, liste primeiro, mostre o que será apagado, e só então apague. Se puder, use o [Terraform](/conceitos/terraform-na-digitalocean), que mostra o plano antes.
