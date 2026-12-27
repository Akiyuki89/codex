> [!definicao]
>
> Neste laboratório, você cria um cluster [DOKS](/conceitos/doks), constrói uma imagem, publica com duas cópias e abre para a internet. Depois provoca uma atualização ruim e vê o Kubernetes **segurar a versão antiga**.

## 1. O cluster

```bash
doctl kubernetes cluster create lab \
  --region nyc3 --version latest \
  --node-pool "name=geral;size=s-2vcpu-4gb;count=2" \
  --ha=false --wait
kubectl get nodes
```

O `doctl` já configura o `kubectl`. Dois nós de US$ 24 por mês e um balanceador de US$ 12 dão uns nove centavos de dólar por hora (27/12/2026).

## 2. A imagem

```html site/index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Quiosque</title>
  </head>
  <body>
    <h1>Quiosque da Ana, versão 1</h1>
  </body>
</html>
```

```dockerfile Dockerfile
FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY site/ /usr/share/nginx/html/
```

Essa variação do Nginx roda **sem ser root** e ouve na porta 8080.

```bash
doctl registry create quiosque --subscription-tier starter --region nyc3
doctl registry login --expiry-seconds 3600
docker build --platform linux/amd64 -t registry.digitalocean.com/quiosque/site:v1 .
docker push registry.digitalocean.com/quiosque/site:v1
doctl kubernetes cluster registry add lab
```

O nome do registro é único no mundo: troque `quiosque` pelo seu em todos os lugares. A última linha dá ao cluster a chave para baixar as imagens.

## 3. Os manifestos

```yaml k8s/site.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: site
spec:
  replicas: 2
  strategy:
    rollingUpdate:
      maxUnavailable: 0
      maxSurge: 1
  selector:
    matchLabels:
      app: site
  template:
    metadata:
      labels:
        app: site
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels:
              app: site
      containers:
        - name: site
          image: registry.digitalocean.com/quiosque/site:v1
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet:
              path: /
              port: 8080
            periodSeconds: 5
          resources:
            requests:
              cpu: 50m
              memory: 32Mi
            limits:
              memory: 64Mi
          securityContext:
            runAsNonRoot: true
            allowPrivilegeEscalation: false
---
apiVersion: v1
kind: Service
metadata:
  name: site
  annotations:
    service.beta.kubernetes.io/do-loadbalancer-name: lab-doks
    service.beta.kubernetes.io/do-loadbalancer-size-unit: "1"
spec:
  type: LoadBalancer
  selector:
    app: site
  ports:
    - name: http
      port: 80
      targetPort: 8080
```

`maxUnavailable: 0` quer dizer: nunca desligue um pod antigo antes de o novo estar pronto. `topologySpreadConstraints` pede que as cópias fiquem em nós diferentes.

```bash
kubectl apply -f k8s/site.yaml
kubectl rollout status deployment/site
kubectl get pods -o wide
kubectl get service site --watch
```

O endereço fica em `<pending>` por alguns minutos, enquanto o balanceador nasce. Quando aparecer um IP, abra no navegador.

## 4. Atualizar

Mude para “versão 2” no HTML e:

```bash
docker build --platform linux/amd64 -t registry.digitalocean.com/quiosque/site:v2 .
docker push registry.digitalocean.com/quiosque/site:v2
kubectl set image deployment/site site=registry.digitalocean.com/quiosque/site:v2
kubectl rollout status deployment/site
```

Escreva `v2` também no arquivo `site.yaml`. Se esquecer, o próximo `apply` volta para a `v1`.

## 5. Quebrar e voltar

```bash
kubectl set image deployment/site site=registry.digitalocean.com/quiosque/site:nao-existe
kubectl get pods
kubectl describe pod -l app=site | tail -n 20
```

O pod novo fica em `ImagePullBackOff`, e os dois antigos **continuam atendendo**. Volte:

```bash
kubectl rollout undo deployment/site
kubectl rollout status deployment/site
```

## 6. Matar um pod

```bash
kubectl delete pod "$(kubectl get pod -l app=site -o name | head -n 1 | cut -d/ -f2)"
kubectl get pods
```

Outro nasce em segundos. Você pediu dois, e o cluster cuida para que sejam dois.

## 7. Crescer

```bash
kubectl scale deployment/site --replicas=5
kubectl get pods -o wide
```

Em produção, quem muda esse número é o [HPA](/conceitos/hpa), e quem cria nós é o [autoscaler do grupo](/conceitos/node-pools-no-doks).

## Limpar

```bash
doctl kubernetes cluster delete lab --dangerous
doctl registry delete
doctl compute load-balancer list
doctl compute volume list
```

`--dangerous` apaga também o balanceador e os volumes que o cluster criou. Sem ela, eles ficam e continuam cobrando. As duas últimas linhas conferem.

## Confira se aprendeu

- [ ] Por que a versão quebrada não derrubou o site?
- [ ] O que acontece se um nó inteiro parar?
- [ ] Onde ficou guardada a chave para baixar a imagem?
- [ ] O que falta para isto ser produção? (HTTPS, dois nós de balanceador, controle em HA, alertas)

> [!atencao] latest esconde a versão
>
> Com a tag `latest`, você não sabe o que está rodando nem para onde voltar. Use um número ou o código do commit, como `site:3f9c2a1`.
