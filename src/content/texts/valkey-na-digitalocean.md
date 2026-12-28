> [!definicao]
>
> O **Valkey** é um banco que guarda os dados na **memória**, em pares de nome e valor. Por isso responde em menos de um milésimo de segundo na maioria das vezes. Ele nasceu do código do **Redis** e substituiu o Redis gerenciado na DigitalOcean.

> [!analogia] O post-it no monitor
>
> O telefone do fornecedor está no arquivo, em outra sala. Você ligou três vezes hoje, então colou um **post-it** no monitor. É instantâneo. Mas cabem poucos, e, se um cair, ninguém chora: o número continua no arquivo.

```animacao
post-it-no-monitor-digitalocean
```

## Para que serve

| Uso | Exemplo |
| --- | --- |
| [Cache](/conceitos/cache) | O cardápio, que muda uma vez por dia |
| Sessão | Quem está logado, para todas as cópias do app |
| Fila | E-mails a enviar |
| Contador e limite | No máximo 5 tentativas de senha por minuto |

## Criar

```hcl valkey.tf
resource "digitalocean_database_cluster" "cache" {
  name                 = "quiosque-cache"
  engine               = "valkey"
  version              = "9"
  size                 = "db-s-1vcpu-1gb"
  region               = "nyc3"
  node_count           = 1
  private_network_uuid = digitalocean_vpc.quiosque.id
}

resource "digitalocean_database_valkey_config" "cache" {
  cluster_id              = digitalocean_database_cluster.cache.id
  valkey_maxmemory_policy = "allkeys-lru"
}
```

US$ 15 por mês o de 1 GiB. Com reserva, a partir de dois nós de US$ 30 (27/12/2026), porque o menor plano não aceita reserva.

## Quando enche

| Regra | O que faz | Use para |
| --- | --- | --- |
| `noeviction` | Recusa novas gravações. É o **padrão** | Fila, sessão |
| `allkeys-lru` | Apaga o que está há mais tempo sem uso | Cache |
| `volatile-lru` | O mesmo, mas só no que tem prazo | Misturado |

Cache com `noeviction` funciona bem por semanas e um dia começa a dar erro ao gravar. Escolha a regra no primeiro dia.

## No código

```js cardapio.js
import { createClient } from "redis";

const valkey = createClient({ url: process.env.VALKEY_URL });
valkey.on("error", (erro) => console.error("valkey", erro.message));
await valkey.connect();

export async function cardapio(buscarNoBanco) {
  const guardado = await valkey.get("cardapio");
  if (guardado) return JSON.parse(guardado);

  const dados = await buscarNoBanco();
  await valkey.set("cardapio", JSON.stringify(dados), { EX: 300 });
  return dados;
}
```

`EX: 300` faz a cópia vencer em 5 minutos. O endereço começa com `rediss://`, com dois `s`: o segundo é o da conexão cifrada.

## Limites

- Sem backup e sem nó de leitura.
- Até 200 conexões **novas** por segundo em cada processador: abra uma e reuse.
- Parte da memória é do sistema. Em 1 GiB, cabe menos que isso.
- Usuários com permissão própria só pela API, em prévia pública.

> [!sim] Um para cache, outro para fila
>
> O cache precisa poder apagar; a fila não pode perder nada. No mesmo Valkey, uma regra estraga a outra.

> [!nao] Único lugar do dado
>
> Pedido e pagamento moram no banco. Se o Valkey reiniciar vazio, o site deve ficar mais lento, e não quebrado.

> [!atencao] O estouro na mesma hora
>
> Se mil chaves vencem às 12h00, mil consultas batem no banco às 12h01. Some alguns segundos sorteados a cada prazo.
