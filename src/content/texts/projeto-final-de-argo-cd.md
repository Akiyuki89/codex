> [!definicao]
>
> Este projeto junta a trilha: um **repositório de entregas** que descreve uma loja em **dois ambientes**, com cerca de segurança, promoção por digest e volta. No fim, você apaga tudo e reconstrói com **um comando**.

> [!analogia] A maquete com manual
>
> Quem monta uma maquete de trem sem manual depende da memória. Se o gato derruba, acabou. Com o manual, o gato vira só um incômodo: abre a caixa e monta de novo, igual. Aqui você escreve o manual, monta, e no fim **derruba de propósito**.

```animacao
maquete-com-manual-argocd
```

## O que você precisa

- [ ] Um cluster local, com o [Argo CD instalado](/conceitos/instalar-o-argo-cd).
- [ ] Um repositório que o Argo CD alcance, como o do [laboratório](/conceitos/git-de-laboratorio-do-argo-cd).
- [ ] O `kubectl`, o `argocd` e o `kustomize` na sua máquina.

## O repositório

```arvore
entregas/
  raiz.yaml
  plataforma/
    projeto-loja.yaml
    loja-set.yaml
  ambientes/
    teste.yaml
    producao.yaml
  loja/
    base/
      deployment.yaml
      service.yaml
      kustomization.yaml
    teste/
      kustomization.yaml
    producao/
      kustomization.yaml
  conferir.sh
  promover.sh
```

A pasta `loja/` é a de [Estrutura de repositórios](/conceitos/estrutura-de-repositorios-gitops). Os dois scripts são os de [Promover entre ambientes](/conceitos/promocao-entre-ambientes). O resto é novo.

## 1. A raiz

É o único arquivo que alguém aplica à mão:

```yaml raiz.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: raiz
  namespace: argocd
spec:
  project: default
  source:
    repoURL: http://gitea.git.svc/loja/entregas.git
    targetRevision: main
    path: plataforma
  destination:
    server: https://kubernetes.default.svc
    namespace: argocd
  syncPolicy:
    automated:
      prune: false
      selfHeal: true
```

O `prune` fica desligado: tirar um arquivo daqui por engano não pode derrubar ambientes.

## 2. A cerca

```yaml plataforma/projeto-loja.yaml
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: loja
  namespace: argocd
  annotations:
    argocd.argoproj.io/sync-wave: "-1"
spec:
  description: Ambientes da loja
  sourceRepos:
    - http://gitea.git.svc/loja/entregas.git
  destinations:
    - server: https://kubernetes.default.svc
      namespace: loja-*
  clusterResourceWhitelist:
    - group: ""
      kind: Namespace
      name: loja-*
```

A onda `-1` faz a cerca existir antes das aplicações que moram nela.

## 3. O molde

```yaml plataforma/loja-set.yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: loja
  namespace: argocd
spec:
  goTemplate: true
  goTemplateOptions: ["missingkey=error"]
  generators:
    - git:
        repoURL: http://gitea.git.svc/loja/entregas.git
        revision: main
        files:
          - path: ambientes/*.yaml
  template:
    metadata:
      name: "loja-{{.ambiente}}"
      labels:
        ambiente: "{{.ambiente}}"
    spec:
      project: loja
      source:
        repoURL: http://gitea.git.svc/loja/entregas.git
        targetRevision: main
        path: "loja/{{.ambiente}}"
      destination:
        server: https://kubernetes.default.svc
        namespace: "{{.namespace}}"
      syncPolicy:
        automated:
          prune: false
          selfHeal: true
        syncOptions:
          - CreateNamespace=true
```

E um arquivo por ambiente:

```yaml ambientes/teste.yaml
ambiente: teste
namespace: loja-teste
```

```yaml ambientes/producao.yaml
ambiente: producao
namespace: loja-producao
```

## 4. Ligar

Confira, envie e aplique:

```bash
bash conferir.sh
git add . && git commit -m "A loja inteira" && git push
kubectl apply -f raiz.yaml
argocd app list
```

Em até um minuto, a lista mostra três aplicações: `raiz`, `loja-teste` e `loja-producao`. As duas da loja nasceram do molde. Espere as três ficarem `Synced` e `Healthy`.

## 5. Três acidentes

**Alguém mexe à mão.** Produção perde as cópias:

```bash
kubectl scale deployment vitrine -n loja-producao --replicas=0
kubectl get deployment vitrine -n loja-producao
```

Repita o segundo comando: em segundos, as cópias voltam ao número escrito no Git.

**Alguém apaga o que não devia.**

```bash
kubectl delete service vitrine -n loja-producao
kubectl get service vitrine -n loja-producao
```

No começo, pode vir `NotFound`. Repita, e o Service está lá de novo, com a idade de poucos segundos.

**Uma versão ruim chega a produção.** Promova e volte:

```bash
bash promover.sh
git switch main && git merge --ff-only @{-1} && git push
git revert --no-edit HEAD && git push
argocd app history loja-producao
```

O histórico ganha duas linhas: a da promoção e a do `revert`. A versão que está no ar é a de antes, e o Git conta a história inteira.

## 6. A prova final

Apague tudo, **de cima para baixo**:

```bash
kubectl delete application raiz -n argocd
kubectl delete applicationset loja -n argocd
kubectl wait --for=delete application/loja-teste application/loja-producao -n argocd --timeout=2m
kubectl delete appproject loja -n argocd
kubectl delete namespace loja-teste loja-producao
```

A ordem importa. A `raiz` tem `selfHeal`: se o molde sair primeiro, ela o recria. E o projeto sai depois das aplicações, porque elas precisam dele para fazer a limpeza.

Apagar o molde **apaga a loja junto**. Aqui é o que queremos. Num ambiente de verdade, ponha `preserveResourcesOnDeletion: true` no `syncPolicy` do ApplicationSet: o molde some, e os programas continuam no ar.

Não sobrou nada. Agora o manual:

```bash
kubectl apply -f raiz.yaml
```

Acompanhe com `argocd app list`, até as três ficarem `Synced` e `Healthy`.

O que voltou é o que o Git descreve, na versão certa, com o número certo de cópias. Ninguém precisou lembrar de nada.

## Confira se terminou

- [ ] Só `raiz.yaml` foi aplicado à mão.
- [ ] Você sabe dizer, só pelo Git, qual versão está em produção.
- [ ] Uma mudança feita à mão some sozinha.
- [ ] Voltar uma versão é reverter um commit.
- [ ] Uma aplicação do projeto `loja` não consegue escrever em `kube-system`.
- [ ] O cluster pode ser apagado sem susto.

## Vá além

- Troque o Deployment por um [Rollout](/conceitos/canary-com-argo-rollouts) em produção.
- Acrescente uma senha com [Sealed Secrets](/conceitos/sealed-secrets).
- Crie um terceiro ambiente. Devem bastar um arquivo e uma pasta.
- Ponha o resultado no commit com as [notificações](/conceitos/notificacoes-do-argo-cd).

> [!atencao] O que esta prova não cobre
>
> A loja do exemplo não tem banco. Dados não renascem do Git: eles precisam de backup próprio, testado do mesmo jeito. Numa aplicação com disco, faça a prova final num cluster separado.
