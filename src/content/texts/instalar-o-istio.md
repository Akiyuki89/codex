> [!definicao]
>
> Instalar o Istio é colocar o **istiod** no cluster. Depois disso, nada acontece com os seus programas até você **ligar** o mesh em um namespace.

> [!analogia] A central de alarme
>
> O técnico instala a **central** na parede do corredor. A casa continua igual: nenhuma porta apita. O alarme só vale nos cômodos em que alguém colar o **sensor**. E dá para começar por um quartinho.

```animacao
central-de-alarme-istio
```

## Escolha um perfil

Um **perfil** é uma lista pronta de escolhas. Para começar, use o `demo`, que liga bastante coisa com pouca memória. Vamos desligar as duas portarias antigas que ele traz, porque o curso usa a [Gateway API](/conceitos/gateway-api-para-o-istio):

```yaml istio.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: demo
  components:
    ingressGateways:
      - { name: istio-ingressgateway, enabled: false }
    egressGateways:
      - { name: istio-egressgateway, enabled: false }
```

## Instale

```bash
istioctl install -f istio.yaml -y
```

```text saída
✔ Istio core installed ⛵️
✔ Istiod installed 🧠
✔ Installation complete
```

O `-y` responde "sim" à pergunta de confirmação. Sem ele, o comando mostra o que vai fazer e espera.

## Confira

```bash
kubectl get pods -n istio-system
istioctl version
```

```text saída
NAME                      READY   STATUS    RESTARTS   AGE
istiod-85bb5bc497-zq742   1/1     Running   0          6s
client version: 1.32.2
control plane version: 1.32.2
data plane version: none
```

O namespace `istio-system` é a casa do Istio. **1/1** quer dizer "uma caixa, e está pronta". Nenhum proxy aparece ainda, porque nenhum programa entrou no mesh.

## Ligue em um namespace

```bash
kubectl label namespace default istio-injection=enabled
```

```text saída
namespace/default labeled
```

A etiqueta diz ao Istio: "em todo pod **novo** daqui, coloque um proxy ao lado". Veja quem está ligado:

```bash
kubectl get namespaces -L istio-injection
```

```text saída
NAME                 STATUS   AGE     ISTIO-INJECTION
default              Active   6h50m   enabled
istio-system         Active   7s      
kube-node-lease      Active   6h50m   
kube-public          Active   6h50m   
kube-system          Active   6h50m   
local-path-storage   Active   6h50m   
```

## Prove que funciona

Crie um pod qualquer e conte as caixas:

```bash
kubectl create deployment teste --image=mccutchen/go-httpbin:v2.15.0
```

```bash
kubectl get pods
```

```text saída
NAME                     READY   STATUS    RESTARTS   AGE
teste-559ffc86f4-z4nhz   2/2     Running   0          6s
```

**2/2**: o seu programa e o proxy. Você pediu uma caixa, e o Istio acrescentou a outra.

```bash
kubectl delete deployment teste
```

```text saída
deployment.apps "teste" deleted from default namespace
```

**O que aconteceu**

```fluxo
Você pediu um pod
O Kubernetes perguntou ao istiod se havia algo a mudar
O istiod viu a etiqueta do namespace e acrescentou o proxy
O pod nasceu com duas caixas
```

> [!nao] Pod antigo continua 1/1
>
> A etiqueta só vale para pods criados **depois** dela. Para os que já existiam, peça cópias novas: `kubectl rollout restart deployment NOME`.

> [!atencao] Instalar e ligar são dois passos
>
> `istioctl install` coloca o comando central. A etiqueta no namespace liga o mesh ali. Um pod 2/2 mostra que deu certo.
