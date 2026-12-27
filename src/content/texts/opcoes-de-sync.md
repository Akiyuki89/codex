> [!definicao]
>
> As **opções de sync** são ajustes finos escritos como `Nome=valor`. Elas mudam **como** o sync age: se cria o namespace, se pode apagar, de que jeito aplica.

> [!analogia] O controle do chuveiro
>
> O chuveiro já funciona do jeito que veio. Mas há um botão para a pressão, outro para a temperatura e uma **trava para crianças**. Você não mexe em todos. Aprende três ou quatro e sabe que os outros existem.

```animacao
controle-do-chuveiro-argocd
```

## Dois lugares para escrever

**Na aplicação**, vale para tudo:

```yaml
spec:
  syncPolicy:
    syncOptions:
      - CreateNamespace=true
      - PruneLast=true
```

**Num recurso**, vale só para ele. Mais de uma, separe com vírgula:

```yaml dados.yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: dados
  annotations:
    argocd.argoproj.io/sync-options: Prune=false,Delete=false
spec:
  accessModes: [ReadWriteOnce]
  resources:
    requests: { storage: 64Mi }
```

Se os dois disserem coisas diferentes, o **recurso** ganha.

## As que você vai usar

| Opção | Para quê |
| --- | --- |
| `CreateNamespace=true` | Criar o namespace do destino, se faltar |
| `Prune=false` | Nunca apagar este, mesmo saindo do Git |
| `Delete=false` | Manter este, mesmo apagando a aplicação |
| `Prune=confirm`, `Delete=confirm` | Esperar alguém confirmar |
| `PruneLast=true` | Apagar as sobras só no fim, com o resto saudável |
| `ServerSideApply=true` | Aplicar pelo servidor. Obrigatório para arquivos enormes |
| `ApplyOutOfSyncOnly=true` | Aplicar só o que mudou. Bom com centenas de recursos |
| `FailOnSharedResource=true` | Parar se outra aplicação já for dona |
| `RespectIgnoreDifferences=true` | Não sobrescrever os [campos ignorados](/conceitos/diff-e-ignore-differences) |

## Pedir confirmação

A tabela de preços não pode sumir por engano:

```yaml precos.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: precos
  annotations:
    argocd.argoproj.io/sync-options: Prune=confirm
data:
  frete: "12.90"
```

Tire esse arquivo do Git e sincronize com `--prune`. A operação **fica esperando**:

```text
Phase:              Running
Message:            waiting for pruning confirmation of /ConfigMap/precos
```

Alguém confere e libera, pela tela ou pela CLI:

```bash
argocd app confirm-deletion caixa
```

```text
Application 'caixa' updated successfully

       ConfigMap   caixa      precos        OutOfSync  Missing            pruned
```

Já um recurso com `Prune=false` responde assim, e a aplicação continua `OutOfSync` até você decidir o que fazer com ele:

```text
       ConfigMap   caixa      historico     Synced                        ignored (no prune)
```

## As perigosas

| Opção | O que faz de verdade |
| --- | --- |
| `Replace=true` | Troca o recurso inteiro em vez de ajustar. Pode recriá-lo |
| `Force=true,Replace=true` | **Apaga** e cria de novo |
| `Validate=false` | Pula a conferência do formato. O erro aparece depois |

`Force=true,Replace=true` tem um uso honesto: um **Job** que precisa rodar a cada sync, já que um Job não pode ser alterado. Mesmo aí, um [hook](/conceitos/hooks-do-argo-cd) costuma ser melhor.

## Dois donos

Uma segunda aplicação apontando para a mesma pasta e o mesmo namespace, com `FailOnSharedResource=true`, para antes do estrago:

```text
Phase:              Failed
Message:            Shared resource found: Deployment/vitrine is part of applications argocd/copia and vitrine
```

Sem a opção, a segunda **toma** os recursos, a primeira fica `OutOfSync` e, com `selfHeal`, toma de volta.

> [!nao] Ligar todas por garantia
>
> `Validate=false` e `Replace=true` escondem problemas. Comece só com `CreateNamespace=true` e acrescente quando houver um motivo que você saiba explicar.

> [!atencao] A proteção precisa chegar antes
>
> Na hora de podar, o Argo CD lê a anotação do recurso que está **no cluster**, porque o arquivo já não existe. Pôr `Prune=false` e apagar o arquivo no **mesmo** commit não protege nada: a anotação nunca chegou lá. Faça em dois commits, com um sync no meio.
