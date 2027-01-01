> [!definicao]
>
> **Failover** é passar o tráfego para outro lugar quando o de costume falha. O Istio compara a **localidade** de quem chama com a de cada pod: região, zona, subzona. Enquanto houver pods saudáveis por perto, usa esses. Quando acabam, desce para a região seguinte da lista.

> [!analogia] A farmácia de plantão
>
> Você vai sempre à farmácia da **sua rua**. Na noite em que ela fecha, um papel na porta diz: "**plantão na rua das Flores**". Ninguém vai até lá em dia normal: é longe. E a do plantão sabe que, naquela noite, atende **dois bairros**. Se não tiver gente para isso, fecham as duas.

```animacao
farmacia-de-plantao-istio
```

## A regra

```yaml plantao.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete, namespace: loja }
spec:
  host: frete.loja.svc.cluster.local
  trafficPolicy:
    loadBalancer:
      localityLbSetting:
        enabled: true
        failover:
          - { from: sul, to: norte }
          - { from: norte, to: sul }
    outlierDetection:                 # sem isto, nada muda na falha
      consecutive5xxErrors: 2
      interval: 5s
      baseEjectionTime: 30s
```

De onde vem a região? Do rótulo `topology.kubernetes.io/region` da **máquina**, que as nuvens já preenchem. O laboratório tem uma máquina só. Então a região vai escrita no próprio pod, com o rótulo `istio-locality`, e o `frete` roda em dois Deployments: `frete-sul` e `frete-norte`. Para o proxy, a conta é a mesma que ele faria entre dois clusters.

```yaml trecho de frete-norte
  template:
    metadata:
      labels: { app: frete, lado: norte, istio-locality: norte.norte-a }
```

```bash dez.sh
for i in $(seq 10); do
  kubectl exec -n loja deploy/site -- curl -s http://frete
done | sort | uniq -c
```

```bash
kubectl apply -f plantao.yaml
bash dez.sh
```

```text saída
destinationrule.networking.istio.io/frete created
     10 frete do sul
```

O `site` está no sul, e as dez chamadas ficaram no sul. O norte continua na lista, à espera.

## O ensaio da queda

Tire o `frete` do sul do ar e repita. Depois, devolva:

```bash
kubectl scale deploy/frete-sul -n loja --replicas=0
bash dez.sh
kubectl scale deploy/frete-sul -n loja --replicas=1
bash dez.sh
```

```text saída
deployment.apps/frete-sul scaled
     10 frete do norte
deployment.apps/frete-sul scaled
     10 frete do sul
```

Ninguém mudou endereço nenhum. Quando o sul voltou, o tráfego voltou junto.

Com dois clusters, a regra é a mesma, aplicada **nos dois**, porque cada istiod lê só o seu cluster.

**O que o proxy faz a cada pedido**

```fluxo
Separa os pods por distância: mesma zona, mesma região, região da lista
Usa o grupo mais próximo que tem pods saudáveis
Se parte do grupo cai, manda só uma parte para o seguinte
Quando o grupo volta, o tráfego volta sozinho
```

O terceiro passo evita um salto brusco. Pela documentação do Envoy, o excesso só começa a vazar quando os saudáveis do grupo ficam abaixo de uns 70%.

## O que o mesh não vê

- **A entrada**: o cliente chega por um domínio. Se a região inteira caiu, quem o leva para a outra é o **DNS** ou o balanceador global;
- **o banco**: o `frete` de lá precisa de dados. Réplica só de leitura aguenta consulta, e não compra;
- **o tamanho**: o norte recebe o dobro. Sem folga, cai também.

| Peça | Quem troca de região |
| --- | --- |
| Cliente até a entrada | DNS ou balanceador global |
| Serviço até serviço | Istio |
| Aplicativo até o banco | O próprio banco, ou uma pessoa |

## Antes de confiar

```ramos
O plano está pronto?
Nunca foi ensaiado -> Não está: marque um ensaio
A outra região roda com metade da folga -> Aumente, ou aceite recusar parte
O banco só aceita escrita de um lado -> Decida quem promove a réplica, e em quanto tempo
Ensaiado neste semestre, com números -> Está
```

> [!nao] Dois lados sem outlier detection
>
> Sem ele, um pod que responde `500` a tudo continua "saudável" para o balanceador, e o tráfego fica no lugar ruim. A lista de `failover` sozinha não faz nada nesse caso.

> [!atencao] O papel na porta
>
> O mais perto atende, e a outra região fica de plantão. Precisa da localidade nos pods, do outlier detection e de folga do outro lado. Ensaie.
