> [!definicao]
>
> As métricas de **regressão** resumem a distância entre o valor **previsto** e o **real**. Cada uma resume de um jeito, e a escolha muda **qual modelo ganha**.

> [!analogia] O atraso do ônibus
>
> Dois ônibus. O **azul** atrasa sempre 6 minutos. O **vermelho** é pontual quatro dias e, no quinto, atrasa **30**. Na média, dá no mesmo: 6 minutos. Se você tem uma prova na sexta, os dois são bem diferentes. Uma métrica que só olha a média não vê isso. Outra, que **castiga atraso grande**, vê.

```animacao
atraso-do-onibus-ml
```

## MAE, MSE e RMSE

- **MAE** (*mean absolute error*): tire o sinal dos erros e faça a média.
- **MSE** (*mean squared error*): eleve cada erro ao quadrado e faça a média. Sai em “minutos ao quadrado”, que ninguém entende.
- **RMSE**: a raiz do MSE. Volta para minutos.

```py
import numpy as np
from sklearn.metrics import mean_absolute_error as mae, root_mean_squared_error as rmse

horario = np.zeros(5)
azul, vermelho = np.array([6, 6, 6, 6, 6]), np.array([0, 0, 0, 0, 30])
for nome, atraso in (("azul", azul), ("vermelho", vermelho)):
    print(
        f"{nome:9} MAE {mae(atraso, horario):.1f} | MSE {(atraso ** 2).mean():.0f} | RMSE {rmse(atraso, horario):.1f}"
    )
```

```text
azul      MAE 6.0 | MSE 36 | RMSE 6.0
vermelho  MAE 6.0 | MSE 180 | RMSE 13.4
```

O RMSE nunca é menor que o MAE. Quanto mais ele se **afasta**, mais o erro está concentrado em poucos casos. Mostrar os dois juntos já conta uma história.

Escolha pela dor: se errar 30 é **cinco vezes** pior que errar 6, use MAE. Se é **muito** mais que cinco vezes, RMSE.

## R² e comparação com constante

Um MAE de 4 é bom? Depende de quanto o alvo varia. O **R²** compara com o palpite [bobo](/conceitos/baseline-em-ml), que é dizer sempre a média:

```text
R² = 1 − (soma dos quadrados do modelo ÷ soma dos quadrados de quem chuta a média)
```

```py
from sklearn.metrics import r2_score

real = np.array([10, 12, 15, 20, 23.0])
for nome, p in {
    "perfeito": real,
    "chuta a média": np.full(5, real.mean()),
    "bom": real + [1, -1, 2, -1, 1],
    "invertido": real[::-1],
}.items():
    print(f"{nome:14} R² = {r2_score(real, p):+.2f}")
```

```text
perfeito       R² = +1.00
chuta a média  R² = +0.00
bom            R² = +0.93
invertido      R² = -2.95
```

R² = 0,93 se lê “sobrou 7% do espalhamento que havia em torno da média”. Pode ser **negativo**: o modelo é pior que a média. Três avisos:

- Depende do espalhamento da base. O mesmo erro de R$ 5 mil dá R² ótimo com casas de todos os preços e péssimo num bairro em que todas custam igual.
- Medido no **treino**, sobe a cada pista que você acrescenta, mesmo inútil.
- Alto não quer dizer que a **forma** está certa. Olhe os [resíduos](/conceitos/analise-de-residuos).

## MAPE perto de zero, WAPE e MASE

Porcentagem é fácil de explicar: “erramos 8%”. O **MAPE** faz isso, caso a caso, e tem dois defeitos sérios:

```py
from sklearn.metrics import mean_absolute_percentage_error as mape

vendas = np.array([100, 80, 2, 120, 0.1])
prev = np.array([90, 85, 5, 110, 3])
print(
    "por caso:",
    (np.abs(vendas - prev) / vendas * 100).round(0),
    "| MAPE:",
    f"{mape(vendas, prev):.0%}",
)
print("WAPE:", f"{np.abs(vendas - prev).sum() / vendas.sum():.0%}")
print(
    "real 100, previu 10:",
    f"{mape([100], [10]):.0%}",
    "| real 10, previu 100:",
    f"{mape([10], [100]):.0%}",
)
```

```text
por caso: [  10.    6.  150.    8. 2900.] | MAPE: 615%
WAPE: 10%
real 100, previu 10: 90% | real 10, previu 100: 900%
```

1. **Perto de zero, explode.** O quinto item vendeu 0,1, e ele sozinho estraga a média. Com real igual a zero, a conta nem existe.
2. **É torto.** Prever **de menos** custa no máximo 100%. Prever **de mais** não tem teto. Quem otimiza MAPE aprende a chutar baixo.

O **WAPE** soma todos os erros e divide pela soma dos valores. O item minúsculo pesa pouco, como deve ser.

O **MASE** serve para séries no tempo. Ele divide o seu MAE pelo de um palpite ingênuo, “igual ao anterior”, medido **no treino**. Abaixo de 1, você errou menos que isso:

```py
treino = np.array([50, 53, 49, 55, 58, 54, 60.0])
teste, p = np.array([62, 59, 64.0]), np.array([61, 61, 62.0])
ingenuo = np.abs(np.diff(treino)).mean()
print(
    f"ingênuo erra {ingenuo:.2f} | modelo erra {mae(teste, p):.2f} | MASE {mae(teste, p) / ingenuo:.2f}"
)
```

```text
ingênuo erra 4.33 | modelo erra 1.67 | MASE 0.38
```

| Você quer | Use |
| --- | --- |
| Explicar o erro na unidade do problema | MAE |
| Castigar erro grande | RMSE |
| Saber se ganha do palpite constante | R² |
| Uma porcentagem para um total, como vendas de muitos produtos | WAPE |
| Comparar séries de tamanhos diferentes | MASE |

> [!sim] Treine e avalie com a mesma dor
>
> Um modelo que minimiza o quadrado prevê a **média**. Se a sua métrica é o MAE, peça a mediana, com `loss="absolute_error"`.

> [!nao] Trocar a métrica depois de ver o resultado
>
> Com seis opções, alguma sempre favorece o seu modelo preferido. Escolha antes e escreva.

> [!atencao] Um erro médio zero não é bom sinal sozinho
>
> A média dos erros **com sinal** se chama **viés**. +30 e −30 dão zero. Ela não mede tamanho, mede **lado**: o modelo erra mais para cima ou para baixo? Mostre junto com o MAE.
