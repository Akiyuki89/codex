> [!definicao]
>
> O Argo CD é um **conjunto de programas** pequenos, cada um num Pod. Os três essenciais são o que **lê** o Git, o que **compara e aplica** e o que **atende** as pessoas.

> [!analogia] O escritório de decoração
>
> A **recepção** atende clientes e telefone. O **arquivista** busca a foto na revista e a amplia. O **mestre de obras** segura a foto ampliada, olha a sala e manda arrumar. Há ainda um **quadro branco** com anotações rápidas: se alguém o apagar, dá trabalho, mas ninguém perde o projeto.

```animacao
escritorio-de-decoracao-argocd
```

## As sete peças

```bash
kubectl get pods -n argocd -o custom-columns=NOME:.metadata.name,DONO:.metadata.ownerReferences[0].kind
```

```text
NOME                                                DONO
argocd-application-controller-0                     StatefulSet
argocd-applicationset-controller-66bb86dc56-g2vst   ReplicaSet
argocd-dex-server-6b9fc4dcb5-jvq58                  ReplicaSet
argocd-notifications-controller-b9879b4f4-qh7zx     ReplicaSet
argocd-redis-858d85dc4f-nc5qr                       ReplicaSet
argocd-repo-server-bbbd46774-js9dh                  ReplicaSet
argocd-server-5d696b767d-4dlrg                      ReplicaSet
```

| Peça | No escritório | O que faz |
| --- | --- | --- |
| **repo-server** | Arquivista | Clona o Git e gera os manifestos |
| **application-controller** | Mestre de obras | Compara, aplica e mede a saúde |
| **argocd-server** | Recepção | Tela, API, login e avisos do Git |
| **redis** | Quadro branco | Guarda resultados por um tempo |
| **applicationset-controller** | Carimbo | Cria muitas aplicações a partir de [um molde](/conceitos/applicationset) |
| **notifications-controller** | Mensageiro | Manda [avisos](/conceitos/notificacoes-do-argo-cd) para Slack, e-mail e outros |
| **dex-server** | Porteiro | Faz a ponte com o [login da empresa](/conceitos/usuarios-e-sso-no-argo-cd) |

## O caminho de um commit

**Quem fala com quem**

```fluxo
O controller pergunta ao repo-server: o que diz o Git?
O repo-server baixa a pasta e roda Helm, Kustomize ou nada
Ele devolve uma lista de manifestos prontos
O controller compara com o que o cluster tem
Se houver diferença, ele fala com a API do Kubernetes
O argocd-server mostra o resultado para você
```

Repare: **só o controller mexe no cluster**, e **só o repo-server mexe no Git**. Separar os dois limita o estrago se um deles for invadido.

## Onde ficam os dados

Não existe banco de dados para cuidar. Tudo é objeto do Kubernetes, no namespace `argocd`:

- **Três tipos novos** ([CRDs](/conceitos/crds)): `Application`, `ApplicationSet` e `AppProject`.
- **ConfigMaps** com a configuração: `argocd-cm`, `argocd-rbac-cm`, `argocd-cmd-params-cm`.
- **Secrets** com senhas, repositórios e clusters.

Por isso o backup do Argo CD é um [arquivo YAML](/conceitos/backup-e-atualizacao-do-argo-cd).

## Se uma peça parar

| Parou | Consequência |
| --- | --- |
| Qualquer uma | **As suas aplicações continuam no ar.** Quem as roda é o Kubernetes |
| argocd-server | Sem tela e sem CLI. O sync automático segue |
| repo-server | Ninguém lê o Git. Nada novo é publicado |
| application-controller | Ninguém compara nem corrige |
| redis | Fica lento por um tempo, até refazer o rascunho |

## O erro comum

Procurar o problema na peça errada. A mensagem fala de `helm template` ou de `git fetch`? É o **repo-server**. Fala de permissão ou de recurso recusado? É o **controller**. Não consegue entrar? É o **argocd-server**.

> [!atencao] Dá para usar sem a tela
>
> Existe a instalação **core**, só com o essencial: sem tela, sem login e sem mensageiro. A CLI conversa direto com o Kubernetes, com `argocd login --core`, e vale a permissão do seu `kubeconfig`.
