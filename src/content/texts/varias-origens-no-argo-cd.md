> [!definicao]
>
> Uma `Application` pode ter **mais de uma origem** (*multiple sources*). O Argo CD monta cada uma, **junta tudo** e trata como uma aplicação só.

> [!analogia] O sanduíche de duas lojas
>
> O pão é da padaria, o recheio é de casa. Você não pede à padaria para guardar a sua geleia, nem aprende a fazer pão. **Junta os dois no prato.** O chart é o pão: feito por quem entende. Os valores são o recheio, e só você sabe o gosto.

```animacao
sanduiche-de-duas-lojas-argocd
```

## O problema

Você quer usar um chart público e guardar os **seus** valores no **seu** repositório, com revisão e histórico. Com uma origem só, sobram opções ruins: copiar o chart inteiro para o seu Git, ou encher a `Application` de valores.

## O arquivo de valores, no seu Git

```yaml recados/values-producao.yaml
replicaCount: 2
ui:
  message: "Valores vindos do nosso Git"
```

E um recurso extra, que o chart não tem:

```yaml recados/extras/aviso.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: aviso-da-loja
data:
  texto: "Este arquivo é nosso, não do chart"
```

## As duas origens

```yaml recados.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: recados
  namespace: argocd
spec:
  project: default
  sources:                                    # no plural
    - repoURL: https://stefanprodan.github.io/podinfo
      chart: podinfo
      targetRevision: 7.1.0
      helm:
        releaseName: recados
        valueFiles:
          - $nossos/recados/values-producao.yaml
    - repoURL: http://gitea.git.svc/loja/entregas.git
      targetRevision: main
      ref: nossos                             # o apelido
      path: recados/extras                    # e também aplique esta pasta
  destination:
    server: https://kubernetes.default.svc
    namespace: recados
  syncPolicy:
    syncOptions:
      - CreateNamespace=true
```

A peça-chave é o **`ref`**: ele dá um apelido ao repositório. Depois, `$nossos` quer dizer “a raiz desse repositório”.

```bash
kubectl apply -f recados.yaml
argocd app get recados
```

```text
Sources:
- Repo:             https://stefanprodan.github.io/podinfo
  Target:           7.1.0
  Helm Values:      $nossos/recados/values-producao.yaml
- Repo:             http://gitea.git.svc/loja/entregas.git
  Target:           main
  Path:             recados/extras
  Ref:              nossos
```

Depois do sync, os três recursos aparecem juntos:

```text
GROUP  KIND        NAMESPACE  NAME             STATUS  HEALTH       HOOK  MESSAGE
       ConfigMap   recados    aviso-da-loja    Synced                     configmap/aviso-da-loja created
       Service     recados    recados-podinfo  Synced  Healthy            service/recados-podinfo configured
apps   Deployment  recados    recados-podinfo  Synced  Progressing        deployment.apps/recados-podinfo configured
```

## Só valores, sem pasta

Tire o `path` da segunda origem, e o repositório serve **apenas** para emprestar arquivos. É a forma mais comum. Deixe o `path` só se houver manifestos para aplicar.

## As regras do cifrão

- Ele só vale **no começo** do caminho: `$nossos/...`.
- O caminho parte sempre da **raiz** do repositório, mesmo que a origem tenha `path`.
- A origem com `ref` não pode ser um chart.

## Se duas origens criarem a mesma coisa

A **última** da lista ganha, e aparece o aviso `RepeatedResourceWarning`. Dá para usar de propósito, para substituir um recurso do chart. É melhor quando o chart já tem um valor para isso.

> [!nao] Juntar aplicações diferentes
>
> A API, o site e o banco na mesma `Application`, por serem “do mesmo projeto”: um erro em um trava os três, e voltar atrás leva todos. Passou de duas ou três origens, o caminho é [App of Apps](/conceitos/app-of-apps) ou [ApplicationSet](/conceitos/applicationset).

> [!atencao] Quando source e sources aparecem juntos
>
> O singular é **ignorado**, sem erro. Se você mudou `source` e nada aconteceu, procure um `sources` esquecido no mesmo arquivo. E a CLI, com `--repo` e `--path`, só cria aplicações de uma origem: para várias, use o arquivo.
