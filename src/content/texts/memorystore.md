> [!definicao]
>
> O **Memorystore** é um banco **em memória** gerenciado, compatível com Redis. Serve para guardar por pouco tempo o que é caro de buscar: resultado de consulta, sessão, contagem de limite de uso.

> [!analogia] O bloquinho no balcão
>
> O atendente anota no **bloquinho** os cinco preços mais perguntados. Não vai ao estoque a cada cliente. Mas o bloquinho é pequeno, **pode sumir**, e o preço nele pode estar velho. A verdade continua no estoque.

```animacao
bloquinho-no-balcao
```

## Qual motor

| | Situação |
| --- | --- |
| **Valkey** | A escolha para começar. Código aberto, compatível com clientes Redis |
| **Redis Cluster** | Para quem já usa ou precisa dele |
| **Redis** em instância única | Produto mais antigo e simples |
| **Memcached** | A orientação do Google é **migrar para o Valkey** |

## Criar

```hcl cache.tf
# autoriza a criação do endereço dentro da sua rede
resource "google_network_connectivity_service_connection_policy" "cache" {
  name          = "loja-cache"
  location      = "southamerica-east1"
  service_class = "gcp-memorystore"
  network       = google_compute_network.loja.id

  psc_config {
    subnetworks = [google_compute_subnetwork.dados.id]
  }
}

resource "google_memorystore_instance" "loja" {
  instance_id    = "loja"
  location       = "southamerica-east1"
  engine_version = "VALKEY_9_0"
  mode           = "CLUSTER"

  shard_count   = 1
  replica_count = 1 # cópia em outra zona
  node_type     = "HIGHMEM_MEDIUM"

  authorization_mode      = "IAM_AUTH"
  transit_encryption_mode = "SERVER_AUTHENTICATION"

  engine_configs = {
    maxmemory-policy = "allkeys-lru"
  }

  desired_auto_created_endpoints {
    network    = google_compute_network.loja.id
    project_id = "loja-prod"
  }

  deletion_protection_enabled = true

  depends_on = [google_network_connectivity_service_connection_policy.cache]
}
```

## Quanto cabe

| Nó | Espaço para os seus dados |
| --- | --- |
| `shared-core-nano`, só para teste | 1,1 GB |
| `standard-small` | 5,2 GB |
| `highmem-medium` | 10,4 GB |
| `highmem-xlarge` | 46 GB |

Mais dados: mais **shards**. Mais leituras ou mais segurança: mais **réplicas**.

## Usar

```ts cache.ts
import Valkey from "iovalkey";

const cache = new Valkey.Cluster([{ host: "10.10.32.5", port: 6379 }], {
  redisOptions: { tls: {}, commandTimeout: 200 },
});

export async function comCache<T>(chave: string, buscar: () => Promise<T>): Promise<T> {
  try {
    const guardado = await cache.get(chave);
    if (guardado) return JSON.parse(guardado) as T;
  } catch {
    // cache fora do ar: segue para o banco
  }

  const valor = await buscar();
  // 5 minutos, mais um pouco sorteado: nem todos vencem juntos
  const segundos = 300 + Math.floor(Math.random() * 60);
  await cache.set(chave, JSON.stringify(valor), "EX", segundos).catch(() => {});
  return valor;
}
```

O exemplo é o padrão [cache-aside](/conceitos/cache-com-ttl-e-estrategias). Repare nas duas proteções: o tempo limite curto e o erro que **não** derruba a página.

> [!atencao] A política padrão pode não fazer o que você espera
>
> O padrão é `volatile-lru`: só descarta chaves **com prazo**. Se o seu programa grava sem prazo, a memória enche e as gravações começam a falhar. Para cache puro, use `allkeys-lru`.

> [!nao] Guardar a única cópia de algo
>
> Carrinho, saldo ou fila só na memória somem em uma manutenção. Existe persistência, e ela reduz a perda, não elimina. A verdade fica em um banco.

> [!dominio]
>
> Vigie a **taxa de acerto**, o uso de memória e os descartes. Muito descarte com acerto baixo quer dizer cache pequeno, ou guardando a coisa errada. E, antes de pagar por um cache, veja se a consulta lenta não é só um índice que falta: muitos caches escondem isso.
