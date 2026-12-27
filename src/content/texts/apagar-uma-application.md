> [!definicao]
>
> Apagar uma `Application` tem dois sentidos possíveis: apagar **a ficha e os recursos** (em cascata) ou apagar **só a ficha** e deixar tudo rodando. Quem decide é um campo chamado **finalizer**.

> [!analogia] Cancelar a assinatura da academia
>
> Você cancela a matrícula. E o que está **no armário**? Se há um bilhete no cadastro dizendo “esvaziar o armário antes de cancelar”, alguém esvazia. Sem o bilhete, a matrícula some, e o tênis fica lá, sem dono, ocupando espaço. O finalizer é o bilhete.

```animacao
armario-da-academia-argocd
```

## A tabela que evita acidentes

| Como você apaga | Tem o finalizer? | Os recursos |
| --- | --- | --- |
| `argocd app delete vitrine` | Tanto faz | **Somem** |
| `argocd app delete vitrine --cascade=false` | Tanto faz | Ficam |
| `kubectl delete app vitrine -n argocd` | Não | Ficam |
| `kubectl delete app vitrine -n argocd` | **Sim** | **Somem** |

As duas últimas linhas são o **mesmo comando** com finais opostos.

## O bilhete

```yaml vitrine.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: vitrine
  namespace: argocd
  finalizers:
    - resources-finalizer.argocd.argoproj.io      # leve os recursos junto
spec:
  project: default
  source:
    repoURL: http://gitea.git.svc/loja/entregas.git
    targetRevision: main
    path: vitrine
  destination:
    server: https://kubernetes.default.svc
    namespace: loja
```

## Veja a diferença

Uma aplicação chamada `marcada`, **sem** o finalizer:

```bash
kubectl delete app marcada -n argocd
kubectl get deploy,svc -n marcada
```

```text
application.argoproj.io "marcada" deleted from argocd namespace
NAME                      READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/vitrine   1/1     1            1           11s

NAME              TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)   AGE
service/vitrine   ClusterIP   10.96.168.21   <none>        80/TCP    11s
```

A ficha sumiu, e o site continua no ar. Aplique a `Application` de novo, e ela **reencontra** os recursos, já `Synced`. Nada reinicia.

## Mudar de casa sem derrubar o site

Esse comportamento é útil quando você quer:

- **Renomear** uma aplicação.
- **Mudar** o dono dos recursos para outra `Application`.
- **Sair** do Argo CD.

**Troca de dono, sem queda**

```fluxo
Desligue o sync automático da antiga
Apague a antiga com --cascade=false
Crie a nova apontando para a mesma pasta
Confira o diff: deve mudar só a anotação de dono
Sincronize
```

## Proteger o que não pode sumir

Alguns recursos devem sobreviver até a uma cascata, como um disco com dados:

```yaml
metadata:
  annotations:
    argocd.argoproj.io/sync-options: Delete=false
```

Com `Delete=confirm`, ele **pergunta** antes. Veja em [Opções de sync](/conceitos/opcoes-de-sync).

## Presa em “Deleting”

A aplicação fica apagando para sempre quando a limpeza não termina. O motivo costuma ser um destes:

- O **cluster de destino** não existe mais, ou a senha dele venceu.
- Um recurso tem o **próprio** finalizer, e o programa que o removeria já foi desinstalado.
- Um hook de `PreDelete` está falhando.

Resolva a causa primeiro. Só se ela não tiver conserto, tire o bilhete à força:

```bash
kubectl patch app vitrine -n argocd --type merge -p '{"metadata":{"finalizers":null}}'
```

Isso apaga a ficha e **deixa para trás** o que ainda existir. Anote e limpe depois.

> [!nao] Apagar o namespace argocd para recomeçar
>
> As fichas com finalizer pedem limpeza, e quem limparia acabou de ser apagado. Fica tudo preso. Apague as aplicações **antes** do Argo CD.

> [!atencao] O namespace fica
>
> O namespace criado por `CreateNamespace=true` **não** é apagado na cascata, porque outras aplicações podem morar nele. Remova à mão quando tiver certeza.
