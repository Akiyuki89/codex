> [!analogia]
>
> O kube-proxy não carrega as cartas. Ele **atualiza a lista de endereços** na parede de cada agência. Quem entrega é o kernel.

```fluxo
O pacote sai para 10.96.0.20, que é um Service
O kernel consulta as regras do node
Troca o destino por 10.244.1.5, que é um pod
O pacote segue
```

## Os modos

| Modo | Situação |
| --- | --- |
| **iptables** | O padrão hoje. Fica lento com milhares de Services |
| **nftables** | Estável desde a 1.33. É o futuro padrão |
| **IPVS** | Em desuso desde a 1.35. Desligado por padrão na 1.40 e removido na 1.43 |
| **eBPF** | Sem kube-proxy: Cilium ou Calico fazem o trabalho |

Descubra o seu:

```bash
kubectl get configmap kube-proxy -n kube-system -o yaml | grep "mode:"
```

> [!atencao] Usa IPVS?
>
> Muito guia antigo recomenda o IPVS "por desempenho". Hoje, a indicação é o **nftables**, que exige kernel 5.13 ou mais novo.

## Isso importa para você?

Com dezenas de Services, não: qualquer modo serve. Com milhares, ou com muita conexão nova por segundo, a diferença aparece na latência.

> [!sim] Por que tanta gente fala em eBPF
>
> São programas pequenos rodando dentro do kernel, com segurança. Decidem o destino cedo, sem percorrer uma lista de regras, e ainda **mostram** o tráfego.
