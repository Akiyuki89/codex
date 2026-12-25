> [!analogia] O salão alugado
>
> Você reservou para 200 pessoas e vieram 30. O aluguel é de **200**. O `request` é a reserva.

```animacao
salao-vazio
```

## Onde procurar, nesta ordem

1. **Reservas infladas.** Compare o pedido com o usado:

```promql
sum by (namespace) (kube_pod_container_resource_requests{resource="cpu"})
  - sum by (namespace) (rate(container_cpu_usage_seconds_total{container!=""}[1d]))
```

2. **Ambientes que ninguém usa.** Desligar à noite e no fim de semana tira cerca de 65% das horas.
3. **Máquinas mal escolhidas.** Consolidação, ARM e spot para o que aguenta.
4. **Tráfego.** NAT Gateway e conversa entre zonas cobram por gigabyte.
5. **Sobras.** Disco sem dono, balanceador esquecido, snapshot antigo.
6. **Logs.** Às vezes, custam mais que a aplicação.

```bash
kubectl get pv | grep -E "Released|Available"
kubectl get svc -A | grep LoadBalancer
```

## Dar nome à conta

O **OpenCost** divide o custo por namespace, label e aplicação. Duas etiquetas resolvem: `time` e `ambiente`.

> [!dominio]
>
> Quando o time vê o próprio número todo mês, metade do desperdício some **sem ninguém pedir**.

> [!nao] Cortar a segunda réplica
>
> Economiza alguns dólares, e a próxima troca de máquina vira queda.
