> [!definicao]
>
> O Kubernetes da **DigitalOcean** (DOKS) é mais enxuto que os das grandes nuvens. O Istio se instala do jeito comum. Os cuidados são a **rede**, que é o Cilium, e o **tamanho** das máquinas.

> [!analogia] Morar em apartamento pequeno
>
> Cabe tudo, se você **medir antes**. O sofá de quatro lugares da casa antiga não passa na porta, e a parede do banheiro não aceita prego. Quem mede compra um menor e vive bem.

```animacao
apartamento-pequeno-istio
```

## A conta da memória

Uma máquina de 2 GB tem, livre para os seus pods, bem menos que isso. O que o Istio **reserva**:

| Peça | Reserva padrão |
| --- | --- |
| istiod (perfil `default`) | 500m de processador e 2 GB |
| Cada sidecar | 100m e 128 MB |
| ztunnel, por máquina | 200m e 512 MB |

O istiod no tamanho padrão **não cabe** em uma máquina de 2 GB. Diga um tamanho realista para um cluster pequeno:

```yaml pequeno.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  values:
    pilot:
      resources: { requests: { cpu: 100m, memory: 256Mi } }
    ztunnel:
      resources: { requests: { cpu: 50m, memory: 128Mi } }
```

Confira o resultado antes de aplicar:

```bash
istioctl manifest generate -f pequeno.yaml > pequeno.txt
grep -A3 'requests:' pequeno.txt | grep -E 'cpu|memory' | paste - -
```

```text saída
istio-cni-node   100m 100Mi
ztunnel          50m 128Mi
istiod           100m 256Mi
```

## A rede é o Cilium

O DOKS usa o **Cilium** como rede. O Istio funciona sobre ele, com três observações da documentação:

- O Cilium apaga, por padrão, plugins de rede que não conhece. Para o agente do Istio ficar, ele precisa de `cni.exclusive=false`. No DOKS quem configura o Cilium é a DigitalOcean: **teste em um cluster descartável** antes de contar com o ambient.
- `bpf.masquerade=true` quebra as sondas de saúde no ambient.
- Com políticas de rede que negam tudo, as sondas são bloqueadas. É preciso liberar o endereço `169.254.7.127`, de onde elas parecem vir.

```ramos
O agente do Istio ficou no lugar?
Pods com HBONE em istioctl ztunnel-config workloads -> Sim, siga
Pods com TCP, mesmo com a etiqueta -> A etapa foi apagada: use sidecar com istio-init
```

## O balanceador

Cada Gateway cria um balanceador, cobrado por mês. Dê nome a ele e ligue o repasse do endereço do visitante:

```yaml trecho
infrastructure:
  annotations:
    service.beta.kubernetes.io/do-loadbalancer-name: loja
    service.beta.kubernetes.io/do-loadbalancer-enable-proxy-protocol: "true"
```

Com o repasse ligado aqui, o gateway também precisa ser avisado, como em [O IP verdadeiro do visitante](/conceitos/ip-verdadeiro-do-visitante-no-istio). Um lado só ligado derruba **tudo**.

Para economizar, use um Gateway para vários domínios.

> [!nao] Um Gateway por serviço
>
> São dez serviços, dez balanceadores e dez cobranças. Um Gateway atende todos: quem separa são as HTTPRoutes.

> [!atencao] Meça antes de mudar
>
> Reduza as reservas, confira se o Cilium deixou o agente no lugar e divida um balanceador. As reservas foram geradas aqui; os pontos do DOKS vêm das documentações da DigitalOcean, do Cilium e do Istio.
