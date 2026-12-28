> [!definicao]
>
> Um **AppProject** é um **grupo de aplicações com limites**: quais repositórios elas podem ler, em quais clusters e namespaces podem escrever e quais tipos de recurso podem criar.

> [!analogia] O crachá do canteiro de obras
>
> No canteiro trabalham pintor, eletricista e encanador. O crachá do pintor abre o depósito de tintas e as salas do segundo andar. Ele não abre o quadro de luz. Se o pintor tentar, a porta não abre, e não importa se ele tem boa intenção. O **AppProject** é o crachá do time.

```animacao
cracha-da-obra-argocd
```

## O problema do projeto padrão

Ao instalar, já existe um projeto chamado `default`. Ele aceita **qualquer** repositório, **qualquer** destino e **qualquer** recurso. É prático para aprender. Num cluster dividido entre times, ele deixa o time de vendas escrever no namespace do pagamento.

## Um projeto com cerca

```yaml projeto-vendas.yaml
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: vendas
  namespace: argocd
spec:
  description: Aplicações do time de vendas
  sourceRepos:
    - http://gitea.git.svc/loja/*
  destinations:
    - server: https://kubernetes.default.svc
      namespace: vendas-*
  clusterResourceWhitelist:
    - group: ""
      kind: Namespace
      name: vendas-*
  namespaceResourceBlacklist:
    - group: ""
      kind: ResourceQuota
    - group: rbac.authorization.k8s.io
      kind: "*"
```

Lendo em português:

| Campo | O que diz |
| --- | --- |
| `sourceRepos` | só repositórios da pasta `loja` |
| `destinations` | só este cluster, só namespaces que começam com `vendas-` |
| `clusterResourceWhitelist` | do que vale para o cluster todo, só pode criar Namespace, e com esse prefixo |
| `namespaceResourceBlacklist` | dentro do namespace pode tudo, menos cota e permissões |

Repare na regra invertida. O que afeta o **cluster inteiro** começa proibido, e você libera. O que vive **dentro do namespace** começa liberado, e você proíbe.

A aplicação escolhe o projeto numa linha:

```yaml
spec:
  project: vendas
```

## A porta não abre

Um repositório de fora:

```text
application repo https://github.com/argoproj/argocd-example-apps.git is not permitted in project 'vendas'
```

Um namespace que não é do time:

```text
application destination server 'https://kubernetes.default.svc' and namespace 'kube-system' do not match any of the allowed destinations in project 'vendas'
```

E a pasta que tentou criar a própria cota e uma ClusterRole. A aplicação foi aceita, mas o sync falhou inteiro, sem aplicar metade:

```text
one or more synchronization tasks are not valid: resource :ResourceQuota is not permitted
in project vendas; resource rbac.authorization.k8s.io:ClusterRole is not permitted in project vendas
```

Por que proibir a cota? Porque ela é o limite que a plataforma impôs ao time. Quem é limitado não pode editar o limite. Veja [Quotas e limites por namespace](/conceitos/quotas-e-limites-por-namespace).

## Exceções com `!`

O `!` na frente nega. Este trecho libera tudo, menos o namespace do sistema:

```yaml
destinations:
  - server: https://kubernetes.default.svc
    namespace: "!kube-system"
  - server: https://kubernetes.default.svc
    namespace: "*"
```

Prefira a lista do que **pode**. Lista do que não pode sempre esquece alguém.

## Trancar o `default`

O projeto `default` não pode ser apagado, mas pode ser esvaziado. Depois que todos os times tiverem o seu, aplique isto e ninguém mais cai nele por distração:

```yaml projeto-default.yaml
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: default
  namespace: argocd
spec:
  sourceRepos: []
  destinations: []
  namespaceResourceBlacklist:
    - group: "*"
      kind: "*"
```

Mova as aplicações antes. As que ficarem ali param de sincronizar.

> [!sim] Um projeto por time ou por área
>
> O cercado acompanha quem é dono. Produção e teste do mesmo time podem ter projetos separados, com [janelas](/conceitos/janelas-de-sync) diferentes.

> [!nao] Um projeto por aplicação
>
> Vira burocracia: cada aplicação nova pede uma cerca nova, e alguém acaba copiando a mais larga.

> [!atencao] Nunca libere o namespace argocd
>
> Quem pode escrever no namespace `argocd` pode criar uma Application em qualquer projeto, ou mudar o próprio projeto. É como deixar o pintor imprimir crachás. Esse destino é só da equipe que cuida do Argo CD.
