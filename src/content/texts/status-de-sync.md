> [!definicao]
>
> O **status de sync** responde a uma pergunta: **o que está rodando é igual ao que está no Git?** Sim é `Synced`. Não é `OutOfSync`. “Não consegui comparar” é `Unknown`.

> [!analogia] O jogo dos sete erros
>
> Duas figuras lado a lado: o Git e o cluster. O Argo CD passa o dia nesse jogo. Achou diferença? Ele **circula de vermelho** e diz `OutOfSync`. Repare: o jogo não diz se a figura é **bonita**. Só se as duas são **iguais**.

```animacao
sete-erros-argocd
```

## As três respostas

| Status | Significa | O que fazer |
| --- | --- | --- |
| `Synced` | Iguais | Nada. Olhe a saúde |
| `OutOfSync` | Há diferença | Veja qual com `argocd app diff` |
| `Unknown` | Não deu para comparar | Leia a mensagem de erro |

## De que lado veio a diferença?

Um `OutOfSync` tem duas origens possíveis, e a decisão muda com ela.

**Mudou no Git.** Alguém fez um commit. É o caminho certo: falta aplicar.

**Mudou no cluster.** Alguém mexeu à mão. Isso se chama **deriva** (*drift*). Provoque uma:

```bash
kubectl scale deploy/vitrine -n loja --replicas=5
argocd app diff vitrine
```

```text
===== apps/Deployment loja/vitrine ======
126c126
<   replicas: 5
---
>   replicas: 2
```

O `<` é o que **está** no cluster. O `>` é o que o Git **pede**. Alguém pediu 5, e o combinado eram 2.

## Quando ele não consegue comparar

Renomeie a pasta no Git sem avisar a `Application`:

```text
Sync Status:        Unknown
Health Status:      Healthy

CONDITION        MESSAGE
ComparisonError  Failed to load target state: failed to generate manifest for source 1 of 1:
                 rpc error: code = Unknown desc = vitrine: app path does not exist
```

Leia de trás para a frente: o fim da frase é o motivo, `app path does not exist`. Repare na segunda linha: a aplicação **continua no ar**. Na dúvida, ele não toca em nada.

Outras causas comuns: senha do repositório vencida, YAML com erro de espaço, valor faltando no Helm.

## Quem entra na comparação

- **Entra** o que está no Git e o que o Argo CD já criou para essa aplicação.
- **Não entra** o que o Kubernetes cria por conta própria, como os Pods de um Deployment.
- **Não conta** o campo `status` nem os valores que o Kubernetes preenche sozinho.

## O erro comum

Comemorar o `Synced`. Troque a imagem por uma que não existe, a `7.9.9`, e veja:

```text
Sync Status:        Synced to main (d73650c)
Health Status:      Progressing
```

O cluster está **idêntico** ao Git. E o Git pede uma imagem impossível. Foi feito exatamente o que você mandou, e o que você mandou estava errado. É por isso que existe a segunda etiqueta, a [saúde](/conceitos/health-no-argo-cd).

> [!atencao] O diff serve de porteiro
>
> `argocd app diff` termina com código **1** quando há diferença e **0** quando não há. Num pipeline, isso já basta para avisar “este *pull request* mudaria estas coisas”.
