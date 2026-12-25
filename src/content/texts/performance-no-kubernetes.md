> [!analogia]
>
> Chegou atrasado. Foi o elevador, o trânsito ou você acordou tarde? Trocar o elevador **sem saber** é caro e não ajuda.

## Os culpados comuns

| Sintoma | Culpado | Saída |
| --- | --- | --- |
| p99 alto, CPU média baixa | Freio pelo limite | Tirar ou subir o limite de CPU |
| 5 segundos cravados, às vezes | DNS | `ndots`, NodeLocal DNSCache |
| Lento só no primeiro pedido | Conexão nova a cada vez | keep-alive, pool |
| Lento só entre zonas | Distância | `trafficDistribution: PreferSameZone` |
| Um pod carregado, outros não | gRPC em uma conexão só | Balancear no cliente |
| Lento depois do deploy | Início a frio | Aquecer antes de ficar pronto |

## O freio

```promql
100 * rate(container_cpu_cfs_throttled_periods_total[5m])
    / rate(container_cpu_cfs_periods_total[5m])
```

Passou de uns 5% em uma API? A cada 100 ms, o container gasta a cota e **fica parado** até o próximo período.

## Subir mais rápido

1. **Imagem menor.** 1,2 GB contra 150 MB são muitos segundos em máquina nova.
2. **Menos coisa no início:** conexões em paralelo, sem migration.
3. **Mais CPU para começar**, no caso do Java.
4. **`startupProbe`** com intervalo curto, para perceber logo que ficou pronto.

> [!nao] Ajustar parâmetros do kernel como primeira medida
>
> `sysctl` copiado de um blog raramente ajuda e às vezes piora. Antes dele vêm o índice que falta no banco e a consulta dentro do laço.
