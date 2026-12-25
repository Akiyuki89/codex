```ramos
O que ele faz?
Roda sempre, e as cópias são iguais: Deployment
Roda sempre, e cada cópia tem o seu disco: StatefulSet
Um em cada máquina: DaemonSet
Faz a tarefa e termina: Job
Faz a tarefa todo dia às 3h: CronJob
```

> [!analogia] A empresa
>
> **Deployment** são os atendentes: qualquer um serve. **StatefulSet** são os contadores: cada um com a própria pasta de clientes. **DaemonSet** é o porteiro de cada prédio. **Job** é a equipe de mudança. **CronJob** é a faxina de toda noite.

## Exemplos

| Caso | Use |
| --- | --- |
| API, site, BFF | Deployment |
| Worker que consome uma fila | Deployment |
| Kafka, Elasticsearch | StatefulSet, por meio de um operator |
| Coletor de logs | DaemonSet |
| Migration do banco | Job |
| Relatório da madrugada | CronJob |

> [!dominio]
>
> Na dúvida, é **Deployment**. Mais de nove em cada dez vezes, a dúvida nem existe.

> [!nao] Deployment com um disco compartilhado para banco
>
> No rolling update, o pod novo e o antigo abrem os **mesmos arquivos** ao mesmo tempo. É um jeito eficiente de corromper dados.
