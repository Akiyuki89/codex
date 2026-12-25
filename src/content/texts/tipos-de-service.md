| Tipo | Quem alcança | Para quê |
| --- | --- | --- |
| **ClusterIP** | Só o cluster | Quase tudo |
| **NodePort** | Quem alcança as máquinas | Laboratório, ou base de outro balanceador |
| **LoadBalancer** | A internet, ou a sua rede | A porta de entrada |
| **ExternalName** | Só o cluster | Apelido para um endereço de fora |
| **Headless** | Só o cluster | StatefulSet, e quem balanceia sozinho |

> [!analogia] O telefone da empresa
>
> **ClusterIP** é o ramal interno. **NodePort** é decorar um número estranho que toca em qualquer filial. **LoadBalancer** é o 0800. **ExternalName** é o contato na agenda que aponta para outra empresa. **Headless** é a lista com o celular de cada um.

## Um dentro do outro

```ramos
LoadBalancer
Contém um NodePort: a porta em cada máquina
Contém um ClusterIP: o endereço interno
```

## Exemplos

```yaml
apiVersion: v1
kind: Service
metadata:
  name: entrada
  namespace: loja
spec:
  type: LoadBalancer
  externalTrafficPolicy: Local     # mantém o IP do cliente
  selector:
    app: proxy
  ports:
    - port: 443
      targetPort: 8443
---
apiVersion: v1
kind: Service
metadata:
  name: banco
  namespace: loja
spec:
  type: ExternalName
  externalName: loja.abc123.sa-east-1.rds.amazonaws.com
```

> [!atencao] LoadBalancer fora da nuvem
>
> No `kind` ou no seu servidor, ele fica em `EXTERNAL-IP <pending>` para sempre: ninguém atende o pedido. Instale o MetalLB, ou use `port-forward` para testar.

> [!nao] Um LoadBalancer por serviço
>
> 15 serviços, 15 balanceadores, 15 cobranças. Use **um**, com um [Gateway](/conceitos/gateway-api) repartindo por endereço.
