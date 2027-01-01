> [!definicao]
>
> Trechos de segurança prontos para adaptar, todos aceitos por um cluster com Istio 1.32. Antes de aplicar em produção, teste em [modo de ensaio](/conceitos/testar-regra-em-modo-de-ensaio).

## A ordem

**Como o proxy decide**

```fluxo
CUSTOM: o autorizador de fora negou? Nega
DENY: alguma combina? Nega
Não existe nenhuma ALLOW? Permite
ALLOW: alguma combina? Permite
Nenhuma combinou? Nega
```

## Cifra

```yaml mtls.yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata: { name: default, namespace: istio-system } # o mesh inteiro
spec: { mtls: { mode: STRICT } }
---
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata: { name: excecao } # um programa, uma porta
spec:
  selector: { matchLabels: { app: legado } }
  mtls: { mode: STRICT }
  portLevelMtls: { 9090: { mode: PERMISSIVE } }
```

## Negar tudo

```yaml negar-tudo.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: negar-tudo } # no istio-system, vale para o mesh
spec: {}
```

## Permitir

```yaml permitir.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: pedidos }
spec:
  selector: { matchLabels: { app: pedidos } } # sidecar, ou camada 4 no ambient
  # targetRefs: [{ kind: Service, group: "", name: pedidos }]  # waypoint
  action: ALLOW
  rules:
    - from: [{ source: { principals: [cluster.local/ns/loja/sa/site] } }]
      to: [{ operation: { methods: [GET, POST], paths: ["/pedidos/*"] } }]
      when: [{ key: "request.headers[x-canal]", values: [web] }]
```

Dentro de uma regra, `from`, `to` e `when` precisam ser **todos** verdade. Entre regras, basta uma.

## Negar algo específico

```yaml negar.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: sem-admin }
spec:
  selector: { matchLabels: { app: pedidos } }
  action: DENY
  rules:
    - from: [{ source: { notNamespaces: [operacao] } }]
      to: [{ operation: { paths: [/admin*] } }]
```

## A pessoa: JWT

```yaml jwt.yaml
apiVersion: security.istio.io/v1
kind: RequestAuthentication # confere, SE vier um
metadata: { name: login }
spec:
  selector: { matchLabels: { app: pedidos } }
  jwtRules: [{ issuer: "https://login.exemplo/", jwksUri: "https://login.exemplo/jwks.json", audiences: [loja] }]
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy # exige que venha, e com o papel certo
metadata: { name: so-gerente }
spec:
  selector: { matchLabels: { app: pedidos } }
  rules:
    - from: [{ source: { requestPrincipals: ["https://login.exemplo//*"] } }]
      when: [{ key: "request.auth.claims[papel]", values: [gerente] }]
```

O `requestPrincipals` é o emissor, uma barra e o usuário. Como este emissor já termina em barra, aparecem duas.

## Os campos

| Onde | Campo | Camada |
| --- | --- | --- |
| `from.source` | `principals`, `namespaces`, `ipBlocks` | 4 |
| `from.source` | `requestPrincipals`, `remoteIpBlocks` | 7 |
| `to.operation` | `ports` | 4 |
| `to.operation` | `methods`, `paths`, `hosts` | 7 |
| `when` | `source.*`, `destination.*` | 4 |
| `when` | `request.headers`, `request.auth.claims` | 7 |

Quase todos têm um par com `not` na frente: `notPaths`, `notNamespaces`.

## Conferir

```bash
istioctl experimental authz check deploy/pedidos                  # o que chegou ao proxy
istioctl proxy-config secret deploy/pedidos                       # certificado e validade
istioctl proxy-config log deploy/pedidos --level rbac:debug       # por que negou
kubectl logs deploy/pedidos -c istio-proxy | grep rbac
```

```ramos
RBAC: access denied. E agora?
A conta de origem não é a que pensei -> Olhe o serviceAccountName do pod
Quem chama está sem proxy -> Não há identidade: principals nunca combina
Há uma ALLOW esquecida -> kubectl get authorizationpolicy -A
O caminho termina em barra -> /pedidos e /pedidos/ são diferentes
```

> [!atencao] Cifra, porta, pessoa
>
> STRICT para a cifra, ALLOW por conta para o serviço, JWT para a pessoa. DENY ganha de tudo, e uma ALLOW fecha para o resto.
