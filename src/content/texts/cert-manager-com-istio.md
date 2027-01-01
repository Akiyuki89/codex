> [!definicao]
>
> O **cert-manager** é um programa que roda no cluster e cuida de certificados. Você diz quem assina, e ele pede, guarda no Secret e **renova**. Com o Istio, ele lê os endereços direto do Gateway.

> [!analogia] O botijão de reserva
>
> Quem cozinha com botijão conhece o susto: acabou o gás no meio do almoço. A distribuidora boa **sabe** quando o seu está no fim e entrega outro **antes**. Você nem percebe a troca. Certificado vencido é o almoço pela metade, com todos os clientes olhando.

```animacao
botijao-de-reserva-istio
```

## Instale

```bash trecho
helm install cert-manager oci://quay.io/jetstack/charts/cert-manager --version v1.22.0 \
  --namespace cert-manager --create-namespace \
  --set crds.enabled=true --set config.gatewayAPI.enabled=true
```

A última opção é a que importa aqui: sem ela, ele não olha para os Gateways.

```bash
kubectl get pods -n cert-manager
```

```text saída
NAME                                       READY   STATUS    RESTARTS   AGE
cert-manager-6956c9586f-mnnk7              1/1     Running   0   40s
cert-manager-cainjector-694d8fbcf6-n64td   1/1     Running   0   40s
cert-manager-webhook-d6465bf95-4m7t6       1/1     Running   0   40s
```

## Quem assina: o Issuer

Para treinar, crie a sua autoridade dentro do cluster:

```yaml emissor.yaml
apiVersion: cert-manager.io/v1
kind: Issuer
metadata: { name: semente }
spec: { selfSigned: {} } # assina a si mesmo: serve para fazer a autoridade
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata: { name: autoridade }
spec:
  isCA: true
  commonName: Autoridade de treino
  secretName: autoridade
  issuerRef: { name: semente }
---
apiVersion: cert-manager.io/v1
kind: Issuer
metadata: { name: treino }
spec: { ca: { secretName: autoridade } }
```

Na internet, o último bloco seria o **Let's Encrypt**, que é gratuito e aceito pelos navegadores:

```yaml trecho
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: voce@exemplo.com.br
    privateKeySecretRef: { name: conta-letsencrypt }
    solvers:
      - http01:
          gatewayHTTPRoute: { parentRefs: [{ name: loja, sectionName: http }] }
```

Ele manda uma pergunta ao seu domínio na **porta 80** para saber se é mesmo seu. O cert-manager cria a rota da resposta e a apaga depois. Esta parte vem da documentação, porque pede um domínio público.

## Peça pelo Gateway

```yaml porta.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: loja
  annotations:
    networking.istio.io/service-type: ClusterIP
    cert-manager.io/issuer: treino        # quem assina
    cert-manager.io/duration: 1h          # curto, para ver a troca
    cert-manager.io/renew-before: 59m30s  # renove quando faltar isto
spec:
  gatewayClassName: istio
  listeners:
    - name: https
      port: 443
      protocol: HTTPS
      hostname: loja.exemplo.com.br
      tls:
        certificateRefs: [{ name: loja-cert }] # ainda não existe
```

```bash
kubectl apply -f emissor.yaml -f porta.yaml
kubectl get certificate,secret -l '!helm.sh/chart'
```

```text saída
NAME         READY   SECRET       AGE
autoridade   True    autoridade   10s
loja-cert    True    loja-cert    7s

NAME         TYPE                DATA   AGE
autoridade   kubernetes.io/tls   3      10s
loja-cert    kubernetes.io/tls   3      7s
```

Ninguém criou `loja-cert` à mão. O cert-manager viu o listener, leu o endereço e o nome do Secret, pediu a assinatura e guardou.

**O que aconteceu**

```fluxo
O Gateway aponta para um Secret que não existe
O cert-manager cria um Certificate para o endereço do listener
O Issuer assina
O Secret aparece
O Istio entrega ao proxy, e a porta 443 começa a funcionar
```

## Veja a renovação

Pedimos a troca trinta segundos depois de cada emissão. Olhe o número de série duas vezes:

```bash
serie() { openssl s_client -connect localhost:8443 -servername loja.exemplo.com.br </dev/null 2>/dev/null |
  openssl x509 -noout -serial; }
serie; sleep 45; serie
```

```text saída
serial=50141D6FADF88AACD019E24F8D2E1226F816ED
serial=0E13B3D1A2534DBAA2F5772E7596F026862291CA
```

O número mudou, sem reiniciar nada. Na vida real, certificados duram semanas: o padrão do cert-manager é 90 dias, com troca quando resta um terço.

```ramos
O certificado não fica pronto
kubectl describe certificate -> Mostra em que passo parou
Issuer com Ready False -> A autoridade não respondeu ou a conta falhou
Challenge pendente (Let's Encrypt) -> O domínio não aponta para o gateway, ou a porta 80 está fechada
Nem o Certificate apareceu -> Falta a anotação, ou a opção gatewayAPI na instalação
```

> [!nao] Testar direto no Let's Encrypt de produção
>
> Ele limita quantos certificados você pede por semana. Errou dez vezes, espera dias. Use primeiro o endereço de ensaio, o `acme-staging-v02`, e troque quando funcionar.

> [!atencao] Antes que acabe
>
> Diga quem assina, ponha a anotação no Gateway e aponte para um Secret que ainda não existe. O cert-manager preenche e troca antes do fim. Ainda assim, crie um alerta de vencimento: o robô também falha.
