> [!definicao]
>
> Criar a VM leva um minuto. **Operar** é o resto da vida dela: manter corrigida, vigiada, copiada e ligada só quando precisa.

> [!analogia] Ter um cachorro
>
> Adotar é rápido. Depois vêm a vacina, o passeio, a ração e o banho, **todo dia**. O VM Manager é o serviço que lembra das vacinas e já marca o veterinário.

```animacao
vacina-em-dia
```

## Correções por agenda

O **VM Manager** tem um agente nas máquinas, já presente nas imagens públicas. Ele faz inventário, aplica correções e mantém configurações.

```hcl correcoes.tf
# liga o VM Manager em todas as VMs do projeto
resource "google_compute_project_metadata_item" "osconfig" {
  key   = "enable-osconfig"
  value = "TRUE"
}

resource "google_os_config_patch_deployment" "semanal" {
  patch_deployment_id = "correcoes-semanais"

  instance_filter {
    group_labels {
      labels = {
        sistema = "loja"
      }
    }
  }

  patch_config {
    reboot_config = "DEFAULT" # reinicia só se a correção pedir
    apt {
      type = "DIST"
    }
  }

  recurring_schedule {
    time_zone {
      id = "America/Sao_Paulo"
    }
    time_of_day {
      hours = 3
    }
    weekly {
      day_of_week = "TUESDAY"
    }
  }

  # uma zona por vez, e no máximo um quarto das máquinas parado
  rollout {
    mode = "ZONE_BY_ZONE"
    disruption_budget {
      percentage = 25
    }
  }
}
```

Terça, e não sexta: se algo quebrar, o time está inteiro no dia seguinte.

## Desligar o que ninguém usa

```hcl horario.tf
resource "google_compute_resource_policy" "comercial" {
  name   = "horario-comercial"
  region = "southamerica-east1"

  instance_schedule_policy {
    time_zone = "America/Sao_Paulo"

    vm_start_schedule {
      schedule = "0 8 * * MON-FRI"
    }
    vm_stop_schedule {
      schedule = "0 19 * * MON-FRI"
    }
  }
}
```

De 168 horas por semana, sobram 55 ligadas: **67% a menos** de processamento e memória. O disco continua sendo cobrado.

> [!atencao] A agenda não funciona?
>
> O agente de serviço do Compute Engine precisa de permissão para ligar e desligar máquinas. Sem o papel `roles/compute.instanceAdmin.v1` nele, a agenda existe e nada acontece.

## Quando o Google mexe na máquina física

| Evento | O que acontece com a VM comum | O que fazer |
| --- | --- | --- |
| Manutenção planejada | **Live migration**: muda de lugar ligada | Nada |
| Defeito súbito do equipamento | Cai e religa em outro lugar, em poucos minutos | Ter mais de uma |
| VM com GPU | Desliga e religa, com aviso | Planejar a parada |

A configuração são duas linhas: `on_host_maintenance = "MIGRATE"` e `automatic_restart = true`. São o padrão para a maioria.

## Ver memória e disco

O Google enxerga a VM **por fora**: processador, rede, operações de disco. Memória usada e disco cheio só se veem **por dentro**, com o **Ops Agent**:

```bash
curl -sSO https://dl.google.com/cloudagents/add-google-cloud-ops-agent-repo.sh
sudo bash add-google-cloud-ops-agent-repo.sh --also-install
```

> [!atencao] "O gráfico de memória está vazio"
>
> É a falta do agente. E lembre-se de criar o alerta de **disco cheio**, que derruba mais servidores do que falta de processador.

> [!nao] Tratar servidor como bicho de estimação
>
> Se a máquina tem nome carinhoso e ninguém sabe refazê-la, ela é um risco. Imagem, script e Terraform fazem dela uma peça que se troca.
