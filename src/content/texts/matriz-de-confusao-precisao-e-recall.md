> [!definicao]
>
> Um classificador de sim ou não erra de **dois jeitos**: avisa quando não era nada (**falso positivo**) ou fica quieto quando era (**falso negativo**). A **precisão** mede o primeiro problema, e o **recall**, o segundo.

> [!analogia] O alarme do carro
>
> Um alarme muito **sensível** dispara com caminhão, com gato e com trovão. Ele não perde ladrão nenhum, e ninguém mais olha pela janela. Um alarme muito **calmo** só toca quando é ladrão mesmo, e deixa passar os discretos. O primeiro tem recall alto e precisão baixa. O segundo, o contrário.

```animacao
alarme-do-carro-ml
```

## Matriz de confusão e prevalência

São 1.000 noites, e em 20 delas houve ladrão. O alarme tocou em 50 noites e acertou 16:

| | Tocou | Ficou quieto |
| --- | --- | --- |
| **Era ladrão** (20) | 16 verdadeiros positivos (VP) | 4 falsos negativos (FN) |
| **Não era** (980) | 34 falsos positivos (FP) | 946 verdadeiros negativos (VN) |

Isso é a **matriz de confusão**: as linhas são a verdade, e as colunas, o que o modelo disse. **Prevalência** é a fatia de casos reais: 20 em 1.000, ou 2%.

A **acurácia** é (16 + 946) ÷ 1.000 = 96,2%. Bonito? Um alarme **desligado** acerta 98%. Com classe rara, a acurácia mede quase só a prevalência.

## Precisão, recall, especificidade e F-beta

Cada medida olha um pedaço da tabela:

| Medida | Pergunta | Conta | Aqui |
| --- | --- | --- | --- |
| **Precisão** | Tocou. Era ladrão? | VP ÷ (VP + FP) | 16 ÷ 50 = 32% |
| **Recall** | Era ladrão. Tocou? | VP ÷ (VP + FN) | 16 ÷ 20 = 80% |
| **Especificidade** | Não era. Ficou quieto? | VN ÷ (VN + FP) | 946 ÷ 980 = 96,5% |

O recall também é chamado de **sensibilidade**. Repare: a especificidade é ótima, e mesmo assim dois em cada três toques são falsos, porque 3,5% de 980 noites é muita noite.

O **F1** junta precisão e recall numa média **exigente** (harmônica), que fica perto do **menor** dos dois. No **F-beta**, você diz qual importa mais: com beta 2, o recall pesa mais. Com 0,5, a precisão.

```text
F-beta = (1 + β²) × precisão × recall ÷ (β² × precisão + recall)
```

```py
import numpy as np
from sklearn.metrics import (
    confusion_matrix,
    f1_score,
    fbeta_score,
    precision_score,
    recall_score,
)

real = np.array([1] * 20 + [0] * 980)
aviso = np.array([1] * 16 + [0] * 4 + [1] * 34 + [0] * 946)
print(confusion_matrix(real, aviso, labels=[1, 0]))
print(
    "precisão",
    precision_score(real, aviso),
    "| recall",
    recall_score(real, aviso),
    "| especificidade",
    round(recall_score(real, aviso, pos_label=0), 3),
)
print(
    "F1",
    round(f1_score(real, aviso), 3),
    "| F2",
    round(fbeta_score(real, aviso, beta=2), 3),
    "| F0,5",
    round(fbeta_score(real, aviso, beta=0.5), 3),
)
print(
    "tocar toda noite: recall",
    recall_score(real, real * 0 + 1),
    "| precisão",
    precision_score(real, real * 0 + 1),
    "| F1",
    round(f1_score(real, real * 0 + 1), 3),
)
```

```text
[[ 16   4]
 [ 34 946]]
precisão 0.32 | recall 0.8 | especificidade 0.965
F1 0.457 | F2 0.615 | F0,5 0.364
tocar toda noite: recall 1.0 | precisão 0.02 | F1 0.039
```

O `labels=[1, 0]` põe o caso de interesse primeiro. Sem ele, o scikit-learn ordena `0, 1`, e a tabela sai invertida em relação à nossa.

A última linha mostra por que não se mede um só: tocar **toda noite** tem recall perfeito.

## Médias micro, macro e ponderada

Com três classes, cada uma tem o seu F1. Para resumir, há três médias:

```py
real = np.array(["cobrança"] * 80 + ["acesso"] * 15 + ["técnico"] * 5)
disse = np.array(
    ["cobrança"] * 78
    + ["acesso"] * 2
    + ["acesso"] * 12
    + ["cobrança"] * 3
    + ["cobrança"] * 4
    + ["técnico"]
)
print(
    "por classe:",
    dict(
        zip(
            ["acesso", "cobrança", "técnico"],
            f1_score(real, disse, average=None).round(2).tolist(),
        )
    ),
)
for m in ("micro", "macro", "weighted"):
    print(f"{m:9} {f1_score(real, disse, average=m):.3f}")
```

```text
por classe: {'acesso': 0.83, 'cobrança': 0.95, 'técnico': 0.33}
micro     0.910
macro     0.702
weighted  0.897
```

- **Macro:** média simples das classes. A pequena vale tanto quanto a grande. Aqui, denuncia o técnico, que vai mal.
- **Ponderada** (*weighted*): cada classe pesa pelo tamanho. A grande manda.
- **Micro:** junta todos os casos numa tabela só. Quando cada exemplo tem **uma** classe, é igual à acurácia.

Nenhuma é “a certa”. Se o técnico é raro e importante, use a macro **e** mostre a tabela por classe.

> [!sim] Diga sempre os dois, com os números crus
>
> “Dos 50 avisos, 16 eram. Dos 20 casos, achamos 16.” Qualquer pessoa entende, e ninguém confunde um com o outro.

> [!nao] Anunciar F1 sem dizer de quem
>
> F1 da classe rara, macro ou ponderado dão números bem diferentes para o mesmo modelo. Escreva qual é.

> [!atencao] A precisão viaja mal
>
> O recall depende só dos casos reais. A **precisão** depende também da prevalência: o mesmo alarme, num bairro com dez vezes mais ladrão, teria precisão muito maior sem mudar um parafuso. Antes de comparar a precisão de dois lugares, compare as [prevalências](/conceitos/mudanca-de-prevalencia).
