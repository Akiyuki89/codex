> [!definicao]
>
> O **AKS** tem um **complemento oficial** de Istio: um comando liga, e a Microsoft cuida do istiod. Se ele não atende, dá para instalar o de código aberto por conta própria. Os dois no mesmo cluster, não.

> [!analogia] Carro com motorista
>
> Você diz aonde ir e olha a paisagem. A manutenção, o seguro e a troca de pneu são **dele**. Em troca, há coisas que não pode: mexer no motor, trocar o volante, entrar em estrada de terra.

```animacao
carro-com-motorista-istio
```

## Ligar o complemento

```bash trecho
az aks mesh get-revisions --location brazilsouth -o table        # o que há para esta região
az aks mesh enable --resource-group loja --name mesh --revision asm-X-Y
az aks get-credentials --resource-group loja --name mesh
kubectl get pods -n aks-istio-system
```

Troque `asm-X-Y` por uma revisão da lista. Sem `--revision`, entra a **penúltima**, e não a mais nova.

## Ligar em um namespace

A etiqueta comum não funciona aqui. Use a da revisão instalada:

```bash trecho
az aks show --resource-group loja --name mesh --query 'serviceMeshProfile.istio.revisions' -o tsv
kubectl label namespace default istio.io/rev=asm-X-Y
```

E o istioctl precisa saber onde o Istio mora:

```bash trecho
istioctl proxy-status --istioNamespace aks-istio-system
```

## O que o complemento não faz

Em dezembro de 2026, a documentação da Microsoft lista:

| Fica de fora | O que usar no lugar |
| --- | --- |
| Modo **ambient** | Istio de código aberto |
| Vários clusters | Istio de código aberto |
| `ProxyConfig`, `WorkloadEntry`, `WorkloadGroup`, `WasmPlugin` | Istio de código aberto |
| Parte do `MeshConfig` | Só os campos que ela lista |
| Atualização automática | Você dispara com `az aks mesh upgrade` |

`EnvoyFilter` é aceito, e os problemas causados por ele não têm suporte.

> [!sim] A atualização que trava o cluster
>
> O complemento não se atualiza com o AKS. Uma revisão velha demais pode **impedir** a atualização automática do cluster. Ponha as duas no mesmo calendário.

## Istio por conta própria

A instalação é a comum. O balanceador do Azure confere se a porta responde com 200 em `/`, e muitos aplicativos não respondem. A anotação troca a conferência para TCP:

```yaml entrada.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: loja }
spec:
  gatewayClassName: istio
  infrastructure:
    annotations:
      service.beta.kubernetes.io/port_80_health-probe_protocol: tcp
      service.beta.kubernetes.io/port_443_health-probe_protocol: tcp
  listeners:
    - { name: http, port: 80, protocol: HTTP }
```

É uma anotação **por porta**. Sem ela, o balanceador acha que ninguém está vivo e não manda tráfego.

```ramos
Complemento ou próprio?
Sidecar, um cluster, quero suporte da Microsoft -> Complemento
Quero ambient, vários clusters ou extensões -> Próprio
Já tenho Istio próprio e quero trocar -> Remova tudo antes, inclusive os CRDs
```

> [!nao] Usar istio-injection=enabled no complemento
>
> A etiqueta é ignorada, o pod nasce **1/1**, e nada avisa. Com o complemento, é sempre `istio.io/rev=asm-X-Y`.

> [!atencao] Motorista particular, sem mexer no motor
>
> O complemento cuida do istiod e limita ambient, vários clusters e extensões. A etiqueta é a da revisão. Este artigo vem das documentações da Microsoft e do Istio: nenhum cluster no Azure foi criado para o curso.
