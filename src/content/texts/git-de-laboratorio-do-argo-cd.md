> [!definicao]
>
> Para praticar GitOps, você precisa de um repositório que o **cluster consiga ler** e você consiga **alterar à vontade**. Este laboratório põe um servidor Git pequeno, o **Gitea**, dentro do cluster.

> [!analogia] A cozinha de brinquedo
>
> Criança aprende a cozinhar com panela de plástico: dá para errar, derrubar e começar de novo. O Gitea é a sua panela de plástico. Quando pegar o jeito, a receita é a mesma no fogão grande, que é o GitHub.

```animacao
cozinha-de-brinquedo-argocd
```

## Prefere o GitHub?

Pode usar. Crie um repositório público chamado `entregas` e, nos exemplos da trilha, troque `http://gitea.git.svc/loja/entregas.git` pelo endereço dele. O resto é igual. Pule para a [primeira aplicação](/conceitos/primeira-aplicacao-no-argo-cd).

## 1. Suba o Gitea

```yaml git.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: git
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: gitea
  namespace: git
spec:
  selector:
    matchLabels: { app: gitea }
  template:
    metadata:
      labels: { app: gitea }
    spec:
      containers:
        - name: gitea
          image: docker.io/gitea/gitea:28.5.0-rootless
          env:
            - { name: GITEA__security__INSTALL_LOCK, value: "true" }
            - { name: GITEA__database__DB_TYPE, value: sqlite3 }
            - { name: GITEA__server__ROOT_URL, value: "http://gitea.git.svc/" }
            - { name: GITEA__repository__ENABLE_PUSH_CREATE_USER, value: "true" }
            - { name: GITEA__repository__DEFAULT_PUSH_CREATE_PRIVATE, value: "false" }
            - { name: GITEA__security__ALLOWED_HOST_LIST, value: private }
            - { name: GITEA__webhook__SKIP_TLS_VERIFY, value: "true" }
          ports:
            - containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: gitea
  namespace: git
spec:
  selector: { app: gitea }
  ports:
    - port: 80
      targetPort: 3000
```

```bash
kubectl apply -f git.yaml
kubectl rollout status deploy/gitea -n git
kubectl exec -n git deploy/gitea -- gitea admin user create \
  --username loja --password segredo123 --email loja@exemplo.com \
  --admin --must-change-password=false
```

```text
New user 'loja' has been successfully created!
```

A opção `ENABLE_PUSH_CREATE_USER` é um atalho: o repositório nasce no primeiro `git push`, sem clicar em nada.

## 2. Abra o segundo túnel

Em outro terminal, deixe rodando:

```bash
kubectl port-forward svc/gitea -n git 3000:80
```

## 3. Crie o repositório

```bash
mkdir entregas && cd entregas
git init -b main
mkdir vitrine
```

Ponha dois arquivos na pasta `vitrine`. O primeiro diz o que rodar:

```yaml vitrine/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: vitrine
spec:
  replicas: 2
  selector:
    matchLabels: { app: vitrine }
  template:
    metadata:
      labels: { app: vitrine }
    spec:
      containers:
        - name: vitrine
          image: ghcr.io/stefanprodan/podinfo:7.0.0
          ports:
            - containerPort: 9898
          readinessProbe:
            httpGet: { path: /readyz, port: 9898 }
          resources:
            requests: { cpu: 10m, memory: 32Mi }
            limits: { memory: 64Mi }
```

O segundo dá um endereço fixo a ele:

```yaml vitrine/service.yaml
apiVersion: v1
kind: Service
metadata:
  name: vitrine
spec:
  selector: { app: vitrine }
  ports:
    - port: 80
      targetPort: 9898
```

O `podinfo` é um sitezinho feito para demonstrações, com várias versões publicadas. Envie:

```bash
git add .
git commit -m "Vitrine 7.0.0"
git remote add origin http://loja:segredo123@localhost:3000/loja/entregas.git
git push -u origin main
```

## Dois endereços, um lugar

Esta é a parte que confunde:

| Quem | Endereço | Por quê |
| --- | --- | --- |
| **Você** | `localhost:3000` | Entra pelo túnel |
| **O Argo CD** | `gitea.git.svc` | Já está dentro do cluster |

`gitea.git.svc` se lê “o Service `gitea`, do namespace `git`”.

> [!nao] Pôr localhost na Application
>
> Para o Argo CD, `localhost` é **ele mesmo**. A mensagem será `connection refused`, e o Git estará funcionando perfeitamente.

> [!atencao] É descartável
>
> Não há disco permanente. Se o Pod do Gitea reiniciar, crie o usuário de novo e rode `git push origin main`: a sua cópia local tem tudo. E a senha no endereço do `git remote` só é aceitável aqui, num brinquedo.
