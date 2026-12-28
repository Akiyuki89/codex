> [!definicao]
>
> Um **ambiente de prévia** (*preview*) é uma cópia temporária da aplicação, criada para **um pull request** e apagada quando ele fecha.

> [!analogia] O provador da loja
>
> Você não compra a roupa para depois ver se serve. Leva ao **provador**, veste, chama alguém para opinar. Saiu, o provador é esvaziado para o próximo. Cada pessoa tem o seu, e ninguém prova roupa no meio da loja.

```animacao
provador-da-loja-argocd
```

## O problema

Há um ambiente de teste só. Três pessoas querem mostrar três mudanças. Uma sobrescreve a outra, e ninguém sabe de quem é a tela que está no ar.

## O molde

```yaml preview-set.yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: previa
  namespace: argocd
spec:
  goTemplate: true
  goTemplateOptions: ["missingkey=error"]
  generators:
    - pullRequest:
        requeueAfterSeconds: 60
        gitea:
          api: http://gitea.git.svc
          owner: loja
          repo: entregas
          labels:
            - previa
          tokenRef:
            secretName: gitea-token
            key: token
  template:
    metadata:
      name: "previa-{{.number}}"
    spec:
      project: default
      source:
        repoURL: http://gitea.git.svc/loja/entregas.git
        targetRevision: "{{.head_sha}}"
        path: loja/teste
      destination:
        server: https://kubernetes.default.svc
        namespace: "previa-{{.number}}"
      syncPolicy:
        automated:
          prune: true
          selfHeal: true
        syncOptions:
          - CreateNamespace=true
```

- `labels` é o porteiro: só *pull requests* com o rótulo `previa` ganham ambiente.
- `{{.number}}` é o número do *pull request*. Ele entra no nome e no namespace.
- `{{.head_sha}}` é o último commit. Novo commit, novo sync.
- `requeueAfterSeconds` é o intervalo entre as olhadas. O padrão é 30 minutos, longo demais para isso.

Abrimos o *pull request* 1 com o rótulo:

```text
NAME             NAMESPACE  PROJECT  STATUS  HEALTH   SYNCPOLICY
argocd/previa-1  previa-1   default  Synced  Healthy  Auto-Prune
```

Fechamos, e em menos de um minuto a aplicação e os recursos sumiram.

## Quando o código é outro repositório

No arranjo de [dois repositórios](/conceitos/estrutura-de-repositorios-gitops), o *pull request* é aberto no **código**, e a imagem é construída pelo CI. O molde usa a pasta de teste e troca só a imagem:

```yaml preview-github.yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: previa-github
  namespace: argocd
spec:
  goTemplate: true
  goTemplateOptions: ["missingkey=error"]
  generators:
    - pullRequest:
        requeueAfterSeconds: 600
        github:
          owner: loja-exemplo
          repo: vitrine
          labels:
            - previa
          tokenRef:
            secretName: github-token
            key: token
  template:
    metadata:
      name: "previa-{{.number}}"
    spec:
      project: previas
      source:
        repoURL: https://github.com/loja-exemplo/entregas.git
        targetRevision: main
        path: loja/teste
        kustomize:
          images:
            - "ghcr.io/loja-exemplo/vitrine:pr-{{.number}}-{{.head_short_sha_7}}"
      destination:
        server: https://kubernetes.default.svc
        namespace: "previa-{{.number}}"
      syncPolicy:
        automated:
          prune: true
          selfHeal: true
        syncOptions:
          - CreateNamespace=true
```

O CI precisa publicar a imagem **com esse mesmo nome de tag**. Enquanto ela não existe, a aplicação fica `Progressing`.

## O que sobra e o que custa

O Argo CD criou o namespace, mas não o apaga:

```text
namespace/previa-1             Active   19m
```

Vazio, ele quase não gasta. Uma tarefa semanal que remova os `previa-*` sem aplicação resolve.

Cada prévia aberta gasta de verdade: cópias, memória, disco. Uma cópia de cada serviço basta, com [cota por namespace](/conceitos/quotas-e-limites-por-namespace).

> [!sim] Um projeto só para prévias
>
> Com destinos `previa-*` e sem recursos de cluster. O pior que uma prévia consegue é estragar a si mesma.

> [!nao] Prévia ligada ao banco de produção
>
> O código dali ainda não foi revisado. Use dados inventados.

> [!atencao] Quem abre pull request roda código no seu cluster
>
> Num repositório público, qualquer pessoa abre um. O rótulo, posto por alguém do time **depois** de ler o código, é a sua trava. Não use prévia automática para contribuições de fora.
