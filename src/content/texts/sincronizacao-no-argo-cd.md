> [!definicao]
>
> **Sincronizar** (*sync*) é tornar o cluster **igual** ao Git. Pode ser **manual**, quando você dá a ordem, ou **automático**, quando cada commit novo já é a ordem.

> [!analogia] O elevador e a escada rolante
>
> No **elevador**, você aperta o botão e decide quando subir. A **escada rolante** leva quem pisar nela, sem perguntar. As duas chegam ao mesmo andar. A escolha depende de quanto você confia em quem pisa: numa loja em teste, escada rolante; num cofre, elevador com alguém olhando.

```animacao
elevador-e-escada-argocd
```

## Manual: você aperta o botão

É o padrão, quando `syncPolicy` não diz `automated`. A sequência saudável é olhar, ensaiar e aplicar:

```bash
argocd app diff vitrine
argocd app sync vitrine --dry-run
argocd app sync vitrine
```

O ensaio mostra o que **aconteceria**:

```text
GROUP  KIND        NAMESPACE  NAME     STATUS     HEALTH   HOOK  MESSAGE
       Service     loja       vitrine  Synced     Healthy        service/vitrine unchanged (dry run)
apps   Deployment  loja       vitrine  OutOfSync  Healthy        deployment.apps/vitrine configured (dry run)
```

## Automático: o commit é o botão

```yaml vitrine.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: vitrine
  namespace: argocd
spec:
  project: default
  source:
    repoURL: http://gitea.git.svc/loja/entregas.git
    targetRevision: main
    path: vitrine
  destination:
    server: https://kubernetes.default.svc
    namespace: loja
  syncPolicy:
    automated:
      prune: false          # saiu do Git? deixe no cluster, por enquanto
      selfHeal: true        # mexeram à mão? desfaça
    syncOptions:
      - CreateNamespace=true
```

São **três chaves** independentes:

| Chave | Ligada, ela |
| --- | --- |
| `automated` | Aplica cada commit novo |
| [`selfHeal`](/conceitos/self-heal) | Desfaz mudanças feitas direto no cluster |
| [`prune`](/conceitos/prune-no-argo-cd) | Apaga do cluster o que saiu do Git |

As duas últimas nascem desligadas. Uma ordem prudente: comece com `selfHeal: true` e `prune: false`, observe por algumas semanas e só então ligue o `prune`.

## Qual usar em cada lugar

| Ambiente | Sugestão |
| --- | --- |
| Desenvolvimento e teste | Tudo automático |
| Produção, com revisão obrigatória no Git | Automático com `selfHeal`. A aprovação do *pull request* já é a decisão |
| Produção com horário marcado | Automático com [janelas de sync](/conceitos/janelas-de-sync), ou manual |

## Quando o sync falha

No automático, ele tenta de novo até 5 vezes, esperando cada vez mais. Dá para ajustar:

```yaml
syncPolicy:
  retry:
    limit: 5
    refresh: true           # chegou commit novo no meio? use o novo
    backoff:
      duration: 5s          # primeira espera
      factor: 2             # dobra a cada tentativa
      maxDuration: 3m       # nunca espera mais que isso
```

O `refresh: true` é valioso: sem ele, as tentativas insistem no commit **quebrado**, mesmo que a correção já esteja no Git.

## O histórico

```bash
argocd app history vitrine
```

```text
SOURCE  http://gitea.git.svc/loja/entregas.git
ID      DATE                           REVISION
0       2026-12-27 08:35:39 +0000 UTC  main (a78ba13)
1       2026-12-27 08:35:56 +0000 UTC  main (a78ba13)
```

Ele guarda as 10 últimas, e serve para o [rollback](/conceitos/rollback-no-argo-cd).

## O erro comum

Achar que sync terminado é site no ar. O sync terminou quando os manifestos foram **aceitos**. Para esperar funcionar, use `argocd app wait vitrine --health`.

> [!atencao] Uma tentativa por commit
>
> O automático age **uma vez** para cada commit. Se a última operação já foi naquele commit, ele não repete, e registra `Skipping auto-sync: most recent sync already to [...]`. Isso vale até para um ensaio: rodar `--dry-run` e, em seguida, ligar o automático deixa a aplicação parada em `OutOfSync`. Um sync manual resolve.
