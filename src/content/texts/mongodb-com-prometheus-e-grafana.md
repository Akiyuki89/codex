> [!definicao]
>
> O **mongodb_exporter**, da Percona, consulta o MongoDB e publica os números no formato do [Prometheus](/conceitos/arquitetura-do-prometheus). O **Grafana** desenha o que o Prometheus guardou.

> [!analogia] Intérprete na reunião
>
> De um lado, alguém que só fala japonês. Do outro, alguém que só anota em português. O **intérprete** ouve um e repete para o outro, a cada quinze segundos. Ele não opina e não muda nada. Só traduz.

```animacao
interprete-na-reuniao-mongodb
```

## O caminho

**De 15 em 15 segundos**

```fluxo
MongoDB -> Exportador, porta 9216 -> Prometheus guarda -> Grafana desenha e avisa
```

## Um usuário para ele

```js exemplo
db.getSiblingDB("admin").createUser({
  user: "metricas", pwd: passwordPrompt(),
  roles: [{ role: "clusterMonitor", db: "admin" }, { role: "read", db: "local" }],
})
```

Ele vê números, e não as suas fichas.

## Subir

```yaml prometheus.yml
global: { scrape_interval: 5s }
scrape_configs:
  - job_name: mongodb
    static_configs: [{ targets: ["exportador:9216"] }]
    metric_relabel_configs:
      - source_labels: [__name__]
        regex: "mongodb_up|mongodb_ss_(connections|opcounters|opLatencies_latency|opLatencies_ops|globalLock_currentQueue|metrics_document|metrics_queryExecutor_scannedObjects|wt_cache_bytes_currently_in_the_cache|wt_cache_maximum_bytes_configured)|mongodb_members_.*|mongodb_mongod_replset_oplog_.*"
        action: keep
```

```bash subir.sh
docker run -d --name exportador percona/mongodb_exporter:0.47 \
  --mongodb.uri="mongodb://banco:27017" --mongodb.direct-connect \
  --collector.diagnosticdata --collector.replicasetstatus --compatible-mode > /dev/null
docker run -d --name prometheus -v "$PWD/prometheus.yml:/etc/prometheus/prometheus.yml:ro" prom/prometheus:v3.15.0 > /dev/null
```

Sem o filtro `metric_relabel_configs`, quantos números são?

```bash
bash subir.sh
sleep 40
perguntar() { docker exec prometheus promtool query instant http://localhost:9090 "$1"; }
perguntar 'scrape_samples_scraped{job="mongodb"}'
perguntar 'scrape_samples_post_metric_relabeling{job="mongodb"}'
```

```text saída
lidos:     7255
guardados: 58
```

Guardar tudo encheria o Prometheus com números que ninguém olha.

## As consultas do painel

```bash
perguntar 'sum(rate(mongodb_ss_opcounters{legacy_op_type=~"query|insert"}[30s])) by (legacy_op_type)'
perguntar 'rate(mongodb_ss_opLatencies_latency{op_type="reads"}[30s]) / rate(mongodb_ss_opLatencies_ops{op_type="reads"}[30s]) / 1000'
perguntar '100 * mongodb_ss_wt_cache_bytes_currently_in_the_cache / mongodb_ss_wt_cache_maximum_bytes_configured'
```

```text saída
{legacy_op_type="insert"} => 135.80543221728868
{legacy_op_type="query"} => 136.60546421856873
{op_type="reads"} => 0.10599267935578333
{} => 2.07957923412323
```

Na ordem: operações por segundo, milissegundos por leitura e porcentagem do cache. Cole cada uma em um painel do Grafana.

```ramos
Preciso montar tudo isso?
Uso o Atlas -> Ele já tem os gráficos. Dá para mandar ao Prometheus também
Já tenho Prometheus e Grafana -> Sim, é este caminho
Um servidor só, projeto pequeno -> mongostat e um alerta de disco bastam
```

> [!nao] Um exportador por membro
>
> Apontar um só para a réplica inteira mostra ora um servidor, ora outro. Suba um para **cada** `mongod`, com conexão direta.

> [!atencao] Os nomes mudam entre versões
>
> Um painel pronto da internet pode vir vazio, porque foi feito para outra versão do exportador. Abra `:9216/metrics`, procure o nome novo e troque.
