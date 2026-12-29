> [!definicao]
>
> O **cAdvisor** é um programa que mede quanto **cada contêiner** usa de processador, memória, disco e rede. No **Kubernetes** ele já vem embutido em cada máquina. No Docker comum, roda como mais um contêiner.

> [!analogia] O medidor de cada apartamento
>
> O relógio da rua diz quanto o **prédio** gastou de água. É o Node Exporter. Para saber qual apartamento deixou a torneira aberta, é preciso um **medidor em cada porta**. É o cAdvisor.

```animacao
medidor-de-cada-apartamento
```

## Ligar

**No Kubernetes**, não há o que instalar. O `kubelet`, o agente de cada máquina, mostra tudo em `/metrics/cadvisor`. O kube-prometheus-stack já coleta.

**No Docker**, em um servidor Linux:

```yaml compose.yaml
services:
  cadvisor:
    image: ghcr.io/google/cadvisor:v0.62.0
    ports: ["127.0.0.1:8080:8080"]
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:ro
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro
    devices: ["/dev/kmsg"]
```

Ele precisa enxergar bastante da máquina, sempre em modo só leitura. No Docker Desktop, do Windows e do Mac, os contêineres vivem em uma máquina virtual, e o cAdvisor não consegue ver os nomes deles.

## Dois contêineres problemáticos

Em um cluster de teste, ligamos dois *pods* com defeito:

- **`recibos`** faz contas sem parar e tem limite de 0,2 processador.
- **`relatorios`** pega mais e mais memória e tem limite de 96 MB.

É isto que o cAdvisor mostra sobre o primeiro, com alguns rótulos removidos para caber:

```text saída
container_cpu_cfs_burst_periods_total{container="app",namespace="default",pod="recibos"} 0
container_cpu_cfs_burst_seconds_total{container="app",namespace="default",pod="recibos"} 0
container_cpu_cfs_periods_total{container="app",namespace="default",pod="recibos"} 1362
container_cpu_cfs_throttled_periods_total{container="app",namespace="default",pod="recibos"} 1362
container_cpu_cfs_throttled_seconds_total{container="app",namespace="default",pod="recibos"} 106.552262
container_cpu_usage_seconds_total{container="app",cpu="total",namespace="default",pod="recibos"} 27.263364
container_memory_rss{container="app",namespace="default",pod="recibos"} 3.23584e+06
container_memory_usage_bytes{container="app",namespace="default",pod="recibos"} 3.493888e+06
container_memory_working_set_bytes{container="app",namespace="default",pod="recibos"} 3.489792e+06
container_memory_workingset_refault_anon_total{container="app",namespace="default",pod="recibos"} 0
container_memory_workingset_refault_file_total{container="app",namespace="default",pod="recibos"} 1
container_spec_cpu_period{container="app",namespace="default",pod="recibos"} 100000
container_spec_cpu_quota{container="app",namespace="default",pod="recibos"} 20000
container_spec_cpu_shares{container="app",namespace="default",pod="recibos"} 736
container_spec_memory_limit_bytes{container="app",namespace="default",pod="recibos"} 6.7108864e+07
container_spec_memory_reservation_limit_bytes{container="app",namespace="default",pod="recibos"} 0
container_spec_memory_swap_limit_bytes{container="app",namespace="default",pod="recibos"} 0
container_start_time_seconds{container="app",namespace="default",pod="recibos"} 1.798585938e+09
```

## Processador: quanto usa e quanto foi freado

```promql
sum by (pod) (
  rate(container_cpu_usage_seconds_total{container="app"}[1m])
)
```

```text resposta
{pod="recibos"} => 0.20020247836580915
{pod="relatorios"} => 0.0004433499481058641
```

O número está em **processadores**. 0,2 é um quinto de um núcleo. O `recibos` está usando exatamente o limite dele.

Isso é ruim? Depende: ele queria mais? O Linux divide o tempo em períodos de um décimo de segundo. Quem gasta a cota antes do fim **fica parado** até o próximo período. Chama-se ***throttling***, e há uma métrica para isso:

```promql
rate(container_cpu_cfs_throttled_periods_total{container="app"}[1m])
  /
rate(container_cpu_cfs_periods_total{container="app"}[1m])
```

```text resposta
pod="recibos" => 1
pod="relatorios" => 0
```

Perto de 1 quer dizer: freado em **quase todos** os períodos. É a explicação clássica de “o servidor está folgado, e a minha API está lenta”.

## Memória: quanto falta para o limite

Há várias métricas de memória. A que importa é a `working_set`, a que o Kubernetes usa para decidir:

```promql
container_memory_working_set_bytes{container="app"}
  /
container_spec_memory_limit_bytes{container="app"}
```

O `relatorios` cresce até bater no teto. A maior foto dos últimos dois minutos:

```text resposta
relatorios: 79 MB de 96
```

Foi a última visita antes da queda. Entre uma foto e outra, ele chegou aos 96. E o que acontece ao bater?

```bash
kubectl get pods
```

```text saída
NAME         READY   STATUS      RESTARTS      AGE
relatorios   0/1     OOMKilled   1 (37s ago)   83s
```

`OOMKilled` quer dizer morto por falta de memória. OOM vem de *out of memory*. Memória não dá para “frear”: ou tem, ou não tem.

| Recurso | Bateu no limite | O que o cliente sente |
| --- | --- | --- |
| Processador | é freado | lentidão |
| Memória | é morto e religado | pedidos que falham no meio |

## Cuidados com os rótulos

- Existem séries repetidas para o contêiner, para o *pod* e para grupos acima deles. Sem filtro, a soma sai **dobrada**. Use sempre `container!=""`.
- Há também um contêiner de apoio chamado `POD`. Filtre com `container!="POD"`.
- Cada contêiner novo cria dezenas de séries. Em um cluster que publica o dia todo, elas pesam. Descarte as que ninguém usa.

## O que alertar

- **Freado** em mais de 25% dos períodos por 15 minutos, em um serviço que atende gente.
- **Memória** acima de 90% do limite por 10 minutos.
- **Reinícios** que se repetem. Esse vem do kube-state-metrics.

> [!nao] Medir com container_memory_usage_bytes
>
> Ela inclui o cache de arquivos, que o Linux devolve quando precisa. O número parece sempre perto do teto e gera alarme falso. Use `working_set`.

> [!atencao] Sem limite, sem conta
>
> Se o contêiner não tem limite de memória, a métrica do limite vale 0, e a divisão dá infinito. Aproveite para descobrir quem está rodando sem limite nenhum.
