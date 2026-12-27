> [!definicao]
>
> O Argo CD descobre um commit novo de dois jeitos: **perguntando** ao Git de tempos em tempos (*polling*) ou sendo **avisado** por ele (*webhook*). Olhar de novo chama-se **refresh**.

> [!analogia] O carteiro e a campainha
>
> Você pode ir até a caixa de correio **a cada três minutos** ver se chegou carta. Funciona, e cansa. Ou o carteiro pode **tocar a campainha**. O webhook é a campainha. E você continua conferindo a caixa de vez em quando, porque campainha também quebra.

```animacao
carteiro-e-campainha-argocd
```

## Sem campainha

O padrão é **120 segundos**, mais um atraso sorteado de até **60**. Por isso se fala em “três minutos”. O sorteio existe para mil aplicações não perguntarem ao mesmo tempo.

Está com pressa? Peça agora:

```bash
argocd app get vitrine --refresh
```

| Pedido | O que refaz |
| --- | --- |
| `--refresh` | Pergunta ao Git se há commit novo e compara |
| `--hard-refresh` | Isso, e também gera os manifestos de novo, sem usar o rascunho |

Use o segundo quando o Git **não** mudou, mas algo de fora mudou, como um chart republicado com o mesmo número.

## Com campainha

O endereço que recebe o aviso é `/api/webhook`. No GitHub: **Settings → Webhooks → Add webhook**.

| Campo | Valor |
| --- | --- |
| Payload URL | `https://argocd.sua-empresa.com/api/webhook` |
| Content type | `application/json`. O outro formato **não funciona** |
| Secret | Uma senha longa, que você inventa |
| Eventos | Só *push* |

Conte a mesma senha ao Argo CD:

```bash
kubectl patch secret argocd-secret -n argocd \
  -p '{"stringData":{"webhook.github.secret":"a-senha-que-voce-inventou"}}'
```

No laboratório, com o Gitea, o aviso fez a mudança chegar ao cluster **1 segundo** depois do `git push`. No registro do servidor:

```bash
kubectl logs -n argocd deploy/argocd-server | grep -i webhook
```

```text
{"level":"info","msg":"Webhook handler started","time":"2026-12-27T08:47:45Z"}
{"app-namespace":"argocd","application":"vitrine","level":"info","msg":"refreshing app from webhook","project":"default","time":"2026-12-27T08:47:45Z"}
```

O aviso não traz a mudança. Ele só diz “dê uma olhada”. Por isso um aviso falso não publica nada: no máximo, faz olhar à toa.

## O que ele olha: targetRevision

| Você escreve | Ele segue | Bom para |
| --- | --- | --- |
| `main` | A ponta do ramo | A maioria dos casos |
| `v1.0.0` | Essa tag | Produção com versão marcada |
| `98a789c...` | Exatamente esse commit | Congelar |
| `1.*` | A **maior tag** que começa com 1 | Aceitar melhorias sozinho |

Com `targetRevision: "1.*"` e a tag `v1.0.0`:

```text
  Target:           1.*
Sync Status:        Synced to 1.* (98a789c)
```

Crie a tag `v1.1.0`, envie e peça um refresh:

```text
  Target:           1.*
Sync Status:        OutOfSync from 1.* (dc41797)
```

Ele achou a tag maior sem ninguém tocar na `Application`. Faixas assim só olham **tags**, nunca ramos.

## Mudar o intervalo

```yaml argocd-cm.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-cm
  namespace: argocd
  labels:
    app.kubernetes.io/part-of: argocd
data:
  timeout.reconciliation: 300s
```

Reinicie o controller para valer: `kubectl rollout restart statefulset argocd-application-controller -n argocd`. Com webhook, **aumentar** o intervalo alivia o Git. Diminuir para 10 segundos é ir à caixa de correio sem parar.

> [!nao] Uma tag e um ramo com o mesmo nome
>
> Com um ramo `v1` e uma tag `v1`, ele pode escolher um ou outro, e ficar trocando. Se precisar conviver, escreva por inteiro: `refs/tags/v1` ou `refs/heads/v1`.

> [!atencao] O endereço precisa bater
>
> O aviso traz o endereço do repositório, e o Argo CD procura aplicações com **esse mesmo** `repoURL`. Se o webhook chega, aparece no registro e nada se mexe, compare os dois endereços letra por letra.
