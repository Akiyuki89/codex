> [!definicao]
>
> São três proteções com nomes parecidos. A **reserva** assume quando a zona cai. A **cópia** desfaz um erro. A **réplica** divide as leituras e pode morar em outra região.

> [!analogia] O ator, a gravação e o telão
>
> O **ator reserva** entra em cena se o titular desmaia. A **gravação** permite voltar à cena de ontem. O **telão** deixa mais gente assistir, com um pequeno atraso. Se o titular erra a fala, o reserva, que copia tudo, **erra junto**.

```animacao
ator-reserva
```

## Qual resolve o quê

| Problema | Reserva (HA) | Cópia e PITR | Réplica |
| --- | --- | --- | --- |
| A zona caiu | **Sim, sozinha** | Demora | Só promovendo |
| `DELETE` sem `WHERE` | Não | **Sim** | Não |
| Muitas leituras | Não: ela não atende ninguém | Não | **Sim** |
| A região caiu | Não | Se a cópia estiver fora | **Sim**, em outra região |

## A reserva

Com `availability_type = "REGIONAL"`, cada gravação vai a **duas zonas** antes de ser confirmada. A troca leva cerca de um minuto, e o endereço continua o mesmo. As conexões abertas **caem**: a aplicação precisa tentar de novo.

```bash
# ensaie, em horário combinado
gcloud sql instances failover loja
```

> [!atencao] A reserva dobra o preço
>
> São duas máquinas e dois discos. Vale na produção. Em teste, use `ZONAL`.

## Voltar no tempo

Alguém rodou um `UPDATE` errado às 14h32. Você cria uma instância **nova**, como estava às 14h31:

```bash
gcloud sql instances clone loja loja-1431 \
  --point-in-time='2026-12-26T17:31:00Z'
```

A hora é em **UTC**. A produção não para: você tira da cópia só as linhas estragadas e devolve.

```sql
-- na instância recuperada, exporte só o que se perdeu
SELECT id, preco FROM produtos WHERE categoria = 'camisetas';
```

## A réplica

```hcl replica.tf
resource "google_sql_database_instance" "leitura" {
  name                 = "loja-leitura"
  region               = "southamerica-east1"
  database_version     = "POSTGRES_18"
  master_instance_name = google_sql_database_instance.loja.name

  settings {
    edition           = "ENTERPRISE"
    tier              = "db-custom-2-8192"
    availability_type = "ZONAL"
    disk_autoresize   = true

    ip_configuration {
      ipv4_enabled = false
      psc_config {
        psc_enabled               = true
        allowed_consumer_projects = ["loja-prod"]
      }
    }
  }
}
```

A réplica tem **endereço próprio**. Quem decide o que vai para ela é a sua aplicação.

> [!atencao] "Salvei e não apareceu"
>
> O cliente grava na principal e lê da réplica, que está meio segundo atrás. Leia da **principal** logo depois de gravar. Relatórios e listas podem ir para a réplica.

## A região inteira caiu

1. Uma réplica já existe em `us-east1`, sempre recebendo.
2. Você decide: promover perde os últimos segundos que não chegaram.
3. `gcloud sql instances promote-replica loja-eua` a torna independente.
4. A aplicação passa a apontar para ela.

A volta é outra obra: a antiga principal virou um banco à parte. Na Enterprise Plus, a **recuperação avançada** troca os papéis e permite voltar sem refazer tudo.

> [!nao] Descobrir isso no dia
>
> Uma cópia que nunca foi restaurada é uma esperança. Marque um ensaio a cada três meses e anote os minutos que levou.

> [!dominio]
>
> Apagar a instância apaga as cópias automáticas **com o tempo**. Para um administrador mal-intencionado, isso é um caminho. As cópias guardadas no [Backup and DR](/conceitos/storage-transfer-e-backup-dr) ficam em um cofre separado, com prazo mínimo que ninguém reduz.
