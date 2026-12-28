> [!definicao]
>
> **Prune** (podar) é **apagar do cluster** o que foi **removido do Git**. Sem ele, o Argo CD cria e altera, mas nunca apaga.

> [!analogia] O jardineiro com a tesoura
>
> Você risca a roseira da planta do jardim. Um jardineiro cuidadoso **pergunta**: “essa aqui não está mais no desenho. Corto?”. Dar a ele a tesoura e dizer “pode cortar sem perguntar” economiza conversa. Só faça isso depois de conferir que o desenho está certo.

```animacao
tesoura-do-jardineiro-argocd
```

## O padrão: ele pergunta

Um ConfigMap chamado `avisos` estava no Git e foi removido com um commit. O automático está ligado, o `prune` não:

```text
Sync Status:        OutOfSync from main (cb5a0e6)
Health Status:      Healthy

GROUP  KIND        NAMESPACE  NAME     STATUS     HEALTH   HOOK  MESSAGE
       ConfigMap   loja       avisos   OutOfSync                 configmap/avisos created
       Service     loja       vitrine  Synced     Healthy        service/vitrine unchanged
apps   Deployment  loja       vitrine  Synced     Healthy        deployment.apps/vitrine unchanged
```

A aplicação fica `OutOfSync` para sempre, até alguém decidir.

## Ensaiar e podar

```bash
argocd app sync vitrine --prune --dry-run
```

```text
       ConfigMap   loja       avisos   OutOfSync                 pruned (dry run)
```

Leu a lista inteira e concorda? Tire o ensaio:

```bash
argocd app sync vitrine --prune
```

```text
       ConfigMap   loja       avisos   Succeeded  Pruned         pruned
```

## Dar a tesoura

```yaml
syncPolicy:
  automated:
    prune: true
    selfHeal: true
```

Agora cada arquivo removido do Git leva o recurso junto. Antes de ligar, marque esta lista:

- [ ] Nenhum recurso importante foi criado à mão com o rótulo da aplicação.
- [ ] Os discos têm proteção (veja abaixo).
- [ ] Há revisão obrigatória nos *pull requests*.
- [ ] O time sabe que apagar arquivo é apagar recurso.

## As duas travas que já existem

**A pasta sumiu.** Alguém a renomeou, e o `path` aponta para o nada. Ele não poda; ele para:

```text
Sync Status:        Unknown
ComparisonError     ... vitrine: app path does not exist
```

**A pasta ficou vazia.** O caminho existe, sem nenhum manifesto. Ele também se recusa:

```text
SyncError  Skipping sync attempt to [f4ac6c6...]: auto-sync will wipe out all resources
```

Se esvaziar for mesmo a intenção, existe `allowEmpty: true`. Quase nunca é.

## O que as travas não pegam

Elas só protegem contra **tudo** sumir. Se você move **metade** dos arquivos para outra pasta, essa metade é apagada. E um filtro novo no Kustomize, ou um `if` errado no Helm, faz recursos desaparecerem do resultado sem que nenhum arquivo suma.

Por isso, revise o **resultado**, e não só os arquivos:

```bash
argocd app manifests vitrine
argocd app diff vitrine
```

## Proteger um recurso

```yaml
metadata:
  annotations:
    argocd.argoproj.io/sync-options: Prune=false
```

Bom para discos com dados. Também existe `Prune=confirm`, que espera um “sim” de alguém. Os dois estão em [Opções de sync](/conceitos/opcoes-de-sync).

> [!sim] Ligar aos poucos
>
> Primeiro no ambiente de teste. Depois numa aplicação de produção sem dados. Os discos por último, e com proteção.

> [!nao] Nunca ligar
>
> O lixo se acumula: Services sem dono, tarefas agendadas que ninguém lembra e que continuam rodando toda noite.

> [!atencao] Mudar o nome é apagar e criar
>
> Para o Kubernetes, trocar o nome de um recurso é fazer outro. Com `prune`, o velho some e o novo nasce, na mesma operação. Num Deployment, pode haver queda. A opção `PruneLast=true` ajuda: ele só poda **depois** que o resto ficou saudável.
