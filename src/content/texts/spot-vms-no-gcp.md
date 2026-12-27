> [!definicao]
>
> Uma **Spot VM** é uma máquina igual às outras, vendida com grande desconto porque usa capacidade que está sobrando. Em troca, o Google pode **tomá-la de volta** quando precisar.

> [!analogia] Passagem de última hora
>
> O avião vai sair com lugares vazios, e a empresa vende baratinho. O combinado: se aparecer alguém pagando inteiro, **você desce**. Ótimo para quem viaja sem pressa. Péssimo para ir ao próprio casamento.

```animacao
passagem-de-ultima-hora
```

## Quanto se economiza

| Máquina em São Paulo | Normal, por hora | Spot, por hora | Desconto |
| --- | --- | --- | --- |
| `e2-standard-2` | 0,106 dólar | 0,023 dólar | 78% |
| `n4-standard-2` | 0,144 dólar | 0,020 dólar | 86% |
| `n2-standard-2` | 0,154 dólar | 0,037 dólar | 76% |

O preço Spot muda com o tempo. Veja o atual antes de fazer conta para o ano.

## O que cabe

| Combina | Não combina |
| --- | --- |
| Processar imagens, vídeos, relatórios | O único banco de dados |
| Testes automáticos | Uma sessão de usuário guardada na memória |
| Treinar modelos com ponto de retomada | Um trabalho de 20 horas que não pode parar |
| Parte das réplicas de um serviço sem estado | **Todas** as réplicas de um serviço |

## Pedir

```hcl spot.tf
resource "google_compute_instance_template" "lote" {
  name_prefix  = "lote-"
  machine_type = "n4-standard-2"
  region       = "southamerica-east1"

  disk {
    source_image = "debian-cloud/debian-13"
    disk_type    = "hyperdisk-balanced"
    disk_size_gb = 20
  }

  network_interface {
    subnetwork = google_compute_subnetwork.app.id
  }

  scheduling {
    provisioning_model          = "SPOT"
    instance_termination_action = "DELETE"
    automatic_restart           = false
    on_host_maintenance         = "TERMINATE"

    # dois minutos de aviso, em vez de nenhum
    preemption_notice_duration {
      seconds = 120
    }
  }

  lifecycle {
    create_before_destroy = true
  }
}
```

## Sair com educação

```bash encerra.sh
#!/bin/bash
# fica de olho no aviso e salva o progresso antes de a máquina sumir
URL=http://metadata.google.internal/computeMetadata/v1/instance/preempted

# wait_for_change segura a resposta até o valor mudar
while [ "$(curl -s -H 'Metadata-Flavor: Google' "$URL?wait_for_change=true")" != "TRUE" ]; do
  sleep 1
done

echo "a maquina vai ser retomada: salvando o ponto de parada"
kill -TERM "$(cat /run/lote.pid)"
```

O programa que recebe o `SIGTERM` devolve a tarefa à fila e termina. Outra máquina continua de onde ele parou.

> [!sim] Fila na frente, Spot atrás
>
> Se cada tarefa mora em uma fila e só sai dela **depois de pronta**, perder uma máquina não perde nada. É a dupla que faz o Spot funcionar.

> [!atencao] Desconto não é garantia de máquina
>
> Em dia de pouca sobra, a Spot simplesmente **não existe**. Deixe o grupo escolher entre vários tipos e zonas, e mantenha uma base de máquinas normais.

> [!dominio]
>
> O nome antigo era **preemptible VM**, com limite de 24 horas de vida. A Spot não tem esse limite. O preço é o mesmo, então não há motivo para usar a antiga. As duas ficam fora do acordo de disponibilidade do serviço.
