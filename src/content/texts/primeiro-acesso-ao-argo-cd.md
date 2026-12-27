> [!definicao]
>
> O Argo CD nasce com **um usuário**, o `admin`, e uma **senha sorteada**, guardada num Secret. O primeiro acesso é pegar essa senha, entrar e **trocá-la**.

> [!analogia] A chave do hotel
>
> No balcão, você recebe um **envelope com a senha do cofre**. Você abre, cria a sua senha e **rasga o papel**. Deixar o envelope em cima da mesa é convidar o próximo a abrir o cofre. O Secret inicial é esse envelope.

```animacao
chave-do-hotel-argocd
```

## 1. Abra um túnel

O Argo CD não fica visível fora do cluster. Num terminal à parte, deixe rodando:

```bash
kubectl port-forward svc/argocd-server -n argocd 8080:443
```

Agora `https://localhost:8080` no seu navegador chega até ele. O navegador vai reclamar do certificado. É esperado: o Argo CD assinou o próprio crachá. Na sua máquina, avance; em produção, ponha um certificado de verdade.

## 2. Pegue a senha

```bash
argocd admin initial-password -n argocd
```

```text
IeJqpRLR3NtgFOr5

 This password must be only used for first time login. We strongly recommend you update the password using `argocd account update-password`.
```

A sua será outra. Entre na tela com `admin` e ela.

## 3. Entre pelo terminal

```bash
argocd login localhost:8080 --username admin --insecure
```

```text
'admin:login' logged in successfully
Context 'localhost:8080' updated
```

O `--insecure` diz “aceito esse certificado feito em casa”. Só use com o túnel local.

## 4. Troque a senha e rasgue o papel

```bash
argocd account update-password
kubectl delete secret argocd-initial-admin-secret -n argocd
```

```text
Password updated
Context 'localhost:8080' updated
secret "argocd-initial-admin-secret" deleted from argocd namespace
```

Apagar esse Secret não apaga a senha nova. Ela vive, embaralhada, em outro lugar: o `argocd-secret`. Nesse **não mexa**.

## O que há na tela

| Lugar | Mostra |
| --- | --- |
| **Applications** | Um cartão por aplicação, com duas etiquetas: sync e saúde |
| Dentro do cartão | A árvore: Deployment, ReplicaSet, Pods, com registros e eventos |
| **Settings** | Repositórios, clusters, projetos e contas |
| **User Info** | Quem é você e em quais grupos está |

## Os primeiros comandos

```bash
argocd account get-user-info
argocd cluster list
argocd app list
```

```text
Logged In: true
Username: admin
Issuer: argocd
Groups: 
SERVER                          NAME        VERSION  STATUS   MESSAGE                                                  PROJECT
https://kubernetes.default.svc  in-cluster  1.37.0   Unknown  Cluster has no applications and is not being monitored.  
NAME  CLUSTER  NAMESPACE  PROJECT  STATUS  HEALTH  SYNCPOLICY  CONDITIONS  REPO  PATH  TARGET
```

O `in-cluster` é o cluster onde o próprio Argo CD mora. O `Unknown` some assim que houver uma aplicação.

## Tela ou terminal?

Os dois usam a mesma API. A tela é ótima para **ver**: a árvore de recursos conta a história de um problema. O terminal é ótimo para **repetir**. E para **mudar** algo que deva durar, use nenhum dos dois: use o Git.

> [!nao] Deixar todo mundo entrar como admin
>
> O histórico dirá que “admin” fez tudo. Assim que houver uma segunda pessoa, crie [contas ou SSO](/conceitos/usuarios-e-sso-no-argo-cd) e desligue o admin.

> [!atencao] Perdeu a senha?
>
> Apague os campos `admin.password` e `admin.passwordMtime` do Secret `argocd-secret` e reinicie o `argocd-server`. Ele sorteia outra senha e recria o envelope.
