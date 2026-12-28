> [!definicao]
>
> Num repositório de entregas, a **arquitetura limpa** é separar três perguntas: **como** a loja é feita, **qual versão** cada ambiente roda e **o que** é permitido. Cada uma mora num lugar e muda por um motivo.

> [!analogia] A receita, o cardápio e o alvará
>
> No restaurante, a **receita** ensina a fazer o prato. O **cardápio** diz qual receita se serve hoje. O **alvará** diz o que aquela cozinha pode vender. Trocar o cardápio não reescreve a receita, e nenhum cozinheiro muda o próprio alvará.

```animacao
receita-cardapio-alvara-argocd
```

## Quem é quem

| No restaurante | Aqui | Muda quando |
| --- | --- | --- |
| Receita | `loja/` | O time cria algo novo |
| Cardápio | `ambientes/*.yaml` | Uma versão é promovida |
| Alvará | `plataforma/projetos.yaml` | Uma permissão é discutida |

E a regra das setas continua valendo: a loja não sabe em que ambiente está, nem que existe um Argo CD.

## A raiz

```yaml entregas/raiz.yaml
# O único arquivo aplicado à mão. O resto nasce dele.
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata: { name: plataforma, namespace: argocd }
spec:
  description: As ferramentas de que as lojas precisam
  sourceRepos: [http://gitea.git.svc/jasmim/entregas.git]
  destinations:
    - { server: https://kubernetes.default.svc, namespace: argocd }
    - { server: https://kubernetes.default.svc, namespace: argo-rollouts }
    - { server: https://kubernetes.default.svc, namespace: medidores }
  clusterResourceWhitelist: [{ group: "*", kind: "*" }]
---
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata: { name: raiz, namespace: argocd }
spec:
  project: plataforma
  source: { repoURL: http://gitea.git.svc/jasmim/entregas.git, targetRevision: main, path: plataforma }
  destination: { server: https://kubernetes.default.svc, namespace: argocd }
  syncPolicy:
    automated: { prune: false, selfHeal: true } # um arquivo sumido daqui não pode levar ambientes junto
    syncOptions: [ServerSideApply=true]
```

É a única coisa que alguém aplica. Ela aponta para a pasta `plataforma/`, e tudo o que estiver lá passa a existir. O `prune` fica desligado aqui de propósito: um arquivo apagado por engano não pode levar um ambiente junto.

## As cercas

```yaml entregas/plataforma/projetos.yaml
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata: { name: floricultura, namespace: argocd, annotations: { argocd.argoproj.io/sync-wave: "-2" } }
spec:
  description: Os três ambientes da floricultura
  sourceRepos: [http://gitea.git.svc/jasmim/entregas.git]
  destinations: [{ server: https://kubernetes.default.svc, namespace: floricultura-* }]
  clusterResourceWhitelist: [{ group: "", kind: Namespace, name: floricultura-* }]
  namespaceResourceWhitelist: # o que a loja usa, e nada além
    - { group: argoproj.io, kind: Rollout }
    - { group: argoproj.io, kind: AnalysisTemplate }
    - { group: "", kind: Service }
    - { group: "", kind: ConfigMap }
  syncWindows: # fim de semana do Dia das Mães: ninguém publica sem querer
    - kind: deny
      schedule: 0 18 7 5 *
      duration: 60h
      timeZone: America/Sao_Paulo
      applications: [floricultura-producao]
      manualSync: true
---
# O projeto que vem de fábrica aceita tudo. Aqui ele não aceita nada.
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata: { name: default, namespace: argocd, annotations: { argocd.argoproj.io/sync-wave: "-2" } }
spec: { sourceRepos: [], destinations: [], clusterResourceWhitelist: [] }
```

- **`namespaceResourceWhitelist`** é uma lista curta. Se alguém puser no Git um `Secret` ou uma permissão nova para a loja, o Argo CD recusa a entrega.
- **`default`** é o projeto que já vem pronto, e aceita **qualquer coisa**. Esvaziar esse projeto é a primeira tranca de uma instalação séria.
- **`syncWindows`** fecha a porta de produção no fim de semana do Dia das Mães. Ela aparece de novo nos [acidentes](/conceitos/floricultura-com-argo-cd-acidentes).

## As ferramentas

```yaml entregas/plataforma/ferramentas.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata: { name: rollouts, namespace: argocd, annotations: { argocd.argoproj.io/sync-wave: "-1" } }
spec:
  project: plataforma
  source: { repoURL: http://gitea.git.svc/jasmim/entregas.git, targetRevision: main, path: ferramentas/rollouts }
  destination: { server: https://kubernetes.default.svc, namespace: argo-rollouts }
  syncPolicy: { automated: { prune: false, selfHeal: true }, syncOptions: [CreateNamespace=true, ServerSideApply=true] }
---
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata: { name: prometheus, namespace: argocd, annotations: { argocd.argoproj.io/sync-wave: "-1" } }
spec:
  project: plataforma
  source: { repoURL: http://gitea.git.svc/jasmim/entregas.git, targetRevision: main, path: ferramentas/prometheus }
  destination: { server: https://kubernetes.default.svc, namespace: medidores }
  syncPolicy: { automated: { prune: false, selfHeal: true }, syncOptions: [CreateNamespace=true] }
```

```yaml entregas/ferramentas/rollouts/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: argo-rollouts
resources: [https://github.com/argoproj/argo-rollouts/releases/download/v1.11.0/install.yaml]
```

