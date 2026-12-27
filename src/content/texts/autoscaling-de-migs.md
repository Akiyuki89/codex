> [!definicao]
>
> O **autoscaler** muda o tamanho de um [MIG](/conceitos/managed-instance-groups) sozinho, para manter um sinal, como o uso de processador, perto de um **alvo**.

> [!analogia] Os caixas do supermercado
>
> O gerente quer umas **cinco pessoas por fila**. Encheu? Abre um caixa. Esvaziou? Espera um pouco e fecha. Mas chamar alguém leva dez minutos: na véspera de Natal, ele abre todos **antes**.

```animacao
caixas-do-mercado-gcp
```

## A conta que ele faz

```text
máquinas = máquinas atuais × (uso medido ÷ alvo)

4 máquinas a 90%, alvo de 60%  →  4 × 90 ÷ 60 = 6
```

## Os sinais

| Sinal | Bom para |
| --- | --- |
| **Processador** | Quando o trabalho é cálculo |
| **Uso do balanceador** | Sites e APIs: conta pedidos por máquina |
| **Métrica do Cloud Monitoring** | Tamanho de uma fila do Pub/Sub |
| **Agenda** | Picos que você já conhece |

```hcl escala.tf
resource "google_compute_region_autoscaler" "web" {
  name   = "loja-web"
  region = "southamerica-east1"
  target = google_compute_region_instance_group_manager.web.id

  autoscaling_policy {
    min_replicas = 3 # uma por zona
    max_replicas = 20

    # quanto a VM leva para ficar útil de verdade
    cooldown_period = 90

    cpu_utilization {
      target            = 0.6
      predictive_method = "OPTIMIZE_AVAILABILITY"
    }

    # sexta de promoção: abre os caixas antes
    scaling_schedules {
      name                  = "promocao-de-sexta"
      min_required_replicas = 10
      schedule              = "45 19 * * FRI"
      time_zone             = "America/Sao_Paulo"
      duration_sec          = 14400
    }

    # nunca tira mais de 2 máquinas a cada 10 minutos
    scale_in_control {
      time_window_sec = 600
      max_scaled_in_replicas {
        fixed = 2
      }
    }
  }
}
```

No grupo, **tire** o `target_size` e deixe o autoscaler mandar. Com os dois, cada `terraform apply` briga com ele e devolve o número antigo.

## Os erros de sempre

> [!atencao] O alvo que nunca é atingido
>
> Um programa que usa **um** processador só, em máquina de dois, nunca passa de 50%. Com alvo de 60%, ele fica lento e o grupo não cresce. Meça o máximo real em um teste de carga antes de escolher o número.

> [!atencao] cooldown_period errado
>
> Curto demais: o autoscaler acha que a máquina nova não ajudou e pede outra, e outra. Longo demais: demora a reagir. Meça quanto a máquina leva da criação ao primeiro pedido atendido.

> [!nao] max_replicas sem pensar no banco
>
> De 3 para 20 máquinas, com 50 conexões cada, são **mil** conexões no banco. Ele cai primeiro. O máximo do grupo depende do que vem **atrás** dele.

> [!dominio]
>
> A escala **prevista** olha o histórico e cria máquinas antes do pico diário. Ela precisa de alguns dias de dados e funciona com ritmos regulares, como o de uma loja. Não prevê a propaganda na televisão. Para isso, use a agenda.
