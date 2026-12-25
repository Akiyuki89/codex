```bash
kubectl rollout history deployment/api
kubectl rollout undo deployment/api                  # a anterior
kubectl rollout undo deployment/api --to-revision=3
kubectl rollout status deployment/api
```

> [!analogia]
>
> É vestir de novo a camisa de ontem. Se ontem você também cortou o cabelo, a camisa não resolve.

## O que volta e o que não volta

| Volta | Não volta |
| --- | --- |
| A imagem | O banco de dados |
| Variáveis escritas no manifest | O conteúdo do ConfigMap e do Secret |
| Probes e recursos | Mensagens já enviadas |

## Deixe o histórico legível

O `history` só ajuda se disser alguma coisa:

```bash
kubectl annotate deployment/api kubernetes.io/change-cause="1.4.1: corrige o frete"
```

O campo `revisionHistoryLimit` diz quantas versões guardar. O padrão é 10.

> [!atencao] Travar não é voltar
>
> Quando o prazo de progresso estoura, o Deployment marca `ProgressDeadlineExceeded` e **para**. Os pods antigos continuam atendendo, mas nada volta sem uma ordem. No CI:

```bash
kubectl rollout status deployment/api --timeout=5m \
  || kubectl rollout undo deployment/api
```

> [!nao] `undo` com GitOps
>
> O Argo CD percebe a diferença e aplica de novo a versão quebrada. Reverta o **commit**.
