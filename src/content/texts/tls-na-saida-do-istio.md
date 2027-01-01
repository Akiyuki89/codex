> [!definicao]
>
> Em **TLS na saída** (*TLS origination*), quem cifra a conversa com o mundo de fora é o **proxy**, e não o programa. O programa chama `http://`, e o que sai do pod é HTTPS.

> [!analogia] O despachante da mala
>
> Você entrega a mala aberta no balcão. O despachante confere o conteúdo, anota, passa o **filme plástico** e o **cadeado**, e só então ela vai para a esteira. Se você já chegasse com a mala trancada, ele não teria o que conferir. O trecho até o balcão é curto e dentro de casa.

```animacao
despachante-da-mala-istio
```

## O que muda

| | O programa cifra | O proxy cifra |
| --- | --- | --- |
| O programa chama | `https://...` | `http://...` |
| Nos registros | Bytes | Método, caminho, código |
| Nova tentativa e prazo por pedido | Não | Sim |
| Certificado do cliente | Em cada app | Em um lugar |

## Ligue

```yaml saida.yaml
apiVersion: networking.istio.io/v1
kind: ServiceEntry
metadata: { name: parceiro }
spec:
  hosts: [api.parceiro.exemplo.com.br]
  resolution: DNS
  ports:
    - { number: 80, name: http, protocol: HTTP, targetPort: 443 } # entra na 80, sai na 443
---
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: parceiro }
spec:
  host: api.parceiro.exemplo.com.br
  trafficPolicy:
    tls: { mode: SIMPLE } # feche a cifra e confira o certificado do outro lado
```

```bash
kubectl apply -f saida.yaml
kubectl exec deploy/site -- curl -s http://api.parceiro.exemplo.com.br/precos
```

```text saída
upstream connect error or disconnect/reset before headers. retried and the latest reset reason: remote connection failure
```

Falhou, e foi de propósito. O nosso parceiro de teste usa um certificado assinado por uma autoridade **que ninguém conhece**, e o proxy confere. Com um site público de verdade, já estaria funcionando.

## Diga em quem confiar

Guarde a autoridade do parceiro em um Secret e aponte para ele:

```yaml confia.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: parceiro }
spec:
  host: api.parceiro.exemplo.com.br
  workloadSelector: { matchLabels: { app: site } } # obrigatório para usar credentialName no sidecar
  trafficPolicy:
    tls: { mode: SIMPLE, credentialName: parceiro-ca, sni: api.parceiro.exemplo.com.br }
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: { name: le-parceiro }
rules: [{ apiGroups: [""], resources: [secrets], verbs: [get, list, watch], resourceNames: [parceiro-ca, parceiro-cliente] }]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: site-le-parceiro }
roleRef: { apiGroup: rbac.authorization.k8s.io, kind: Role, name: le-parceiro }
subjects: [{ kind: ServiceAccount, name: site }]
```

```bash
kubectl create secret generic parceiro-ca --from-file=ca.crt=parceiro-ca.crt
kubectl apply -f confia.yaml
kubectl exec deploy/site -- curl -s http://api.parceiro.exemplo.com.br/precos
```

```text saída
{"recebi":"GET /precos","host":"api.parceiro.exemplo.com.br","chegou":"https"}
```

O programa pediu `http://`, e o parceiro diz que chegou por **https**.

## Quando o parceiro pede o seu documento

É o [mTLS da entrada](/conceitos/mtls-com-o-cliente-de-fora), visto do outro lado. O certificado vai em um Secret, e o modo muda para `MUTUAL`:

```yaml documento.yaml
apiVersion: networking.istio.io/v1
kind: ServiceEntry
metadata: { name: parceiro }
spec:
  hosts: [api.parceiro.exemplo.com.br]
  resolution: DNS
  ports: [{ number: 80, name: http, protocol: HTTP, targetPort: 8443 }] # a porta que exige documento
---
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: parceiro }
spec:
  host: api.parceiro.exemplo.com.br
  workloadSelector: { matchLabels: { app: site } }
  trafficPolicy:
    tls: { mode: MUTUAL, credentialName: parceiro-cliente, sni: api.parceiro.exemplo.com.br }
```

```bash
kubectl create secret generic parceiro-cliente \
  --from-file=tls.crt=loja.crt --from-file=tls.key=loja.key --from-file=ca.crt=parceiro-ca.crt
kubectl apply -f documento.yaml
kubectl exec deploy/site -- curl -s http://api.parceiro.exemplo.com.br/precos
```

```text saída
{"recebi":"GET /precos","host":"api.parceiro.exemplo.com.br","chegou":"https"}
```

O campo `cliente` é o nome que o parceiro leu no nosso certificado. O programa nunca viu a chave.

## Onde guardar o documento

```ramos
Quem deve ter o certificado?
Um serviço só usa -> No sidecar dele, como acima
Vários usam, ou a auditoria pede -> No egress gateway: a chave fica em um pod só
Ambient -> Em um waypoint de saída
```

A Gateway API tem o próprio tipo para isso, o `BackendTLSPolicy`, que faz o papel do `mode: SIMPLE`.

> [!nao] O programa continua chamando https
>
> Se ele já cifra e a regra cifra de novo, o parceiro recebe uma mala dentro de outra e recusa. Mude a chamada para `http://`, ou deixe a porta 443 como `TLS`, sem regra de cifra.

> [!atencao] Mala aberta até o balcão
>
> O programa entrega em HTTP, o proxy confere, tranca e despacha. Você ganha métricas e nova tentativa, e tira certificados de dentro dos apps.
