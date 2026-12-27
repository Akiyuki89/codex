> [!definicao]
>
> A **entrada** do cluster recebe o tráfego de fora e o leva ao serviço certo, pelo domínio e pelo caminho. No AKS, ela agora é descrita com a [Gateway API](/conceitos/gateway-api).

> [!analogia] A nova portaria
>
> O porteiro antigo (*ingress-nginx*) **se aposentou**. O prédio trocou por uma portaria com **regras separadas**: o síndico decide onde fica a porta (*Gateway*), e cada morador decide quem sobe para o seu andar (*HTTPRoute*).

> [!atencao] O nginx acabou
>
> A manutenção do **ingress-nginx** terminou em **março de 2026**. No add-on do AKS, a Microsoft manteve correções críticas só até **novembro de 2026**. Cluster que ainda depende dele está sem correção de segurança.

## As opções de hoje

| Opção | Escolha quando |
| --- | --- |
| **Application routing com Gateway API** | Padrão. Roda no cluster e já vem ligada no Automatic a partir da versão 1.36 |
| **Application Gateway for Containers** | Quer WAF e a entrada **fora** do cluster |
| **Istio add-on** | Precisa de uma [malha de serviço](/conceitos/service-mesh) completa |

## Ligar e usar

```bash
az aks update --resource-group rg-loja-prod --name aks-loja-prod \
  --enable-gateway-api --enable-app-routing-istio
```

```yaml entrada.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: loja
  namespace: loja
spec:
  gatewayClassName: approuting-istio
  listeners:
    - name: http
      port: 80
      protocol: HTTP
      allowedRoutes:
        namespaces:
          from: Same
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api
  namespace: loja
spec:
  parentRefs:
    - name: loja
  hostnames: ["api.loja.example"]
  rules:
    - matches:
        - path: { type: PathPrefix, value: /pedidos }
      backendRefs:
        - name: pedidos
          port: 80
```

```bash
kubectl get gateway loja --namespace loja --output jsonpath='{.status.addresses[0].value}'
```

## O arranjo completo

```fluxo
Front Door: WAF, cache e certificado público
Gateway no cluster, com IP interno
HTTPRoute: qual serviço atende
Pods
```

Para o Gateway ter IP **interno**, anote nele `service.beta.kubernetes.io/azure-load-balancer-internal: "true"`, em `spec.infrastructure.annotations`. O Front Door Premium chega até ali por [Private Link](/conceitos/private-endpoint).

> [!sim] Migrar sem susto
>
> Suba o Gateway novo **ao lado** do antigo, teste com o cabeçalho `Host`, e só então mude o DNS. O passo a passo está em [migrar do ingress-nginx](/conceitos/migrar-do-ingress-nginx).
