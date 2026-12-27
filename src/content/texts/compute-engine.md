> [!definicao]
>
> O **Compute Engine** entrega **máquinas virtuais**: computadores completos, com sistema operacional, disco e rede, rodando nos datacenters do Google.

> [!analogia] Alugar um carro
>
> A VM é o **carro alugado**: vai aonde você quiser, mas abastecer, calibrar e estacionar é com você. O Cloud Run é o **táxi**: você só diz o destino.
>
> Carro faz sentido quando você precisa de um carro **específico**, ou dirige o dia inteiro.

```animacao
carro-ou-taxi
```

## Quando uma VM é a resposta certa

```ramos
O que você vai rodar?
Uma API ou um site em contêiner -> Cloud Run
Um programa que exige sistema, driver ou licença própria -> Compute Engine
Algo que usa GPU ou memória fora do comum por horas -> Compute Engine
Um banco de dados comum -> Cloud SQL, e não uma VM
```

## Uma VM bem criada

```hcl vm.tf
resource "google_service_account" "vm" {
  account_id   = "loja-vm"
  display_name = "VMs da Loja"
}

resource "google_compute_instance" "web" {
  name         = "loja-web-1"
  zone         = "southamerica-east1-a"
  machine_type = "n4-standard-2" # 2 vCPUs e 8 GB

  boot_disk {
    initialize_params {
      image = "debian-cloud/debian-13"
      type  = "hyperdisk-balanced"
      size  = 20
    }
  }

  # sem o bloco access_config, a VM não ganha IP externo
  network_interface {
    subnetwork = google_compute_subnetwork.app.id
  }

  service_account {
    email  = google_service_account.vm.email
    scopes = ["cloud-platform"]
  }

  shielded_instance_config {
    enable_secure_boot          = true
    enable_vtpm                 = true
    enable_integrity_monitoring = true
  }

  metadata = {
    enable-oslogin = "TRUE"
  }

  deletion_protection       = true
  allow_stopping_for_update = true

  labels = {
    sistema = "loja"
  }
}
```

| Escolha | Por quê |
| --- | --- |
| Sem IP externo | A internet nem sabe que ela existe. Para sair, há o [Cloud NAT](/conceitos/cloud-nat) |
| Conta de serviço própria | A conta padrão é dividida com todo mundo |
| `scopes = ["cloud-platform"]` | O escopo é um controle antigo. Deixe amplo, e limite pelos **papéis** da conta |
| **Shielded VM** | Confere a assinatura do que carrega na partida e avisa se mudou |
| `deletion_protection` | Impede o `delete` por engano |

## O que se paga

| Item | Ligada | Desligada |
| --- | --- | --- |
| Processador e memória | Sim, por segundo | **Não** |
| Disco | Sim | **Sim** |
| IP externo reservado | Sim | Sim, e mais caro |

Uma `n4-standard-2` em São Paulo custa perto de **105 dólares por mês** ligada direto. Desligada, sobra só o disco.

> [!atencao] O descanso não é automático
>
> Uma VM esquecida ligada no laboratório custa o mesmo que a de produção. Programe horário, como em [operação de VMs](/conceitos/operacao-de-vms-no-gcp).

> [!dominio]
>
> Quando a máquina física precisa de manutenção, o Google **muda a sua VM de lugar com ela ligada**. É a *live migration*. Você percebe, no máximo, uma pausa curta. VMs com GPU e algumas confidenciais não migram: elas são desligadas e religadas.

> [!nao] Uma VM de produção sozinha
>
> Ela cai com a zona, com a atualização do sistema e com o comando errado. Mesmo que uma aguente a carga, use um [grupo gerenciado](/conceitos/managed-instance-groups), nem que seja com duas.
