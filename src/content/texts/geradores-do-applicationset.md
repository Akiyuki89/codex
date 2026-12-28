> [!definicao]
>
> Um **gerador** é a parte do ApplicationSet que **produz a lista de itens**. Cada item traz valores, como `nome` e `caminho`, que preenchem as lacunas do molde.

> [!analogia] A chamada da escola
>
> A professora quer uma carteira para cada aluno. De onde ela tira os nomes? Pode **escrever** a lista. Pode **olhar** quem está na sala. Pode **abrir as fichas** da secretaria, que trazem também a altura e a alergia. Todas dão uma lista. Muda de onde ela vem e quanto ela conta.

```animacao
chamada-da-escola-argocd
```

## Qual usar

| Pergunta | Gerador |
| --- | --- |
| Para cada item que eu escrever | `list` |
| Para cada pasta do repositório | `git` com `directories` |
| Para cada arquivo de configuração | `git` com `files` |
| Para cada cluster cadastrado | `clusters` |
| Para cada *pull request* aberto | `pullRequest` |
| Para cada repositório da organização | `scmProvider` |
| Para cada par de dois geradores | `matrix` |

## `list`: escrita à mão

```yaml
generators:
  - list:
      elements:
        - ambiente: teste
          namespace: loja-teste
        - ambiente: producao
          namespace: loja-producao
```

No molde, `{{.ambiente}}` e `{{.namespace}}`. Bom para uma lista curta que quase não muda.

## `git` por arquivos: a ficha completa

Uma pasta só dá o nome dela. Um **arquivo** dá quantos campos você quiser:

```yaml ambientes/teste.yaml
ambiente: teste
namespace: loja-teste
```

```yaml
generators:
  - git:
      repoURL: http://gitea.git.svc/loja/entregas.git
      revision: main
      files:
        - path: ambientes/*.yaml
```

Cada campo do arquivo vira uma lacuna. Ambiente novo é arquivo novo.

## `git` por pastas, com exceção

```yaml
directories:
  - path: servicos/*
  - path: servicos/rascunho
    exclude: true
```

O `exclude` sempre vence, em qualquer ordem.

## `clusters`: quem está cadastrado

Ele lê a lista de clusters que o Argo CD conhece e filtra por rótulo:

```yaml
generators:
  - clusters:
      selector:
        matchLabels:
          ambiente: producao
```

O molde ganha `{{.name}}` e `{{.server}}`. Cadastrou um cluster com aquele rótulo? As aplicações aparecem nele.

## `matrix`: cruzar dois

“Cada serviço, em cada cluster de produção”:

```yaml clusters-set.yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: base-dos-clusters
  namespace: argocd
spec:
  goTemplate: true
  goTemplateOptions: ["missingkey=error"]
  generators:
    - matrix:
        generators:
          - git:
              repoURL: http://gitea.git.svc/loja/entregas.git
              revision: main
              directories:
                - path: servicos/*
          - clusters:
              selector:
                matchLabels:
                  ambiente: producao
  template:
    metadata:
      name: "{{.path.basename}}-{{.name}}"
    spec:
      project: default
      source:
        repoURL: http://gitea.git.svc/loja/entregas.git
        targetRevision: main
        path: "{{.path.path}}"
      destination:
        name: "{{.name}}"
        namespace: "{{.path.basename}}-{{.name}}"
      syncPolicy:
        automated: {}
        syncOptions:
          - CreateNamespace=true
```

Três serviços e um cluster com o rótulo:

```text
NAME                     CLUSTER   NAMESPACE         STATUS  HEALTH
argocd/cupons-producao   producao  cupons-producao   Synced  Healthy
argocd/estoque-producao  producao  estoque-producao  Synced  Healthy
argocd/frete-producao    producao  frete-producao    Synced  Healthy
```

Com dois clusters seriam seis. Com dez, trinta. Faça essa conta antes de aplicar.

O irmão dele, o `merge`, não cruza: ele **completa**. Uma lista dá os valores padrão, e a outra troca os de alguns itens.

> [!sim] O nome da aplicação tem de ser único
>
> Ponha no nome tudo o que varia: serviço **e** cluster. Se duas combinações derem o mesmo nome, o conjunto dá erro.

> [!nao] Matrix dentro de matrix
>
> Funciona até o dia em que alguém pergunta por que aquela aplicação existe. Dois ApplicationSets pequenos se leem melhor.

> [!atencao] Lista vazia sem erro
>
> Um seletor com o rótulo errado gera **zero** aplicações, e o ApplicationSet diz que está tudo certo. Se nada nasceu, confira com `argocd appset generate` e veja os rótulos com `kubectl get secret -n argocd -l argocd.argoproj.io/secret-type=cluster --show-labels`.
