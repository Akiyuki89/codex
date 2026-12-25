> [!analogia] O shopping
>
> A **administração** constrói a entrada e define os horários. Cada **loja** cuida da própria vitrine. No Ingress, o lojista também mexia na porta do shopping.

```animacao
porta-e-rotas
```

## As três peças

| Peça | Quem cuida | O que é |
| --- | --- | --- |
| **GatewayClass** | O fornecedor | Qual controller atende |
| **Gateway** | O time de plataforma | A porta: 443, com o certificado |
| **HTTPRoute** | O time da aplicação | "`/api` vai para o Service `api`" |

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: entrada
  namespace: loja
spec:
  gatewayClassName: envoy
  listeners:
    - name: https
      port: 443
      protocol: HTTPS
      hostname: "*.exemplo.com"
      tls:
        certificateRefs:
          - name: exemplo-tls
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
    - name: entrada
  hostnames: [loja.exemplo.com]
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /api
      backendRefs:
        - name: api
          port: 80
          weight: 90
        - name: api-nova        # 10% para a versão nova
          port: 80
          weight: 10
```

## Entre namespaces

- A rota pode estar em outro namespace, se o Gateway permitir em `allowedRoutes`.
- Mandar tráfego para um Service de **outro** namespace exige um `ReferenceGrant` lá, dando permissão. Ninguém aponta para o serviço do vizinho sem ele deixar.

> [!atencao] Criou e não funciona?
>
> Veja `kubectl describe httproute api`. As condições `Accepted` e `ResolvedRefs` dizem se o Gateway aceitou a rota e se o Service foi encontrado.

> [!sim] Olhe o suporte
>
> A API é padrão, mas cada controller implementa uma parte. A [lista oficial](https://gateway-api.sigs.k8s.io/implementations/) mostra o que cada um cobre.
