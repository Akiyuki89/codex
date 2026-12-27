> [!definicao]
>
> O Cloud Run decide sozinho **quantas cópias** manter, olhando os pedidos em andamento e o uso do processador. Você controla o mínimo, o máximo e quantos pedidos cabem em cada uma.

> [!analogia] Van de turismo
>
> Cada van leva **até 80** pessoas (concorrência). Com 200 turistas, saem três. Sem turista, nenhuma sai da garagem. O primeiro do dia espera o motorista **acordar e ligar o motor**: é o *cold start*. Deixar uma van ligada custa pouco e poupa essa espera.

```animacao
motorista-dormindo
```

## A concorrência

| Valor | Quando |
| --- | --- |
| **80**, o padrão por vCPU | API que passa o tempo esperando o banco |
| **1** | Trabalho pesado, que usa o processador inteiro. Ou programa que não aceita dois pedidos ao mesmo tempo |
| **Até 1.000** | Conexões paradas, como WebSocket |

O escalador trabalha com folga: por padrão, mira **60%** do uso de processador e da concorrência. Com 80, ele cria cópias quando a média passa de 48.

## O cold start

Uma cópia nova baixa a imagem, liga o contêiner e espera o programa escutar. Para encurtar:

- **Mínimo de 1** cópia, no que atende gente.
- `startup_cpu_boost`, que dá processador extra ao acordar.
- Abra conexões e carregue modelos **só quando precisar**.
- Menos dependências. O tempo costuma estar no *seu* programa, e não na imagem.

## O máximo é um cinto de segurança

> [!atencao] O pico derruba o banco
>
> 100 cópias com 10 conexões cada são **mil** conexões no Cloud SQL, que aceita algumas centenas. O site não cai por falta de cópia, e sim por excesso. Calcule: máximo de cópias × conexões de cada uma, sempre abaixo do limite do banco.

## Como se paga

| | Por pedido (padrão) | Por instância |
| --- | --- | --- |
| Paga | Enquanto atende, mais um valor por pedido | Enquanto a cópia existe |
| Processador entre pedidos | Quase parado | **Ligado** |
| Bom para | Movimento irregular | Movimento constante, ou trabalho em segundo plano |

> [!nao] Responder e continuar trabalhando
>
> "Respondo 200 e mando o e-mail depois". Na cobrança por pedido, o processador é cortado **ao responder**. O e-mail sai só no próximo pedido, ou nunca. Mande para o [Cloud Tasks](/conceitos/cloud-tasks) ou use a cobrança por instância.

```hcl instancia.tf
resource "google_cloud_run_v2_service" "chat" {
  name     = "chat"
  location = "southamerica-east1"

  template {
    timeout                          = "3600s" # WebSocket vive até 1 hora
    max_instance_request_concurrency = 500
    session_affinity                 = true

    scaling {
      min_instance_count = 2
      max_instance_count = 30
    }

    containers {
      image = "southamerica-east1-docker.pkg.dev/loja-prod/imagens/chat:3"
      resources {
        cpu_idle = false # processador sempre ligado: cobrança por instância
        limits = {
          cpu    = "1"
          memory = "1Gi"
        }
      }
    }
  }
}
```

> [!dominio]
>
> O máximo **não é instantâneo**: em um salto brusco, o Cloud Run pode passar dele por alguns segundos, e pedidos podem esperar até 10 segundos na fila antes de receber um erro 429. Se passar do limite machuca algo, como o banco, ponha um [pooler de conexões](/conceitos/conexoes-no-cloud-sql) na frente, e não só o número.
