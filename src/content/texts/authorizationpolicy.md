> [!definicao]
>
> A **AuthorizationPolicy** diz quem pode chamar um serviço e o que pode pedir. Quem confere é o proxy do serviço **chamado**. O programa só recebe o que passou.

> [!analogia] A lista do salão de festas
>
> Sem lista na porta, entra quem chegar. No momento em que o porteiro ganha **uma folha com três nomes**, a festa muda: quem não está na folha fica de fora, sem ninguém ter escrito "proibido". E o porteiro confere o documento, porque dizer "sou a Ana" não vale.

```animacao
lista-do-salao-istio
```

## As três partes

| Parte | Pergunta | Exemplo |
| --- | --- | --- |
| `from` | Quem está chamando? | a conta `site`, o namespace `loja` |
| `to` | Quer fazer o quê? | `GET` em `/get`, porta 8080 |
| `when` | Há outra condição? | um cabeçalho, um campo do token |

Dentro de uma regra, as três precisam bater. Entre regras diferentes, **uma que bata** já serve.

## Antes da regra

```bash
kubectl exec deploy/site     -- curl -s -o /dev/null -w 'site:  %{http_code}\n' pedidos/get
kubectl run curioso --image=curlimages/curl:8.16.0 -- sleep infinity
kubectl exec curioso         -- curl -s -o /dev/null -w 'curioso: %{http_code}\n' pedidos/get
```

```text saída
site:    200
curioso: 200
```

O `curioso` usa a conta `default`, que ninguém convidou, e entrou do mesmo jeito.

## A regra

```yaml pedidos.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: pedidos-so-para-o-site
spec:
  selector:
    matchLabels: { app: pedidos }     # a porta de quem?
  action: ALLOW
  rules:
    - from:
        - source:
            principals: ["cluster.local/ns/default/sa/site"]
      to:
        - operation:
            methods: ["GET"]
```

```bash
kubectl apply -f pedidos.yaml
```

```text saída
authorizationpolicy.security.istio.io/pedidos-so-para-o-site created
```

Três tentativas:

```bash
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' pedidos/get
kubectl exec deploy/site -- curl -s -w ' %{http_code}\n' -X POST pedidos/post
kubectl exec curioso     -- curl -s -w ' %{http_code}\n' pedidos/get
```

```text saída
site GET:     200
site POST:    RBAC: access denied 403
curioso GET:  RBAC: access denied 403
```

O site leu. O site **não gravou**, porque a regra só fala de `GET`. O curioso não fez nada. A frase `RBAC: access denied` é a assinatura do proxy: o programa nem foi consultado.

```ramos
Há alguma regra ALLOW para este serviço?
Não -> entra todo mundo
Sim, e uma bate -> entra
Sim, e nenhuma bate -> 403
```

## O nome certo

O `principals` leva a identidade **sem** o começo `spiffe://`. Se errar, a regra é aceita e nunca bate. Copie de quem sabe:

```bash
istioctl proxy-config secret deploy/site -o json |
  jq -r '.dynamicActiveSecrets[] | select(.name=="default")
         | .secret.tlsCertificate.certificateChain.inlineBytes' | base64 -d |
  openssl x509 -noout -ext subjectAltName | grep -o 'cluster.local.*'
```

```text saída
cluster.local/ns/default/sa/site
```

Também dá para usar `serviceAccounts: ["site"]`, mais curto, ou `namespaces: ["loja"]`, para um setor inteiro. Os três dependem do certificado: sem [mTLS](/conceitos/mtls-automatico-no-istio), quem chama não tem nome.

## Onde ela vale

| Onde fica | Vale para |
| --- | --- |
| Namespace, com `selector` | Os pods com aquela etiqueta |
| Namespace, sem `selector` | O namespace inteiro |
| `istio-system`, sem `selector` | O mesh inteiro |
| Com `targetRefs` | Um waypoint, gateway ou serviço do modo ambient |

Diferente do PeerAuthentication, aqui **todas somam**: a regra do mesh, a do namespace e a do pod são lidas juntas.

> [!nao] Colocar o `selector` no serviço que chama
>
> "Quero limitar o site", e a etiqueta `app: site` vai para a regra. Ela passa a proteger a **entrada do site**, onde ninguém bate, e o `pedidos` continua aberto. A etiqueta é de quem **recebe**.

> [!atencao] Uma folha na porta de quem recebe
>
> De quem, para fazer o quê, em que condição. Sem regra, passa tudo; com a primeira ALLOW, só o que está escrito. O nome vem do certificado.
