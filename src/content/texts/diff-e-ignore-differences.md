> [!definicao]
>
> Às vezes a diferença é **legítima**: outro programa é dono daquele campo. O **`ignoreDifferences`** diz ao Argo CD para **não contar** um campo específico na comparação.

> [!analogia] O quadro na parede da avó
>
> A foto da revista mostra a parede vazia. A avó pendurou o retrato do neto, e **não vai tirar**. O decorador tem duas saídas: brigar com ela todo dia, ou anotar na foto “**nesta parede, deixe o que estiver**”. Anote a parede. Não a casa inteira.

```animacao
parede-da-avo-argocd
```

## Ler o diff

```bash
argocd app diff busca
```

```text
===== apps/Deployment busca/busca ======
126c126
<   replicas: 3
---
>   replicas: 2
```

`<` é o cluster. `>` é o Git. A pergunta certa é: **quem pôs o 3 ali?** Descubra o autor de cada campo:

```bash
kubectl get deploy busca -n busca -o yaml --show-managed-fields
```

Procure `manager:`. Aqui, quem escreveu `replicas` foi o `kube-controller-manager`, com `subresource: scale`. É o HPA.

## Por que ele não sossega

| Causa | O que fazer |
| --- | --- |
| O HPA muda `replicas` | Tire `replicas` do Git |
| Um webhook do cluster injeta um contêiner ou um certificado | Ignore o campo injetado |
| O manifesto tem um campo com nome errado | Conserte. O Kubernetes o descarta, e ele nunca bate |
| O chart gera senha aleatória a cada leitura | Fixe a senha num Secret de fora |
| Recurso para apagar, com `prune` desligado | Decida: podar ou proteger |

**Primeira opção sempre: tirar do Git.** Campo ausente não é comparado. Ignorar é o plano B.

## Ignorar um campo

```yaml busca.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: busca
  namespace: argocd
spec:
  project: default
  source:
    repoURL: http://gitea.git.svc/loja/entregas.git
    targetRevision: main
    path: busca
  destination:
    server: https://kubernetes.default.svc
    namespace: busca
  syncPolicy:
    automated:
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
      - RespectIgnoreDifferences=true
  ignoreDifferences:
    - group: apps
      kind: Deployment
      name: busca
      jsonPointers:
        - /spec/replicas
```

```text
Sync Status:        Synced to main (6ff79f5)

NAME    READY   UP-TO-DATE   AVAILABLE   AGE
busca   3/3     3            3           99s
```

O Git diz 2, o cluster tem 3, e está `Synced`. A briga acabou. E o resto continua vigiado: trocar a **imagem** à mão ainda é desfeito em segundos.

## A linha que quase todo mundo esquece

`ignoreDifferences` sozinho vale só para a **comparação**. Na hora do sync, o valor do Git é aplicado mesmo assim, e as réplicas voltam para 2 a cada commit. Quem faz o sync **também** respeitar é `RespectIgnoreDifferences=true`. Use os dois juntos.

## Três jeitos de apontar

| Forma | Exemplo | Quando |
| --- | --- | --- |
| `jsonPointers` | `/spec/replicas` | Um campo de endereço fixo |
| `jqPathExpressions` | `.spec.template.spec.containers[] \| select(.name == "proxy")` | Um item de lista, pelo nome |
| `managedFieldsManagers` | `kube-controller-manager` | Tudo o que um programa escreveu |

Tem `/` no nome do campo? Troque por `~1`: `/metadata/labels/app.kubernetes.io~1versao`.

## A comparação pelo servidor

O jeito padrão compara textos. Existe outro, em que ele **pergunta ao cluster** como ficaria: o *server-side diff*. Ele acerta mais quando há webhooks e valores padrão. Ligue numa aplicação com uma anotação:

```yaml
metadata:
  annotations:
    argocd.argoproj.io/compare-options: ServerSideDiff=true
```

Desde a versão 3.6, quem usa `ServerSideApply=true` já ganha essa comparação.

> [!nao] Ignorar o recurso inteiro
>
> Ignorar `/spec` faz a etiqueta ficar verde e desliga a vigilância. Ninguém mais saberá se a imagem foi trocada. Ignore **um** campo, de **um** recurso.

> [!atencao] Na primeira vez, o Git vale
>
> `RespectIgnoreDifferences` só funciona quando o recurso **já existe**. Ao criar do zero, ele aplica o que está no Git, inclusive as réplicas. O HPA corrige logo em seguida.
