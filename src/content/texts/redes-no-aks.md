> [!definicao]
>
> No AKS, cada **nó** recebe um IP da sua sub-rede. A pergunta é de onde vem o IP dos **pods**, que são muitos mais. A resposta é o **plugin de rede** (CNI).

> [!analogia] Ramais do hotel
>
> No modelo antigo, cada **quarto** tinha uma linha telefônica da rua, e os números acabavam. No **overlay**, o hotel tem um número só, e cada quarto tem um **ramal interno**. Outro hotel pode repetir os ramais sem conflito.

```animacao
ramais-do-hotel
```

## Os modelos

| Modelo | IP do pod | Situação |
| --- | --- | --- |
| **CNI Overlay** | De uma faixa só do cluster | **Recomendado** |
| **CNI Pod Subnet** | De uma sub-rede da VNet | Quando algo de fora precisa falar **direto** com o pod |
| CNI Node Subnet | Da sub-rede dos nós | Antigo. Gasta IP demais |
| Kubenet | De uma faixa interna, com rotas manuais | **Sai em 31 de março de 2028** |

A conta que justifica o overlay: 20 nós com 30 pods pedem **620** IPs no modelo antigo e **20** no overlay.

## Quem fala com quem

Por padrão, todo pod fala com todo pod. Feche com uma **network policy**:

```yaml so-a-api-fala-com-o-cache.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: cache
  namespace: loja
spec:
  podSelector:
    matchLabels:
      app: cache
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - port: 6379
```

> [!atencao] Política que não faz nada
>
> Sem um motor de políticas no cluster (`network_policy = "cilium"`, por exemplo), o Kubernetes **aceita** o arquivo e **ignora** a regra. Teste com um pod que deveria ser barrado.

## Esconder a API

O endereço da API do Kubernetes é público por padrão, protegido por login. Dois jeitos de fechar:

- **Lista de IPs** em `api_server_access_profile`: simples, bom para começar.
- **Cluster privado** (`private_cluster_enabled = true`): só dá para usar o `kubectl` de dentro da rede. O pipeline precisa de um executor lá, ou de `az aks command invoke`.

```bash
az aks command invoke --resource-group rg-loja-prod --name aks-loja-prod --command "kubectl get pods -A"
```

## Por onde ele sai

Defina `outbound_type`. Com o padrão, sai pelo balanceador, e muitas conexões podem **esgotar as portas**. Em produção, use [NAT Gateway](/conceitos/nat-gateway-no-azure) (`userAssignedNATGateway`), ou `userDefinedRouting` se tudo passa por um firewall.

> [!nao] Faixas que se cruzam
>
> `pod_cidr` e `service_cidr` não podem repetir a VNet, as redes com peering nem o escritório. Não dá para trocá-las com facilidade depois. Anote as três no mesmo plano de endereços.
