> [!definicao]
>
> O **Node Exporter** é o exporter oficial para **máquinas Linux**. Ele lê o que o sistema já sabe sobre processador, memória, disco e rede e mostra em `/metrics`, na porta 9100.

> [!analogia] O painel do carro
>
> O motor, o tanque e o radiador já existem e já têm temperatura e nível. O painel **não faz o carro andar**: só coloca tudo em um lugar onde dá para olhar. O Node Exporter é o painel que faltava no seu servidor.

```animacao
painel-do-servidor
```

## Instalar

É um executável só, sem configuração:

```bash
tar xzf node_exporter-1.13.1.linux-amd64.tar.gz
sudo install -m 755 node_exporter-1.13.1.linux-amd64/node_exporter /usr/local/bin/
```

Rode como um serviço do systemd, com um usuário próprio, do mesmo jeito que o Prometheus. E acrescente a visita:

```yaml prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: maquinas
    static_configs:
      - targets: ["localhost:9100"]
```

## Processador

O Linux conta quantos **segundos** cada núcleo passou em cada atividade. Uma delas é não fazer nada, `idle`. O uso é o que sobra:

```promql
1 - avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[5m]))
```

Durante o teste, dois programas ocuparam dois dos 16 núcleos:

```text resposta
{} => 0.20064109432491417
```

O número vai de 0 a 1. Multiplique por 100 para ter a porcentagem. Os outros modos contam **em que** o tempo foi gasto:

```text saída
{mode="idle"} => 0.7993589056750858
{mode="user"} => 0.16489428193864247
{mode="softirq"} => 0.04107289546054818
{mode="system"} => 0.020536447730269587
```

- `user`: os seus programas.
- `system`: o próprio Linux, a pedido deles.
- `iowait`: parado esperando o disco. Alto e constante indica disco lento.
- `steal`: em máquina virtual, tempo que o dono do servidor deu a outro cliente.

## Memória

Aqui mora a confusão mais comum:

```text saída
MemFree         1.0 GB
MemAvailable    8.2 GB
MemTotal       15.5 GB
```

O `MemFree` assusta. Parece que a memória acabou! Só que o Linux usa a memória ociosa para guardar cópias de arquivos, o **cache**, e devolve na hora se alguém precisar. O que vale é o **`MemAvailable`**, o que dá para usar de verdade:

```promql
1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes
```

```text resposta
{instance="localhost:9100", job="maquinas"} => 0.46872482731507314
```

## Disco

```promql
1 - node_filesystem_avail_bytes{mountpoint="/"}
      / node_filesystem_size_bytes{mountpoint="/"}
```

Disco com 85% há dois anos não é problema. Com 60%, enchendo depressa, é. Por isso a consulta que serve de alerta é outra:

```promql
predict_linear(node_filesystem_avail_bytes{mountpoint="/"}[6h], 24*3600) < 0
```

Em português: “se continuar no ritmo das últimas 6 horas, acaba em menos de um dia?”.

Existe ainda o limite de **quantidade** de arquivos, os *inodes*. Milhões de arquivinhos enchem o disco com espaço sobrando. A métrica é `node_filesystem_files_free`.

## Rede

```promql
rate(node_network_receive_bytes_total{device="eth0"}[5m])
```

São bytes por segundo chegando. Multiplique por 8 para comparar com a velocidade contratada, que é em **bits**. Para a saída, troque `receive` por `transmit`.

## Métricas dos seus scripts

O backup roda uma vez por noite. Ele não tem página `/metrics`. Mas consegue escrever um arquivo:

```bash backup.sh
#!/bin/bash
set -euo pipefail
# … faz o backup …
D=/var/lib/node_exporter/textos
echo "backup_ultimo_sucesso_timestamp_seconds $(date +%s)" > "$D/backup.tmp"
mv "$D/backup.tmp" "$D/backup.prom"
```

Ligue o exporter com `--collector.textfile.directory=/var/lib/node_exporter/textos`, e o número aparece junto com os outros:

```text resposta
backup_ultimo_sucesso_timestamp_seconds{instance="localhost:9100", job="maquinas"} => 1798586037
```

O `mv` no fim garante que ninguém leia um arquivo pela metade. E a linha só roda se tudo antes deu certo, por causa do `set -e`.

## Contêiner ou direto na máquina?

Direto na máquina, se puder. Em um contêiner, ele enxerga o contêiner. Para ver a máquina de fora, é preciso montar o disco dela e avisar com `--path.rootfs`. Funciona, com mais peças para errar.

> [!nao] Alerta de processador acima de 80%
>
> Um processador ocupado está trabalhando, e isso é bom. Alerte pelo que o **cliente** sente. Use o processador para explicar.

> [!atencao] A porta 9100 conta demais
>
> Versão do sistema, discos, usuários de rede. Libere-a só para o endereço do Prometheus, no firewall.
