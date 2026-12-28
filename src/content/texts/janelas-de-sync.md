> [!definicao]
>
> Uma **janela de sync** (*sync window*) é um horário em que sincronizar é **permitido** ou **proibido**. Ela fica no [projeto](/conceitos/appproject) e vale para as aplicações dele.

> [!analogia] O silêncio do condomínio
>
> Furadeira, só das 8h às 18h. No Natal, nem isso. Você pode ter a furadeira, a broca e o quadro na mão: **fora do horário, não fura**. E existe a exceção combinada com o síndico: estourou um cano, pode quebrar a parede.

```animacao
silencio-do-condominio-argocd
```

## Fim de semana sem publicação

Das 18h de sexta às 8h de segunda são 62 horas:

```yaml projeto-producao.yaml
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: producao
  namespace: argocd
spec:
  sourceRepos: ["*"]
  destinations:
    - { server: "*", namespace: "*" }
  clusterResourceWhitelist:
    - { group: "*", kind: "*" }
  syncWindows:
    - kind: deny
      schedule: "0 18 * * 5"          # sexta, 18h
      duration: 62h                   # até segunda, 8h
      timeZone: America/Recife
      applications: ["*"]
      manualSync: true                # o síndico pode autorizar
```

O `schedule` é um horário no formato do [cron](/conceitos/cronjobs-no-kubernetes): minuto, hora, dia, mês, dia da semana.

```bash
argocd proj windows list producao
```

```text
ID  STATUS  KIND  SCHEDULE    DURATION  APPLICATIONS  NAMESPACES  CLUSTERS  MANUALSYNC  SYNCOVERRUN  TIMEZONE        USEANDOPERATOR
0   Active  deny  0 18 * * 5  62h       *             -           -         Enabled     Disabled     America/Recife  Disabled
```

## O que acontece no domingo

Uma aplicação do projeto, com sync **automático** e uma diferença para aplicar:

```text
SyncWindow:         Manual Allowed
Assigned Windows:   deny:0 18 * * 5:62h
Sync Policy:        Automated
Sync Status:        OutOfSync from main (5b0e0d5)
```

Ele viu e esperou. `Manual Allowed` quer dizer que uma pessoa ainda pode sincronizar.

Com `manualSync: false`, nem isso:

```text
rpc error: code = PermissionDenied desc = cannot sync: blocked by sync window
```

## Allow ou deny

| Situação | Resultado |
| --- | --- |
| Nenhuma janela | Sempre pode |
| Só janelas `allow` | Pode **só dentro** delas |
| Só janelas `deny` | Pode **fora** delas |
| `allow` e `deny` juntas | **Proibir ganha** |

Para um horário comercial, uma `allow` de `0 9 * * 1-4` com `8h` libera de segunda a quinta, das 9h às 17h.

## Escolher quem entra

A janela pode apontar por `applications`, `namespaces` ou `clusters`, com `*` de curinga, como `*-producao`. Se você usar mais de um campo, basta **um** combinar. Para exigir todos, ponha `andOperator: true`.

## Um sync no meio do fechamento

O sync começou às 17h59 e a janela fecha às 18h. Por padrão, ele é interrompido. Com `syncOverrun: true` na janela, quem **já começou** termina.

> [!sim] Escreva o motivo
>
> O campo `description` da janela aparece para quem encontra a porta fechada. “Fechamento contábil, falar com a Ana” poupa uma investigação.

> [!nao] Usar a janela no lugar de confiança
>
> Se publicar na sexta dá medo, o problema costuma ser a falta de testes, de [canary](/conceitos/canary-com-argo-rollouts) ou de volta rápida. A janela só adia o susto para segunda.

> [!atencao] A janela também prende o conserto
>
> O `selfHeal` é um sync, e fica preso junto. Numa janela `deny`, uma mudança feita à mão no cluster **permanece** até a janela abrir. Deixe `manualSync: true` para ter uma saída.
