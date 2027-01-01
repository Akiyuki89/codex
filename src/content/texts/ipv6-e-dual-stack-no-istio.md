> [!definicao]
>
> O **IPv4** tem uns 4 bilhões de endereços, e eles acabaram. O **IPv6** tem de sobra, com cara de `fd00:10:96::1a2b`. Como ninguém troca tudo em um dia, existe o **dual-stack**: cada pod e cada serviço com **um endereço de cada tipo**, e quem chama usa o que souber.

> [!analogia] O prédio de esquina
>
> O prédio fica na esquina e tem **duas portas**, uma para cada rua. O carteiro que só conhece a rua velha entra por ela. O novo, pela outra. Os dois chegam à **mesma portaria**. Mas não adianta pintar um número na parede da rua nova se ninguém **abriu a porta** ali.

```animacao
predio-de-esquina-istio
```

## Três camadas, nessa ordem

**Quem precisa aceitar os dois**

```fluxo
O cluster: nós, pods e serviços com as duas faixas
O Istio: istiod e proxies com o dual-stack ligado
O programa: escutando nos dois tipos de endereço
```

Falhou uma, as de cima não adiantam.

## O seu cluster aceita?

Pergunte a um serviço que todo cluster tem:

```bash
kubectl get service kubernetes -o json | jq -c '.spec | {ipFamilies, ipFamilyPolicy, clusterIPs}'
```

```text saída
{"ipFamilies":["IPv4"],"ipFamilyPolicy":"SingleStack","clusterIPs":["10.96.0.1"]}
```

Só `IPv4`, e um endereço. Este cluster não é dual-stack, e o que vem a seguir é da documentação do projeto. Peça os dois a um cluster assim e veja o que ele responde:

```yaml exige.yaml
apiVersion: v1
kind: Service
metadata: { name: duas-portas }
spec:
  ipFamilyPolicy: RequireDualStack
  selector: { app: frete }
  ports: [{ name: http, port: 80 }]
```

```bash
kubectl apply -f exige.yaml
```

```text saída
The Service "duas-portas" is invalid: spec.ipFamilyPolicy: Invalid value: "RequireDualStack": this 
cluster is not configured for dual-stack services
```

A recusa é do Kubernetes, e o Istio nem entrou na conversa.

| `ipFamilyPolicy` | Significa |
| --- | --- |
| `SingleStack` | Um tipo só: é o padrão |
| `PreferDualStack` | Os dois, se der |
| `RequireDualStack` | Os dois, ou recuse |

## Um cluster de estudo com os dois

```yaml kind-dual.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
networking:
  ipFamily: dual
```

A rede do Docker também precisa ter IPv6 ligado.

## O que ligar no Istio

```yaml dual.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  meshConfig:
    defaultConfig:
      proxyMetadata:
        ISTIO_DUAL_STACK: "true"      # nos proxies
  values:
    pilot:
      env:
        ISTIO_DUAL_STACK: "true"      # no istiod
      ipFamilyPolicy: RequireDualStack
```

Depois da instalação, reinicie os pods, para os proxies nascerem com a opção. O proxy passa a escutar em `0.0.0.0` e em `::`, que é o "qualquer endereço" do IPv6.

```bash
istioctl proxy-config listeners deploy/site -o json |
  jq -c '.[] | select(.name == "virtualInbound") | {address, additionalAddresses}'
```

Em um proxy com dual-stack, `additionalAddresses` aparece com o `::`.

## O programa abriu a porta?

O defeito mais comum mora aqui. Um programa que escuta em `0.0.0.0` só atende IPv4.

| Escuta em | Atende |
| --- | --- |
| `127.0.0.1` | Só o próprio pod, por IPv4 |
| `0.0.0.0` | Todos, por IPv4 |
| `::` | Todos, por IPv6, e em geral por IPv4 também |

O "em geral" depende do sistema e da linguagem. Teste com os dois tipos:

```bash
curl -4 http://frete
curl -6 http://frete
```

## Vale a pena?

```ramos
Por que IPv6?
Acabaram os endereços da minha rede privada -> Vale: é o motivo mais comum
Um cliente ou uma lei exige -> Vale, talvez só na entrada
Só quero a entrada em IPv6 -> O balanceador da nuvem resolve, sem mexer no mesh
Nenhum motivo agora -> Espere, mas escreva programas que escutem nos dois tipos
```

> [!nao] Endereço também aparece nas regras
>
> Listas de IP em políticas de acesso, limites e painéis foram escritas pensando em IPv4. Com os dois tipos, o mesmo cliente chega com **duas caras**. Revise as listas antes de ligar, ou alguém entra pela porta que ninguém vigiava.

> [!atencao] Uma esquina, duas portas
>
> O cluster nasce dual-stack, o Istio liga em dois lugares, e o programa escuta nos dois. Confira de baixo para cima.
