> [!definicao]
>
> **Sync waves** (ondas) são números que você põe nos recursos para dizer a **ordem**. O Argo CD aplica a onda menor, espera ela ficar **saudável** e só então vai para a próxima.

> [!analogia] Assentar azulejo
>
> Primeiro a **massa**. Espere secar. Depois o **azulejo**. Espere firmar. Por último o **rejunte**. Quem passa rejunte em azulejo mole refaz tudo. O que importa não é só a ordem: é **esperar secar** entre um passo e outro.

```animacao
assentar-azulejo-argocd
```

## O número

```yaml
metadata:
  annotations:
    argocd.argoproj.io/sync-wave: "1"
```

As aspas são obrigatórias: anotação é sempre texto. Pode ser negativo, para vir antes de todos.

## Um pedido com três passos

O sistema de pedidos precisa do banco no ar, depois de uma estrutura criada, e só então da API.

```arvore
pedidos/
  banco.yaml        # onda 0
  preparar.yaml     # onda 1
  deployment.yaml   # onda 2
```

A massa:

```yaml pedidos/banco.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: banco
  annotations:
    argocd.argoproj.io/sync-wave: "0"
spec:
  selector:
    matchLabels: { app: banco }
  template:
    metadata:
      labels: { app: banco }
    spec:
      containers:
        - name: banco
          image: redis:8-alpine
          readinessProbe:
            tcpSocket: { port: 6379 }
            initialDelaySeconds: 5
```

O Service do banco, no mesmo arquivo, também é onda 0. O azulejo:

```yaml pedidos/preparar.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: preparar-banco
  annotations:
    argocd.argoproj.io/hook: Sync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
    argocd.argoproj.io/sync-wave: "1"
spec:
  backoffLimit: 1
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: preparar
          image: redis:8-alpine
          command: ["redis-cli", "-h", "banco", "SET", "estrutura", "v1"]
```

O rejunte é o Deployment da API, com `sync-wave: "2"`.

## A prova está no horário

```bash
argocd app sync pedidos
kubectl get pods,jobs -n pedidos --sort-by=.metadata.creationTimestamp \
  -o custom-columns=TIPO:.kind,NOME:.metadata.name,CRIADO:.metadata.creationTimestamp
```

```text
TIPO   NOME                      CRIADO
Pod    banco-dc8869cd7-lbcq9     2026-12-27T08:37:29Z
Pod    preparar-banco-mkgjm      2026-12-27T08:37:49Z
Job    preparar-banco            2026-12-27T08:37:49Z
Pod    pedidos-b98658f5b-wk4pk   2026-12-27T08:37:57Z
```

O Job esperou 20 segundos pelo banco. A API esperou o Job.

## Ondas ou hooks?

As duas coisas se somam. O **momento** manda primeiro, e a **onda** ordena dentro dele:

```ramos
Um sync
PreSync -> ondas em ordem
Sync -> ondas em ordem
PostSync -> ondas em ordem
```

Precisa de “antes de tudo” ou “depois de tudo”? Hook. Precisa de ordem no meio? Onda.

## Menos é mais

Kubernetes já sabe esperar: uma API bem feita **tenta de novo** até o banco responder. E, na mesma onda, o Argo CD já aplica na ordem certa: namespaces, configurações, serviços, aplicações. Use ondas quando a ordem for obrigatória, como um tipo novo ([CRD](/conceitos/crds)) antes de quem o usa.

## O erro comum

Pôr o disco numa onda e o Pod que o usa na seguinte. Em muitos clusters, o disco só é entregue quando um Pod o **pede**. O disco espera o Pod, o Pod espera a onda, a onda espera o disco. O sync fica em `Running` para sempre. Ponha os dois na **mesma onda**.

> [!nao] Uma onda para cada recurso
>
> Quinze ondas são quinze esperas em fila, mesmo quando só um texto mudou. Duas ou três bastam.

> [!atencao] Entre as ondas há 2 segundos de folga
>
> É o tempo para o Kubernetes notar a mudança antes de a saúde ser medida. Sem a folga, a onda veria a saúde **antiga** e passaria direto. O valor muda com a variável `ARGOCD_SYNC_WAVE_DELAY`.
