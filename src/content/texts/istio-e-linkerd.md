| | Istio | Linkerd | Cilium |
| --- | --- | --- | --- |
| **Ponto forte** | Tem tudo | Simplicidade | Já é a sua rede |
| **Proxy** | Envoy, ou ambient | Próprio, em Rust | eBPF e Envoy por máquina |
| **Aprender** | Mais | Menos | Médio |
| **Escolha se** | Precisa de regras finas | Quer mTLS e métricas | Já usa Cilium |

> [!atencao] Linkerd: leia a licença de uso
>
> O código é aberto, mas os pacotes **estáveis** prontos são distribuídos por uma empresa, com condições para empresas maiores. Confira antes de adotar.

## Istio no modo ambient

```bash
istioctl install --set profile=ambient
kubectl label namespace loja istio.io/dataplane-mode=ambient
```

Nenhum pod reinicia. O tráfego do namespace já passa criptografado.

## Exigir criptografia

> [!analogia]
>
> Primeiro a porta aceita chave **e** crachá. Quando todos tiverem crachá, você aposenta a chave.

```yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: loja
spec:
  mtls:
    mode: STRICT              # antes, deixe em PERMISSIVE e observe
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: pagamentos-so-de-pedidos
  namespace: loja
spec:
  selector:
    matchLabels: { app: pagamentos }
  action: ALLOW
  rules:
    - from:
        - source:
            principals: ["cluster.local/ns/loja/sa/pedidos"]
```

A regra fala do **serviço** `pedidos`, pela service account dele. Não importa em qual IP esteja.

> [!nao] STRICT no primeiro dia
>
> Quem ainda não está na malha, como um CronJob antigo ou o Prometheus, para de falar com os serviços na mesma hora.
