> [!definicao]
>
> O Kubernetes lança versões novas o ano todo, e as velhas deixam de receber correções. O GKE **atualiza sozinho**. O seu trabalho é decidir **quando** e garantir que a troca não derrube nada.

> [!analogia] O metrô em manutenção
>
> Trilho precisa ser trocado. O metrô não pergunta **se** pode: ele escolhe a **madrugada**, avisa, e não faz obra no dia da final do campeonato. Quem não aceita manutenção acaba com o trem parado ao meio-dia.

```animacao
obra-na-madrugada
```

## O canal: qual ritmo

| Canal | Recebe versões novas | Para |
| --- | --- | --- |
| **Rapid** | Uma ou duas semanas depois do Kubernetes | Testes |
| **Regular** | Uns 2 meses depois do Rapid | O padrão |
| **Stable** | De 3 a 4 meses depois do Regular | Quem prefere esperar |
| **Extended** | Como o Regular, e fica muito mais tempo na mesma versão | Quem não pode mudar logo. Tem custo a mais no período estendido |

Rodar **sem canal** está em desuso e deixa de existir em junho de 2027.

## A janela: qual horário

```hcl manutencao.tf
resource "google_container_cluster" "com_janela" {
  name             = "loja-com-janela"
  location         = "southamerica-east1"
  enable_autopilot = true

  release_channel {
    channel = "STABLE"
  }

  maintenance_policy {
    # terça a quinta, das 3h às 9h UTC: 0h às 6h em Brasília
    recurring_window {
      start_time = "2027-01-05T03:00:00Z"
      end_time   = "2027-01-05T09:00:00Z"
      recurrence = "FREQ=WEEKLY;BYDAY=TU,WE,TH"
    }

    # nada muda na semana da Black Friday
    maintenance_exclusion {
      exclusion_name = "black-friday"
      start_time     = "2027-11-15T00:00:00Z"
      end_time       = "2027-12-02T00:00:00Z"
      exclusion_options {
        scope = "NO_UPGRADES"
      }
    }
  }
}
```

> [!atencao] A janela não segura tudo
>
> Correções urgentes e consertos de nó podem acontecer fora dela. A janela é uma preferência forte. A proteção de verdade é a aplicação **aguentar** a troca de um nó a qualquer hora.

## Como os nós são trocados

| Estratégia | Como | Para |
| --- | --- | --- |
| **Surge** | Cria um nó novo, esvazia um velho, repete | O padrão, e a única no Autopilot |
| **Blue-green** | Cria o grupo novo **inteiro**, espera, depois apaga o velho | Volta rápida. Gasta o dobro durante a troca |

Ao esvaziar um nó, o GKE respeita o PodDisruptionBudget e o tempo de encerramento por **até uma hora**. Depois disso, segue em frente.

## O que a aplicação precisa ter

- [ ] Duas réplicas ou mais, em nós diferentes
- [ ] Um [PodDisruptionBudget](/conceitos/poddisruptionbudget) que **permita** tirar pelo menos uma
- [ ] Uma [readiness probe](/conceitos/probes) que diga a verdade
- [ ] [Encerramento limpo](/conceitos/encerramento-do-pod) ao receber SIGTERM
- [ ] Nenhuma API do Kubernetes que a próxima versão remove

```bash
# versões oferecidas em cada canal, na sua região
gcloud container get-server-config --region=southamerica-east1 \
  --format="yaml(channels)"

# o que o Google recomenda corrigir neste cluster
gcloud recommender insights list --project=loja-prod \
  --location=southamerica-east1 --insight-type=google.container.DiagnosisInsight
```

> [!dominio]
>
> Monte uma **fila de clusters**: teste no Rapid ou no Regular, produção no Stable. A mesma versão passa semanas no seu teste antes de chegar à produção, sem ninguém precisar lembrar. É o ensaio mais barato que existe.
