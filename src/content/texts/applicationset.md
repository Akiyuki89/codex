> [!definicao]
>
> Um **ApplicationSet** é um recurso que **fabrica Applications**: um **gerador** produz uma lista de itens, e um **molde** (*template*) vira uma Application para cada item.

> [!analogia] O carimbo e a lista de convidados
>
> Você vai mandar cem convites. Escrever à mão cansa e dá erro. Então faz um **carimbo** com o espaço do nome em branco e pega a **lista** de convidados. Entrou alguém na lista? Mais uma carimbada. O carimbo é o molde. A lista é o gerador.

```animacao
carimbo-de-convites-argocd
```

## O primeiro molde

Cada pasta dentro de `servicos/` vira uma aplicação:

```yaml servicos-set.yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: servicos
  namespace: argocd
spec:
  goTemplate: true
  goTemplateOptions: ["missingkey=error"]
  generators:
    - git:
        repoURL: http://gitea.git.svc/loja/entregas.git
        revision: main
        directories:
          - path: servicos/*
  template:
    metadata:
      name: "{{.path.basename}}"
    spec:
      project: default
      source:
        repoURL: http://gitea.git.svc/loja/entregas.git
        targetRevision: main
        path: "{{.path.path}}"
      destination:
        server: https://kubernetes.default.svc
        namespace: "{{.path.basename}}"
      syncPolicy:
        automated:
          prune: true
          selfHeal: true
        syncOptions:
          - CreateNamespace=true
```

- `generators` é a lista: aqui, as pastas.
- `template` é uma Application com lacunas. `{{.path.path}}` vira `servicos/frete`, e `{{.path.basename}}` vira `frete`.
- `missingkey=error` faz uma lacuna com nome errado virar **erro**. Sem ela, sairia um texto estranho no lugar, e a aplicação nasceria torta.

## Prove antes de servir

```bash
argocd appset generate servicos-set.yaml -o yaml
```

O comando mostra as fichas prontas, sem criar nada. Gostou? Aplique:

```bash
kubectl apply -f servicos-set.yaml
argocd app list
```

```text
NAME            NAMESPACE  PROJECT  STATUS  HEALTH   SYNCPOLICY
argocd/cupons   cupons     default  Synced  Healthy  Auto-Prune
argocd/estoque  estoque    default  Synced  Healthy  Auto-Prune
argocd/frete    frete      default  Synced  Healthy  Auto-Prune
```

Um commit com a pasta `servicos/pontos` fez nascer a aplicação `pontos`, sem tocar em mais nada.

Se demorar, é normal: ele relê o Git a cada **3 minutos**. O aviso instantâneo do Git precisa de um webhook próprio, separado do das aplicações. Para não esperar no laboratório:

```bash
kubectl annotate applicationset servicos -n argocd argocd.argoproj.io/application-set-refresh=true
```

## O molde manda

Tentamos desligar o automático de uma aplicação gerada:

```bash
argocd app set frete --sync-policy none
argocd app get frete | grep "Sync Policy"
```

```text
Sync Policy:        Automated (Prune)
```

Quatro segundos depois, estava ligado de novo. Mude o molde, ou diga a ele o que ignorar, para poder pausar uma aplicação numa emergência:

```yaml
spec:
  ignoreApplicationDifferences:
    - jsonPointers:
        - /spec/syncPolicy
```

## Sair da lista apaga

A pasta sumiu do Git, a aplicação some, e os recursos dela também. Apagar o ApplicationSet apaga **todas** as filhas. Os freios:

| Freio | Efeito |
| --- | --- |
| `spec.syncPolicy.applicationsSync: create-update` | cria e altera, mas não apaga quem saiu da lista |
| `spec.syncPolicy.preserveResourcesOnDeletion: true` | some a ficha, os recursos ficam |
| `kubectl delete applicationset servicos --cascade=orphan` | apaga o molde e deixa as fichas |

## Um degrau de cada vez

Por padrão, mudou o molde, mudam todas juntas. O modo `RollingSync`, em fase beta, anda por degraus e só sobe quando o degrau de baixo está saudável:

```yaml
spec:
  strategy:
    type: RollingSync
    rollingSync:
      steps:
        - matchExpressions:
            - { key: ambiente, operator: In, values: [teste] }
        - matchExpressions:
            - { key: ambiente, operator: In, values: [producao] }
```

Com uma versão quebrada no Git, o teste travou e a produção **não foi tocada**:

```text
1  loja-teste     Progressing  Application resource became Progressing, updating status from Pending to Progressing
2  loja-producao  Waiting      Application has pending changes, setting status to Waiting
```

Ele precisa ser ligado (`applicationsetcontroller.enable.progressive.syncs: "true"` em `argocd-cmd-params-cm`, e reiniciar o controlador). As aplicações precisam do rótulo usado nos degraus, e o sync automático delas é desligado: quem aperta o botão passa a ser ele.

> [!sim] Quando as aplicações são irmãs
>
> Muitos serviços com a mesma forma, ou o mesmo serviço em vários lugares.

> [!nao] Um molde cheio de `if`
>
> Se cada item é uma exceção, o molde vira um quebra-cabeça. Fichas separadas, com [app of apps](/conceitos/app-of-apps), são mais honestas.

> [!atencao] Só administradores criam ApplicationSets
>
> O molde pode criar uma aplicação em qualquer projeto. Se o campo `project` vier de uma lacuna, quem escreve na lista escolhe as próprias permissões. Deixe o projeto **fixo** no molde.
