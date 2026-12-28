> [!definicao]
>
> **Desempenho** é ele acompanhar as mudanças sem atraso. **Alta disponibilidade** (HA, de *high availability*) é ele continuar funcionando quando **uma máquina cai**.

> [!analogia] A cozinha do restaurante que cresceu
>
> Com cinco mesas, um cozinheiro faz tudo. Com cinquenta, a fila cresce. Contratar mais gente sem olhar é jogar dinheiro fora: às vezes o que falta é **outro fogão**, às vezes é **parar de refazer o menu inteiro** quando muda uma sobremesa. Primeiro descubra onde está a fila.

```animacao
cozinha-que-cresceu-argocd
```

## Antes: precisa mesmo?

Se o Argo CD para, **nenhuma aplicação cai**. O que para é a entrega. Para muitos times, voltar em cinco minutos basta, e o próprio Kubernetes já recria o pod.

A instalação HA vale quando vários times publicam o dia todo, ou quando o self-heal faz parte da sua segurança.

## Onde está a fila

| Sintoma | Peça | Botão |
| --- | --- | --- |
| Cada commit deixa tudo em *Refreshing* | *repo server* | `manifest-generate-paths` |
| *repo server* morre por memória | *repo server* | `--parallelismlimit`, mais cópias |
| Montagem passa de 90 segundos e falha | *repo server* | `ARGOCD_EXEC_TIMEOUT` |
| Muitas aplicações, estado sempre atrasado | controlador | mais `status-processors` |
| Muitos syncs na fila | controlador | mais `operation-processors` |
| Muitos clusters, controlador sem memória | controlador | dividir os clusters em *shards* |
| Tela lenta ou fora do ar em atualização | servidor | três cópias |

## O repositório gigante

Sem ajuda, um commit em `loja/` faz o Argo CD recalcular **todas** as aplicações daquele repositório. Diga a cada uma quais pastas importam:

```yaml
metadata:
  annotations:
    argocd.argoproj.io/manifest-generate-paths: .;../base
```

- `.` é a própria pasta da aplicação.
- `;` separa caminhos.
- `../base` é a pasta que ela usa emprestada. **Não a esqueça**, ou uma mudança na base passa despercebida.
- Um caminho começado por `/` conta a partir da raiz do repositório.

Outra ajuda pequena é escrever a branch por extenso. Em repositórios com milhares de tags, ele acha mais depressa:

```yaml
source:
  targetRevision: refs/heads/main
```

## Mais mãos no controlador

O padrão são 20 trabalhadores comparando e 10 aplicando. A documentação cita 50 e 25 para mil aplicações. A mudança fica num ConfigMap:

```yaml argocd-cmd-params-cm.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-cmd-params-cm
  namespace: argocd
  labels:
    app.kubernetes.io/name: argocd-cmd-params-cm
    app.kubernetes.io/part-of: argocd
data:
  controller.status.processors: "50"
  controller.operation.processors: "25"
  reposerver.parallelism.limit: "10"
```

Esse arquivo só é lido na partida, então reinicie as peças:

```bash
kubectl rollout restart statefulset argocd-application-controller -n argocd
kubectl rollout restart deployment argocd-repo-server -n argocd
```

## Dividir os clusters

Um controlador cuida de **clusters inteiros**, e não de pedaços. Duas cópias dividem os clusters entre si:

```yaml controlador-dividido.yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: argocd-application-controller
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: argocd-application-controller
          env:
            - name: ARGOCD_CONTROLLER_REPLICAS
              value: "2"
```

O número aparece **duas vezes**, e precisa ser igual. É um remendo para aplicar com Kustomize sobre a instalação. Com um cluster só, a segunda cópia não tem o que fazer.

## A instalação HA

```bash
kubectl apply -n argocd --server-side --force-conflicts \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/v3.6.7/manifests/ha/install.yaml
```

Ela traz mais cópias do servidor e do *repo server*, e um Redis com três membros. As cópias são obrigadas a ficar em máquinas diferentes, por isso ela exige **pelo menos três nós**. Num cluster de um nó, como o do laboratório, parte dos pods fica `Pending`.

> [!sim] Um botão de cada vez, olhando o gráfico
>
> Anote o tempo de reconciliação, mude uma coisa, espere um dia. As medidas estão em [Métricas](/conceitos/metricas-do-argo-cd).

> [!nao] Baixar o intervalo de 3 minutos para 10 segundos
>
> Você multiplica o trabalho para ganhar pressa. Configure o [webhook](/conceitos/como-o-argo-cd-percebe-mudancas): ele avisa na hora e não custa nada.

> [!atencao] O Redis pode sumir
>
> Ele é um rascunho. Apagado, o Argo CD refaz as contas e segue. Não perca tempo com backup dele. O que precisa de cópia está em [Backup e atualização](/conceitos/backup-e-atualizacao-do-argo-cd).
