> [!analogia] O despachante
>
> Você diz "preciso do documento deste carro". Ele vai ao cartório, prova que o carro é seu, traz o papel e **volta sozinho** antes de vencer.

```fluxo
Certificate: quero loja.exemplo.com
O cert-manager pede ao Let's Encrypt
Prova que o domínio é seu
Guarda no Secret
Renova antes de vencer
```

```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: infra@exemplo.com
    privateKeySecretRef:
      name: letsencrypt-conta
    solvers:
      - dns01:
          route53:
            region: sa-east-1
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: exemplo
  namespace: loja
spec:
  secretName: exemplo-tls
  dnsNames: ["*.exemplo.com"]
  issuerRef:
    name: letsencrypt
    kind: ClusterIssuer
```

## Qual prova usar

| | HTTP-01 | DNS-01 |
| --- | --- | --- |
| **Como prova** | Um arquivo na porta 80 | Um registro no DNS |
| **Curinga (`*.`)** | Não | Sim |
| **Site interno** | Não | Sim |
| **Precisa de** | A internet chegar até você | Credencial do seu DNS |

## Parou no meio?

Siga a corrente até o elo com problema:

```bash
kubectl describe certificate exemplo -n loja
kubectl get certificaterequest,order,challenge -n loja
```

> [!sim] Alerte mesmo assim
>
> A renovação automática falha em silêncio: mudou a credencial do DNS, por exemplo. Um alerta de "vence em menos de 14 dias" pega isso.

> [!nao] Testar direto na produção do Let's Encrypt
>
> Errou várias vezes, fica bloqueado por horas ou dias. Use antes o servidor de **staging**.
