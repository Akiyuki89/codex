> [!definicao]
>
> `RBAC: access denied`, com código **403**, é o proxy dizendo que a pessoa certa não tem a permissão, ou que ele não conseguiu saber quem é. A frase não conta o motivo ao cliente, de propósito. Quem conta é o proxy **de quem recebeu**.

> [!analogia] O segurança que não discute
>
> Na porta, ele diz só "não pode entrar". Não explica se é a lista, a roupa ou o documento, e faz bem: explicar ensinaria a burlar. Mas o **rádio** dele com a central diz tudo: "barrei o rapaz, documento em nome de João, lista só tem Maria".

```animacao
seguranca-e-o-radio-istio
```

## Dois motivos, a mesma frase

```yaml regras.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: libera-site }
spec:
  selector: { matchLabels: { app: pedidos } }
  action: ALLOW
  rules:
    - from: [{ source: { serviceAccounts: ["site"] } }]
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: ninguem-apaga }
spec:
  selector: { matchLabels: { app: pedidos } }
  action: DENY
  rules:
    - to: [{ operation: { methods: ["DELETE"] } }]
```

```bash
kubectl exec deploy/site -- curl -s -X DELETE pedidos/delete     # o site, apagando
kubectl run avulso --image=curlimages/curl:8.16.0 -- sleep infinity
kubectl exec avulso      -- curl -s pedidos/get                  # um pod qualquer, lendo
```

```text saída
RBAC: access denied  403
RBAC: access denied  403
```

Iguais para o cliente. Agora o rádio, no proxy do `pedidos`:

```bash
kubectl logs deploy/pedidos -c istio-proxy | grep ' 403 ' | grep -oE '"(GET|DELETE)[^"]*"|rbac_access[^ ]*'
```

```text saída
"DELETE /delete HTTP/1.1" rbac_access_denied_matched_policy[ns[default]-policy[ninguem-apaga]-rule[0]]
"GET /get HTTP/1.1" rbac_access_denied_matched_policy[none]
```

- `matched_policy[ns[default]-policy[ninguem-apaga]-rule[0]]`: um **DENY** com nome e número da regra.
- `matched_policy[none]`: nenhum **ALLOW** serviu. Falta uma liberação, ou a que existe não reconheceu quem chamou.

## Quem o proxy achou que era?

Para o segundo caso, ligue o detalhe e repita:

```bash
istioctl proxy-config log deploy/pedidos --level rbac:debug
kubectl exec avulso -- curl -s pedidos/get
kubectl logs deploy/pedidos -c istio-proxy --since=5s | grep 'checking request'
```

```text o que o proxy viu
requestedServerName: outbound_.80_._.pedidos.default.svc.cluster.local
directRemoteIP: 10.244.0.119:45330
uriSanPeerCertificate: spiffe://cluster.local/ns/default/sa/default
```

O certificado diz `sa/default`, e a regra pede `sa/site`. Está explicado: o pod foi criado sem uma conta própria.

```ramos
O que está em uriSanPeerCertificate?
A conta que você esperava -> o defeito é de método, caminho ou condição
sa/default -> faltou serviceAccountName no pod
Outro namespace -> a regra usa nome curto, que vale só no namespace dela
Vazio -> chegou sem mTLS: não há identidade para comparar
```

## As causas mais comuns

| Sintoma | Causa |
| --- | --- |
| Tudo virou 403 de repente | Alguém criou o **primeiro** ALLOW, e ele fechou o resto |
| 403 só vindo do gateway | A regra libera o `site`, e quem chama é a conta do **gateway** |
| 403 só com token | O campo do token tem outro nome ou outro emissor |
| 403 em TCP não existe | Conexão cortada: veja [Regras para TCP](/conceitos/regras-para-tcp-no-istio) |
| Funciona às vezes | O caminho tem barra dupla, ou maiúscula |

A primeira merece repetição. Um ALLOW "para liberar o relatório" num serviço que não tinha regra nenhuma **barra todos os outros**. Quem criou queria abrir, e fechou.

## Listar o que vale para um pod

```bash
istioctl experimental authz check deploy/pedidos
```

```text saída
ACTION   AuthorizationPolicy   RULES
DENY   ninguem-apaga.default   1
ALLOW   libera-site.default   1
```

São as regras que **chegaram** ao proxy, e não as que você acha que existem.

**Um 403, do começo ao fim**

```fluxo
O texto é RBAC: access denied? Se não for, o 403 é do programa
matched_policy tem nome? Leia aquele DENY
É none? Veja uriSanPeerCertificate
Compare com o from, o to e o when da liberação
Conserte e tente de novo; depois --reset no registro
```

> [!nao] Apagar a AuthorizationPolicy para "ver se é ela"
>
> Em produção, isso abre o serviço para todos enquanto você pensa. O registro diz a mesma coisa sem abrir nada. Se precisar mesmo soltar uma regra, ponha em [modo de ensaio](/conceitos/testar-regra-em-modo-de-ensaio).

> [!atencao] Pergunte ao rádio
>
> A resposta está no proxy de quem recebeu: `matched_policy` com nome é DENY, `none` é falta de ALLOW. O nome no certificado resolve quase todos os outros.