As anotações `sync-wave` dão a ordem: cercas (`-2`), ferramentas (`-1`), ambientes (`0`). Sem ordem, a loja chegaria antes de o cluster saber o que é um `Rollout`.

Há uma pegadinha. De fábrica, a raiz **não espera** uma aplicação filha ficar saudável. Para ela esperar, ensinamos o Argo CD a ler a saúde de uma aplicação:

```yaml laboratorio/argocd/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: argocd
resources: [https://raw.githubusercontent.com/argoproj/argo-cd/v3.6.7/manifests/install.yaml]
patches:
  - patch: | # login por empresa não faz falta aqui
      $patch: delete
      apiVersion: apps/v1
      kind: Deployment
      metadata: { name: argocd-dex-server }
  - patch: | # as mensagens moram no Git, em plataforma/carimbos.yaml
      $patch: delete
      apiVersion: v1
      kind: ConfigMap
      metadata: { name: argocd-notifications-cm }
  - patch: |
      apiVersion: v1
      kind: ConfigMap
      metadata: { name: argocd-cm }
      data:
        # A raiz só passa de uma onda para a outra quando a aplicação filha está saudável
        resource.customizations.health.argoproj.io_Application: |
          hs = { status = "Progressing", message = "" }
          if obj.status ~= nil and obj.status.health ~= nil then
            hs.status = obj.status.health.status
            hs.message = obj.status.health.message or ""
          end
          return hs
  - patch: |
      apiVersion: v1
      kind: Service
      metadata: { name: argocd-server }
      spec:
        type: NodePort # sem escrever "protocol", o Kustomize não acha a porta e ignora a mudança, calado
        ports: [{ name: https, port: 443, protocol: TCP, targetPort: 8080, nodePort: 31182 }]
```

## O molde e as fichas

```yaml entregas/plataforma/conjunto.yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata: { name: floricultura, namespace: argocd }
spec:
  goTemplate: true
  goTemplateOptions: [missingkey=error]
  generators:
    - git:
        repoURL: http://gitea.git.svc/jasmim/entregas.git
        revision: main
        files: [{ path: ambientes/*.yaml }]
        requeueAfterSeconds: 10 # o molde não entende a campainha do Gitea. São três fichas: perguntar sai barato
  syncPolicy: { preserveResourcesOnDeletion: true } # apagar a ficha não apaga a loja
  template:
    metadata:
      name: "floricultura-{{.ambiente}}"
      labels: { ambiente: "{{.ambiente}}" }
      annotations:
        argocd.argoproj.io/manifest-generate-paths: /loja
        notifications.argoproj.io/subscribe.publicou.gitea: ""
        notifications.argoproj.io/subscribe.adoeceu.gitea: ""
    spec:
      project: floricultura
      source:
        repoURL: http://gitea.git.svc/jasmim/entregas.git
        targetRevision: "{{.revisao}}"
        path: "loja/ambientes/{{.ambiente}}"
      destination: { server: https://kubernetes.default.svc, namespace: "floricultura-{{.ambiente}}" }
      ignoreDifferences: # o Argo Rollouts escreve nos Services qual versão cada um atende. Não desfaça
        - { group: "", kind: Service, jqPathExpressions: ['.spec.selector["rollouts-pod-template-hash"]'] }
      syncPolicy:
        automated: { prune: true, selfHeal: true }
        syncOptions: [CreateNamespace=true, ServerSideApply=true, RespectIgnoreDifferences=true]
        retry: { limit: 3, backoff: { duration: 5s, factor: 2, maxDuration: 1m } }
```

```yaml entregas/ambientes/teste.yaml
ambiente: teste
revisao: main
```

As outras duas fichas são iguais, com `homologacao` e `producao` no nome. O `ligar.sh` prende essas duas ao primeiro commit, e a de produção passa a ser assim:

```yaml ambientes/producao.yaml
ambiente: producao
revisao: "80eb70ee…o commit inteiro, com 40 letras e números…"
```

O segredo do desenho está em `targetRevision: "{{.revisao}}"`. Produção não segue o `main`. Ela roda **a fotografia exata** de um commit: a base, a imagem e os ajustes, todos juntos.

| Pergunta | Resposta |
| --- | --- |
| O que está em produção? | O commit escrito na ficha |
| O que vai mudar se eu promover? | A diferença entre dois commits |
| Mexi na base. Produção mudou? | Não, até alguém mudar a ficha |
| Como volto? | Escrevendo o commit anterior na ficha |

`ignoreDifferences` evita uma briga entre dois programas. Durante o canário, o Argo Rollouts escreve nos Services **qual versão** cada um atende. Isso não está no Git. Sem essas linhas, o Argo CD desfazia a anotação, o outro refazia, e a loja piscava entre `Synced` e `OutOfSync`. Descobrimos olhando os eventos, porque nada parecia quebrado.

`preserveResourcesOnDeletion` é o cinto de segurança. Se a ficha for apagada, a aplicação some da tela, e a loja **continua vendendo**.

> [!nao] Um ramo do Git para cada ambiente
>
> Parece organizado: `teste`, `homologacao`, `producao`. Em poucas semanas cada ramo tem um conserto que os outros não têm, e juntar um no outro vira um quebra-cabeça. Aqui há um ramo só, e o ambiente é um **ponteiro** dentro dele.

> [!atencao] O preço do ponteiro
>
> Um conserto urgente **só** para produção não pode pular a fila: o commit vem depois de tudo o que já está no `main`. Se houver mudança pela metade ali, ela vai junto. A saída é manter o `main` sempre publicável, com mudanças pequenas.
