> [!definicao]
>
> Um **teste de falhas** provoca um problema de propósito, em condições controladas, para ver se o sistema e as pessoas reagem como o esperado.

> [!analogia] O simulado de incêndio
>
> Ninguém põe fogo no prédio. Toca-se o alarme em uma **terça às dez**, com todos avisados, e descobre-se que a porta do terceiro andar **está emperrada**. Conserta-se com calma. No incêndio de verdade, ela abre.

```animacao
porta-emperrada
```

## O roteiro

**Uma manhã de teste**

```fluxo
Escolher uma falha provável
Escrever o que deve acontecer
Combinar quem observa e quem pode parar
Provocar
Comparar o esperado com o que aconteceu
Consertar e marcar a repetição
```

O valor está no segundo passo. "O site deve ficar lento por até um minuto" pode ser provado errado. "Vamos ver o que acontece" não ensina nada.

## Do mais leve ao mais pesado

| Teste | Como |
| --- | --- |
| Restaurar o banco de ontem | Um clone, em um projeto de teste, com cronômetro |
| Uma VM some | Apague uma do grupo |
| O banco troca de zona | `gcloud sql instances failover` |
| Um serviço fica lento ou falha | Injeção no balanceador |
| Uma zona some | Tire a zona do grupo ou do cluster |
| A região some | Ative o plano de desastre, de ponta a ponta |

```bash
# uma máquina a menos: o grupo percebe e repõe?
gcloud compute instance-groups managed delete-instances loja-web \
  --region=southamerica-east1 --instances=web-x7k2

# o banco troca de zona: a API tenta de novo sozinha?
gcloud sql instances failover loja
```

## Falha pela porta da frente

O balanceador de aplicação sabe atrasar ou recusar uma parte dos pedidos, sem mexer no código:

```hcl falha.tf
resource "google_compute_url_map" "com_falha" {
  name            = "teste-com-falha"
  default_service = google_compute_backend_service.api.id

  host_rule {
    hosts        = ["teste.loja.example"]
    path_matcher = "teste"
  }

  path_matcher {
    name            = "teste"
    default_service = google_compute_backend_service.api.id

    route_rules {
      priority = 1
      match_rules {
        prefix_match = "/estoque"
      }
      route_action {
        weighted_backend_services {
          backend_service = google_compute_backend_service.api.id
          weight          = 100
        }
        fault_injection_policy {
          delay {
            percentage = 20 # um em cada cinco
            fixed_delay {
              seconds = 3
            }
          }
          abort {
            percentage  = 5
            http_status = 503
          }
        }
      }
    }
  }
}
```

A página do produto continua abrindo, com "estoque indisponível"? Ou trava inteira, esperando três segundos?

## Aguenta a Black Friday?

Um **teste de carga** responde. Três cuidados:

- Suba **devagar**: o que se procura é o **joelho**, o ponto em que o tempo dispara.
- Use dados variados. Mil pedidos iguais saem do cache e não provam nada.
- Peça **aumento de cota** antes, e não durante. E avise os fornecedores: o seu teste chega neles.

> [!atencao] O primeiro teste em produção
>
> Um dia ele faz sentido: só a produção tem o tráfego, os dados e as pessoas de verdade. Mas só depois de passar no ambiente de teste, no horário calmo, com o plantão presente e um comando pronto para voltar.

> [!nao] Testar só a ida
>
> A região reserva assumiu. Festa! E a **volta**? Os pedidos feitos lá precisam ir para casa. Muita gente descobre nesse momento que não planejou o retorno. O teste só acaba quando tudo voltou ao normal.

> [!dominio]
>
> Um teste que não achou nada ainda valeu: você mediu quanto tempo levou, quem foi avisado e se o painel mostrou. Anote o tempo de cada etapa. "Conseguimos restaurar o banco em **47 minutos**, medido em novembro" vale mais que qualquer slide sobre resiliência.
