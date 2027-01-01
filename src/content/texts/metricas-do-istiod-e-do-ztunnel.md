> [!definicao]
>
> O **istiod** e o **ztunnel** também publicam métricas sobre si. As do istiod dizem se as regras chegam aos proxies e se os certificados saem. As do ztunnel dizem quanto passa por cada máquina.

> [!analogia] O termômetro da creche
>
> Todo mundo mede a febre das crianças. E a da **professora**? Se ela adoece, ninguém troca fralda, ninguém serve o almoço, e as trinta crianças sentem ao mesmo tempo. Uma medida por dia, nela, vale por trinta.

```animacao
febre-da-professora-istio
```

## A página do istiod

```bash
kubectl exec deploy/site -- curl -s istiod.istio-system:15014/metrics > istiod.txt
grep -E '^(pilot_xds\{|pilot_services|pilot_total_xds_rejects|citadel_server_csr_count|citadel_server_success)' istiod.txt
```

```text saída
citadel_server_csr_count 146
citadel_server_success_cert_issuance_count 146
pilot_services 7
pilot_xds{...} 5
pilot_xds{...} 0
```

- `pilot_xds`: quantos proxies estão ligados a este istiod.
- `pilot_services`: quantos serviços ele conhece.
- `citadel_server_csr_count`: quantos pedidos de certificado chegaram. "Citadel" é o nome antigo da autoridade.

## Quanto uma regra demora a chegar

```bash
grep -E '^pilot_proxy_convergence_time_bucket' istiod.txt
```

```text gavetas de tempo, em segundos
convergence_time_bucket{le="0.1"} 616
convergence_time_bucket{le="0.5"} 616
convergence_time_bucket{le="30"} 616
convergence_time_bucket{le="+Inf"} 616
convergence_time_count 616
```

É o tempo entre a mudança e o proxy receber. Em um cluster pequeno, tudo cai na primeira gaveta. Quando o p99 passa de alguns segundos, o istiod está apertado, e um pod recém-nascido pode receber tráfego antes de os vizinhos saberem dele.

## Os que merecem alarme

| Métrica do istiod | Preocupa quando |
| --- | --- |
| `pilot_proxy_convergence_time` | p99 acima de alguns segundos |
| `pilot_total_xds_rejects` | Sobe: algum proxy **recusou** a configuração |
| `pilot_xds_push_errors` ou `pilot_xds_send_time` | Crescem sem parar |
| `citadel_server_csr_sign_err_count` | Maior que zero: alguém ficou sem documento |
| `citadel_server_root_cert_expiry_seconds` | Menos de um mês |
| `galley_validation_failed` | Sobe: alguém insiste em aplicar regra inválida |

## A página do ztunnel

No [modo ambient](/conceitos/modo-ambient), há um ztunnel por máquina. Trocamos a loja para esse modo e mandamos vinte pedidos:

```bash
IP=$(kubectl get pod -n istio-system -l app=ztunnel -o jsonpath='{.items[0].status.podIP}')
kubectl exec deploy/site -- curl -s $IP:15020/metrics > ztunnel.txt
grep '^istio_tcp_connections_opened_total' ztunnel.txt | grep 'destination_workload="frete'
```

```text saída
reporter="source" source_workload="site" destination_workload="frete-v1" connection_security_policy="mutual_tls" } 10
reporter="source" source_workload="site" destination_workload="frete-v1" connection_security_policy="mutual_tls" } 1
reporter="destination" source_workload="site" destination_workload="frete-v2" connection_security_policy="mutual_tls" } 13
reporter="source" source_workload="site" destination_workload="frete-v2" connection_security_policy="mutual_tls" } 13
reporter="source" source_workload="site" destination_workload="frete-v2" connection_security_policy="mutual_tls" } 1
reporter="destination" source_workload="site" destination_workload="frete-v2" connection_security_policy="mutual_tls" } 1
reporter="destination" source_workload="site" destination_workload="frete-v1" connection_security_policy="mutual_tls" } 1
reporter="destination" source_workload="site" destination_workload="frete-v1" connection_security_policy="mutual_tls" } 10
```

Conexões, e não pedidos: o ztunnel trabalha na camada 4. Cada `curl` abriu a sua.

```bash
grep '^# TYPE' ztunnel.txt | awk '{print $3}' | grep -v '^istio_tcp'
```

```text o que mais ele publica
process_open_fds
process_max_fds
tokio_num_workers
tokio_global_queue_depth
tokio_num_alive_tasks
tokio_worker_total_busy_duration_seconds
tokio_worker_park_count
tokio_worker_park_unpark_count
istio_build
istio_xds_connection_terminations
istio_xds_message
istio_xds_message_bytes
istio_dns_requests
workload_manager_active_proxy_count
```

`workload_manager_active_proxy_count` diz quantos pods daquela máquina estão sob a guarda dele. Se um pod está no namespace certo e não entra nessa conta, a proteção dele não está valendo.

**Uma regra não fez efeito. Onde olhar?**

```fluxo
O istiod aceitou? galley_validation_failed
O istiod mandou? pilot_proxy_convergence_time
O proxy aceitou? pilot_total_xds_rejects
Aceitou e não funciona: a regra está errada, e não o caminho
```

> [!nao] Vigiar só a CPU do istiod
>
> Ele pode estar com 10% de CPU e uma configuração rejeitada há dois dias, com todos os proxies parados na versão antiga. O estado dele é "a regra chegou?", e não "quanto gasta?".

> [!atencao] Meça a professora
>
> Um istiod doente aparece em todos os serviços de uma vez. Convergência, rejeições e certificados são os três primeiros alarmes. No ambient, some o ztunnel de cada máquina.
