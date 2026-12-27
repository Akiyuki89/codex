> [!definicao]
>
> Um **hook** (gancho) é um recurso, quase sempre um **Job**, que roda num **momento marcado** do sync: antes, durante, depois ou quando dá errado.

> [!analogia] O espetáculo de teatro
>
> Antes de abrir a cortina, a equipe **testa a luz** (`PreSync`). Se a luz não acende, a peça não começa, e ninguém vê um palco escuro. Depois dos aplausos, alguém **confere o caixa** (`PostSync`). E se algo desabar no meio, há quem **avise o público** (`SyncFail`).

```animacao
espetaculo-de-teatro-argocd
```

## Os momentos

| Hook | Quando roda | Uso típico |
| --- | --- | --- |
| `PreSync` | Antes de tudo | Migração do banco |
| `Sync` | Junto com os manifestos | Preparo no meio do caminho |
| `PostSync` | Depois de tudo **saudável** | Teste rápido, aviso |
| `SyncFail` | Quando o sync falha | Limpeza, alerta |
| `PreDelete` | Antes de apagar a aplicação | Última cópia de segurança |
| `PostDelete` | Depois de apagar | Remover algo de fora |

## A migração, antes

```yaml caixa/migrar.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: migrar
  annotations:
    argocd.argoproj.io/hook: PreSync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
spec:
  backoffLimit: 0
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrar
          image: busybox:1.37
          command: ["sh", "-c", "echo aplicando migrações; sleep 3; echo pronto"]
```

## O teste, depois

```yaml caixa/conferir.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: conferir
  annotations:
    argocd.argoproj.io/hook: PostSync
    argocd.argoproj.io/hook-delete-policy: HookSucceeded
spec:
  backoffLimit: 2
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: conferir
          image: busybox:1.37
          command: ["wget", "-qO-", "http://caixa/readyz"]
```

O `busybox` faz o papel da sua ferramenta. No projeto real, a imagem é a da aplicação, e o comando é o da migração.

## Quando dá certo

```text
Phase:              Succeeded
Duration:           28s

GROUP  KIND        NAMESPACE  NAME      STATUS     HEALTH   HOOK      MESSAGE
batch  Job         caixa      migrar    Succeeded  Synced   PreSync   Reached expected number of succeeded pods
       Service     caixa      caixa     Synced     Healthy            service/caixa created
apps   Deployment  caixa      caixa     Synced     Healthy            deployment.apps/caixa created
batch  Job         caixa      conferir  Succeeded  Synced   PostSync  Reached expected number of succeeded pods
```

## Quando a migração falha

Um commit traz a versão nova **e** uma migração quebrada. Há também um Job com `hook: SyncFail`, chamado `avisar-falha`:

```text
Phase:              Failed
Message:            one or more synchronization tasks completed unsuccessfully

GROUP  KIND        NAMESPACE  NAME          STATUS     HEALTH   HOOK      MESSAGE
batch  Job         caixa      migrar        Failed     Synced   PreSync   Job has reached the specified backoff limit
batch  Job         caixa      avisar-falha  Succeeded  Synced   SyncFail  Reached expected number of succeeded pods
       Service     caixa      caixa         Synced     Healthy
apps   Deployment  caixa      caixa         OutOfSync  Healthy
```

O Deployment ficou `OutOfSync` e `Healthy`: a versão **antiga** segue atendendo. A cortina não abriu.

## Quem recolhe o cenário

| `hook-delete-policy` | O Job some |
| --- | --- |
| `BeforeHookCreation` | Só quando o próximo for criado. É o padrão, e deixa você ler os registros |
| `HookSucceeded` | Se deu certo |
| `HookFailed` | Se deu errado |

Não use `ttlSecondsAfterFinished` em hook. Se o Kubernetes apagar o Job antes de o Argo CD ler o resultado, o sync pode ficar esperando algo que não existe mais.

## Veio do Helm?

Hooks do Helm são traduzidos: `pre-install` e `pre-upgrade` viram `PreSync`; `post-install` e `post-upgrade` viram `PostSync`. O Argo CD não distingue instalação de atualização: para ele, tudo é sync.

> [!nao] Uma tarefa que só pode rodar uma vez
>
> Hooks rodam em **todo** sync, mesmo que o commit só tenha mudado um texto. “Inserir 100 clientes” viraria 200. Use uma ferramenta de migração, que anota o que já foi feito.

> [!atencao] O PreSync vem antes até do Secret
>
> Se a migração lê a senha de um Secret da **mesma** aplicação, no primeiro sync ele ainda não existe. Ou o Secret vem de fora, ou ele também vira `PreSync`, com uma [onda](/conceitos/sync-waves) menor que a da migração.
