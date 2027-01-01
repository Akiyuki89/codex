> [!definicao]
>
> Um **Job** é uma tarefa com fim: uma cópia de segurança, um relatório. Com o sidecar do jeito antigo, o programa termina e o **proxy fica**, à espera de tráfego. O pod nunca acaba, e o Job nunca fica completo.

> [!analogia] A luz da sala de reunião
>
> A reunião acabou, todos foram embora, e a **luz ficou acesa**. O segurança olha de longe, vê luz e anota "sala ocupada". No dia seguinte a sala continua "ocupada". Nos prédios novos, um **sensor** apaga a luz quando a última pessoa sai.

```animacao
luz-da-sala-de-reuniao-istio
```

## O defeito antigo

Este Job pede o sidecar do jeito antigo, com uma anotação:

```yaml antigo.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: relatorio-antigo
spec:
  template:
    metadata:
      annotations:
        sidecar.istio.io/nativeSidecar: "false"     # como era até o Kubernetes 1.32
    spec:
      restartPolicy: Never
      containers:
        - name: relatorio
          image: curlimages/curl:8.16.0
          command: ["sh", "-c", "sleep 2; curl -s frete; echo relatório pronto"]
```

E este, igual, sem a anotação:

```bash
kubectl apply -f antigo.yaml -f novo.yaml
kubectl get jobs
kubectl get pods -l job-name
```

```text vinte e cinco segundos depois
NAME               STATUS     COMPLETIONS   DURATION   AGE
relatorio-antigo   Running    0/1           25s        25s
relatorio-novo     Complete   1/1           9s         25s

NAME                     READY   STATUS      RESTARTS   AGE
relatorio-antigo-nzqgg   1/2     NotReady    0          25s
relatorio-novo-xz2gz     0/2     Completed   0          25s
```

O `antigo` está `1/2`: o programa acabou, com sucesso, e o proxy segue de pé. O Job diz `0/1` e vai dizer isso para sempre.

```bash
kubectl logs job/relatorio-antigo -c relatorio
```

```text o trabalho foi feito
frete v1
relatório pronto
```

## Por que o novo funciona

O `novo` usa o **sidecar nativo**, padrão do Istio em Kubernetes 1.33 ou mais novo. O proxy entra na lista de *init containers* com `restartPolicy: Always`. O Kubernetes entende: "este é ajudante, sobe antes e **sai depois** do último programa".

```ramos
Que jeito o meu cluster usa?
istio-proxy em initContainers -> nativo: Jobs terminam sozinhos
istio-proxy em containers -> antigo: precisa de um aviso no fim
Modo ambient -> não há sidecar, e o assunto não existe
```

## Para clusters antigos

O programa avisa o proxy antes de sair, pela porta 15020:

```bash
curl -s -X POST localhost:15020/quitquitquit
```

No Job, ele vai no fim do comando:

```yaml avisa.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: relatorio-avisa
spec:
  template:
    metadata:
      annotations: { sidecar.istio.io/nativeSidecar: "false" }
    spec:
      restartPolicy: Never
      containers:
        - name: relatorio
          image: curlimages/curl:8.16.0
          command:
            - sh
            - -c
            - |
              trap 'curl -s -X POST localhost:15020/quitquitquit' EXIT
              sleep 2; curl -s frete; echo relatório pronto
```

```bash
kubectl get job relatorio-avisa
```

```text saída
NAME              STATUS     COMPLETIONS   DURATION   AGE
relatorio-avisa   Complete   1/1           5s         5s
```

O `trap ... EXIT` faz o aviso acontecer mesmo quando o relatório **falha**. Sem ele, o Job com erro ficaria aberto do mesmo jeito.

## E se eu tirar o proxy do Job?

`sidecar.istio.io/inject: "false"` resolve o fim e cria outro problema: a tarefa fica **sem identidade**. Com mTLS estrito, ela não fala com mais ninguém do mesh. Só vale para tarefas que não chamam serviços daqui.

## O começo também

No jeito antigo há o problema do outro lado: a tarefa começa **antes** de o proxy estar pronto, e a primeira chamada falha. Daí o `sleep 2` nos exemplos. Com o nativo, o proxy já está pronto quando o programa começa.

**O que fazer com os seus Jobs**

```fluxo
Veja se o cluster é 1.33 ou mais novo
Veja se o istio-proxy está em initContainers
Está: apague os quitquitquit antigos, com calma
Não está: use o trap, ou atualize
```

> [!nao] Matar os pods presos com um script de hora em hora
>
> Funciona, e esconde o defeito. Um dia o script mata um relatório que **ainda** estava rodando, no meio do fechamento do mês. Encerre pelo caminho certo.

> [!atencao] A luz que apaga sozinha
>
> Kubernetes 1.33 em diante, com sidecar nativo: nada a fazer. Antes disso, `quitquitquit` na 15020, dentro de um `trap`. Tirar o proxy tira a identidade junto.
