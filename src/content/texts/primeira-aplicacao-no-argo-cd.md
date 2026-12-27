> [!definicao]
>
> Uma **aplicação**, para o Argo CD, é um objeto `Application`: ele diz **de onde** copiar (repositório, ramo, pasta) e **para onde** (cluster, namespace).

> [!analogia] A primeira receita do caderno
>
> Você anota a receita (**Git**), entrega o caderno ao ajudante e diz em **qual cozinha** preparar (**destino**). Ele lê e avisa: “ainda não há bolo”. Você diz “pode fazer”. Sai o primeiro bolo. Para mudar o sabor, você **corrige a receita**, e não o bolo pronto.

```animacao
primeira-receita-argocd
```

## Antes de começar

Você precisa do [Argo CD instalado](/conceitos/instalar-o-argo-cd), do [login feito](/conceitos/primeiro-acesso-ao-argo-cd) e do [repositório de laboratório](/conceitos/git-de-laboratorio-do-argo-cd), com os dois túneis abertos.

## 1. Descreva a aplicação

```yaml vitrine.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: vitrine
  namespace: argocd
spec:
  project: default
  source:
    repoURL: http://gitea.git.svc/loja/entregas.git
    targetRevision: main
    path: vitrine
  destination:
    server: https://kubernetes.default.svc
    namespace: loja
  syncPolicy:
    syncOptions:
      - CreateNamespace=true
```

```bash
kubectl apply -f vitrine.yaml
argocd app get vitrine
```

```text
Name:               argocd/vitrine
Project:            default
Server:             https://kubernetes.default.svc
Namespace:          loja
URL:                https://localhost:8080/applications/vitrine
Source:
- Repo:             http://gitea.git.svc/loja/entregas.git
  Target:           main
  Path:             vitrine
SyncWindow:         Sync Allowed
Sync Policy:        Manual
Sync Status:        OutOfSync from main (a78ba13)
Health Status:      Missing

GROUP  KIND        NAMESPACE  NAME     STATUS     HEALTH   HOOK  MESSAGE
       Service     loja       vitrine  OutOfSync  Missing        
apps   Deployment  loja       vitrine  OutOfSync  Missing        
```

`OutOfSync` e `Missing` não são erro. Significam “a foto diz que deveria haver um site, e **ainda não há**”.

## 2. Mande arrumar

```bash
argocd app sync vitrine
argocd app wait vitrine --health
```

O fim da saída mostra o que aconteceu com cada peça:

```text
Sync Status:        Synced to main (a78ba13)
Health Status:      Healthy

GROUP  KIND        NAMESPACE  NAME     STATUS   HEALTH   HOOK  MESSAGE
       Namespace              loja     Running  Synced         namespace/loja created
       Service     loja       vitrine  Synced   Healthy        service/vitrine created
apps   Deployment  loja       vitrine  Synced   Healthy        deployment.apps/vitrine created
```

```bash
kubectl get deploy,pods -n loja
kubectl port-forward svc/vitrine -n loja 9898:80
```

Abra `http://localhost:9898`. A página mostra a versão 7.0.0.

## 3. Mude a versão pelo Git

No repositório, troque `7.0.0` por `7.1.0` e envie:

```bash
sed -i 's/7.0.0/7.1.0/' vitrine/deployment.yaml
git commit -am "Vitrine 7.1.0"
git push
```

Peça para ele olhar agora e mostrar a diferença:

```bash
argocd app get vitrine --refresh | grep Status:
argocd app diff vitrine
```

```text
Sync Status:        OutOfSync from main (1d298c1)
Health Status:      Healthy

===== apps/Deployment loja/vitrine ======
135c135
<       - image: ghcr.io/stefanprodan/podinfo:7.0.0
---
>       - image: ghcr.io/stefanprodan/podinfo:7.1.0
```

A linha com `<` é o **cluster**. A linha com `>` é o **Git**. Gostou? `argocd app sync vitrine`, e a versão nova sobe.

## O que você acabou de fazer

- [ ] Descreveu a aplicação num arquivo.
- [ ] Viu a diferença **antes** de aplicar.
- [ ] Publicou sem rodar `kubectl apply` na aplicação.
- [ ] Trocou a versão com um commit.

> [!nao] Esquecer o namespace
>
> Sem `CreateNamespace=true`, e sem o namespace criado antes, o sync para com `namespaces "loja" not found`.

> [!atencao] E a própria Application?
>
> Você acabou de aplicar `vitrine.yaml` à mão. Ela também pode morar no Git, com uma aplicação que cuida das outras. É o padrão [App of Apps](/conceitos/app-of-apps).
