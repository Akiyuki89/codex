> [!definicao]
>
> Um **perfil** é um conjunto de valores já escolhidos: que peças instalar e com que tamanho. Você parte de um e muda só o que precisa.

> [!analogia] O combo da lanchonete
>
> "Número 3" já diz lanche, batata e bebida. Dá para pedir **sem cebola** ou trocar a bebida. Escolher item por item também funciona, só que ninguém faz isso com fila atrás.

```animacao
combo-da-lanchonete-istio
```

## Os perfis

| Perfil | Para quê | Portaria antiga de entrada |
| --- | --- | --- |
| **default** | Produção com sidecar | Sim |
| **minimal** | Só o istiod | Não |
| **ambient** | Mesh sem sidecar | Não |
| **demo** | Estudo: pouca memória, muito registro | Sim, e a de saída também |
| **remote** | Cluster comandado por um istiod de fora | Não |
| **empty** | Nada: base para montar o seu | Não |
| **preview** | Novidades ainda experimentais | Sim |

A "portaria antiga" é o `istio-ingressgateway`, um proxy criado na instalação. Com a [Gateway API](/conceitos/gateway-api-para-o-istio), cada Gateway cria o próprio proxy, e ela deixa de ser necessária. Por isso `minimal` costuma ser um bom começo para sidecar.

## Compare sem instalar

`istioctl manifest generate` escreve o que **seria** aplicado, sem tocar no cluster. Conte as peças que rodam em cada perfil:

```bash
for perfil in minimal default demo ambient; do
  echo "$perfil: $(istioctl manifest generate --set profile=$perfil |
    grep -A4 -E '^kind: (Deployment|DaemonSet)' | grep -oE '^  name: .*' |
    cut -d: -f2 | sort | paste -sd,)"
done
```

```text saída
minimal: istiod
default: istio-ingressgateway, istiod
demo: istio-egressgateway, istio-ingressgateway, istiod
ambient: istio-cni-node, istiod, ztunnel
```

E a memória que o istiod reserva em dois deles:

```bash
for perfil in default demo; do
  istioctl manifest generate --set profile=$perfil | grep -B1 -A3 'memory' | grep -m1 'memory'
done
```

```text saída
default: cpu: 500m memory: 2048Mi
demo: cpu: 10m memory: 100Mi
```

O `demo` pede uma fração do que o `default` pede. É por isso que ele cabe no notebook, e por isso que não aguenta produção.

## Perfil de plataforma

Além do perfil principal, há um ajuste para o lugar em que o cluster roda. Os dois se somam:

```bash trecho
istioctl install --set profile=ambient --set values.global.platform=gke
```

Os valores aceitos incluem `gke`, `eks`, `openshift`, `k3d`, `k3s`, `microk8s` e `minikube`. O artigo de cada plataforma diz quando usar.

```ramos
Qual perfil?
Estudo com sidecar -> demo
Produção com sidecar e Gateway API -> minimal
Produção com sidecar e o gateway clássico -> default
Sem sidecar -> ambient
```

> [!nao] Levar o demo para produção
>
> Ele liga rastros e registros de **tudo** e reserva pouca memória. No primeiro pico, o istiod é morto pelo Kubernetes por falta de memória. Comece produção por `default`, `minimal` ou `ambient`.

> [!atencao] Peça o combo e tire a cebola
>
> O perfil escolhe as peças, e `--set` muda o detalhe. Gere o manifesto antes de instalar para saber exatamente o que vai entrar.
