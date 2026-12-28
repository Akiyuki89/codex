> [!definicao]
>
> Diagnosticar o Argo CD é descobrir **em qual trecho do caminho** a entrega parou: ler o Git, montar os manifestos, aplicar, ou o programa ficar de pé.

> [!analogia] O encanador e a torneira seca
>
> A torneira não sai água. O encanador não quebra a parede. Ele anda pelo cano: há água na rua? Na caixa? No registro? Na torneira? Em cada ponto ele abre e olha. Onde a água **some**, está o problema.

```animacao
torneira-seca-argocd
```

## As quatro perguntas

**Ande pelo cano**

```fluxo
Ele leu o commit certo?
Ele conseguiu montar os manifestos?
Ele conseguiu aplicar?
O programa ficou de pé?
```

Um comando responde a quase todas:

```bash
argocd app get vitrine
```

| O que você vê | Onde a água sumiu | Olhe |
| --- | --- | --- |
| `Synced to main (abc1234)` com commit velho | leitura | o webhook, ou os 3 minutos |
| `Unknown` | leitura ou montagem | a linha `ComparisonError` |
| `OutOfSync` e o último sync falhou | aplicação | a mensagem do sync |
| `OutOfSync` e o último sync deu certo | alguém mexe junto | `argocd app diff` |
| `Synced` e `Progressing` ou `Degraded` | programa | os pods |

## Fiz o commit e nada mudou

Primeiro, force a leitura:

```bash
argocd app get vitrine --refresh
```

Mudou? Então era só a espera, e um [webhook](/conceitos/como-o-argo-cd-percebe-mudancas) resolve. Não mudou? Confira a branch e a pasta: `targetRevision` e `path`. Se a versão vem de um chart ou de uma base **remota**, o resultado fica guardado por até 24 horas. Peça para refazer tudo:

```bash
argocd app get vitrine --hard-refresh
```

## `Unknown` e `ComparisonError`

| Trecho da mensagem | Causa |
| --- | --- |
| `app path does not exist` | pasta errada ou renomeada |
| `authentication required` | [credencial do repositório](/conceitos/repositorios-privados-no-argo-cd) |
| `connection refused` | endereço que só funciona na sua máquina, como `localhost` |
| `is not permitted in project` | [AppProject](/conceitos/appproject) |

Enquanto está `Unknown`, ele não apaga nem aplica nada. É um lugar seguro para pensar.

## `OutOfSync` que não some

O sync termina bem, e a etiqueta volta a ficar amarela. **Outro programa** está escrevendo no mesmo campo. Veja qual:

```bash
argocd app diff vitrine
```

Os suspeitos de sempre: o HPA mudando `replicas`, um *webhook* do cluster acrescentando campos, um operador. O remédio é dizer ao Argo CD qual campo não é dele: [Diff e ignoreDifferences](/conceitos/diff-e-ignore-differences).

## `Progressing` para sempre

O Argo CD fez a parte dele. Olhe os pods:

```bash
kubectl get pods -n loja
kubectl describe pod -n loja -l app=vitrine
kubectl logs -n loja -l app=vitrine --previous
```

| Estado do pod | Causa provável |
| --- | --- |
| `ImagePullBackOff` | a tag não existe, ou falta senha do registry |
| `InvalidImageName` | texto quebrado no lugar da imagem |
| `CrashLoopBackOff` | o programa liga e cai: leia o log |
| `Pending` | falta máquina, memória ou disco |

Há também o `Ingress` que nunca fica saudável, porque o controlador dele não preenche o endereço. Aí a etiqueta engana, e o site está no ar.

## O sync não termina

Uma onda espera algo que nunca vai ficar pronto. O caso clássico: um disco na onda 0 que só é criado quando o pod da onda 1 aparece. Solte a operação e junte os dois na mesma [onda](/conceitos/sync-waves):

```bash
argocd app terminate-op pedidos
```

## A aplicação não apaga

Você apagou, e ela fica em *Deleting*. Ela espera a limpeza dos recursos. Se o cluster de destino ou o repositório **não existe mais**, a espera não acaba. Confira o que ficou para trás e só então tire o *finalizer*:

```bash
kubectl patch application vitrine -n argocd --type merge \
  -p '{"metadata":{"finalizers":null}}'
```

Isso apaga a ficha e **abandona** os recursos. Remova-os à mão.

## Olhar por dentro

Quando as etiquetas não bastam, leia o log da peça certa:

```bash
kubectl logs -n argocd deploy/argocd-repo-server --since=10m
kubectl logs -n argocd statefulset/argocd-application-controller --since=10m
kubectl logs -n argocd deploy/argocd-server --since=10m
```

O primeiro cuida de Git e montagem. O segundo, de comparar e aplicar. O terceiro, de tela, login e permissões.

> [!sim] Leia a mensagem inteira
>
> Ela costuma citar o recurso e o motivo. O começo é igual em quase todos os erros, e a resposta está no fim da linha.

> [!nao] Reinstalar para ver se resolve
>
> Reinstalar não muda o que está no Git nem a sua permissão. O erro volta igual, e agora sem o histórico.

> [!atencao] O padrão que mais engana
>
> `Synced` e `Healthy`, e o site com defeito. O Argo CD responde só a duas perguntas: está igual ao Git? Os pods estão prontos? Se o Git está errado e a sonda é fraca, as duas respostas são sim. Para saber se o **cliente** está bem, você precisa de métricas da aplicação.
