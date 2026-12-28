> [!definicao]
>
> **Drift** é a mudança do mundo depois do treino. Há dois tipos. Nas **entradas**: chegam compras diferentes das de antes. Na **relação**: as compras são parecidas, e o que elas significam mudou.

> [!analogia] O sorvete em julho
>
> No verão, o dono da sorveteria aprendeu quanto comprar. Ninguém o avisou de que **o inverno chegou**. Ele segue pedindo cem litros, e sobra tudo. A conta estava certa, para outro mês. Quem olha a rua percebe pelos casacos. Quem só olha o caderno percebe **no fim do mês**, pelo prejuízo.

```animacao
sorvete-em-julho-ml
```

## O índice

```py fraude/vigia.py
"""Compara o mundo de hoje com o mundo em que o modelo aprendeu."""

import numpy as np

from fraude.atributos import NOMES

ATENCAO, ALARME = 0.10, 0.25  # valores de costume para o PSI
MINIMO = 2_000  # com menos linhas, o acaso sozinho dispara o alarme


def psi(antes: np.ndarray, agora: np.ndarray, faixas: int = 10) -> float:
    """Índice de estabilidade: 0 quer dizer igual. Cresce quando as fatias mudam de tamanho."""
    limites = np.unique(np.quantile(antes, np.linspace(0, 1, faixas + 1)[1:-1]))
    fatias = len(limites) + 1
    a = np.bincount(np.searchsorted(limites, antes, side="right"), minlength=fatias) / len(antes)
    b = np.bincount(np.searchsorted(limites, agora, side="right"), minlength=fatias) / len(agora)
    a, b = np.clip(a, 1e-4, None), np.clip(b, 1e-4, None)
    return float(((b - a) * np.log(b / a)).sum())


def comparar(antes: np.ndarray, agora: np.ndarray) -> dict[str, float]:
    """O PSI de cada atributo, do que mais mudou para o que menos mudou."""
    if len(agora) < MINIMO:
        return {}
    indices = {nome: psi(antes[:, i], agora[:, i]) for i, nome in enumerate(NOMES)}
    return dict(sorted(indices.items(), key=lambda par: -par[1]))


def situacao(indices: dict[str, float]) -> str:
    maior = max(indices.values(), default=0.0)
    return "alarme" if maior >= ALARME else "atenção" if maior >= ATENCAO else "normal"
```

O **PSI** (índice de estabilidade da população) corta os valores antigos em dez fatias de tamanho igual e pergunta: as compras de hoje caem nas mesmas fatias, na mesma proporção? Igual dá 0. Os limites 0,10 e 0,25 são costume do mercado financeiro, e não lei da natureza.

- `np.quantile` acha as bordas das fatias com os dados **antigos**.
- `np.bincount` conta quantos caem em cada uma.
- O `clip` evita o logaritmo de zero quando uma fatia fica vazia.
- `MINIMO` existe porque, com 50 compras, o acaso já parece mudança.

## Mudar o mundo de propósito

```py carga/simular.py
"""Três mudanças no mundo. Quais o vigia percebe, e o que um treino novo conserta."""

import lightgbm as lgb
import numpy as np
import pandas as pd

from fraude import limiar, vigia
from fraude.atributos import percorrer
from fraude.treino import treinar_arvores


def main() -> None:
    compras = pd.read_parquet("dados/compras.parquet")
    x, _ = percorrer(compras)
    y, valor = compras["fraude"].to_numpy(), compras["valor"].to_numpy()
    dia = compras["quando"].to_numpy() // 86_400
    referencia = np.load("modelo/referencia.npz")["x"]
    modelo = lgb.Booster(model_file="modelo/arvores.txt")

    # Um sistema vizinho passou a mandar 4990 no lugar de 49,90 no dia 145.
    centavos = compras[dia <= 145].copy()
    centavos.loc[dia[dia <= 145] == 145, "valor"] *= 100
    mundos = {
        "um dia comum (dia 145)": x[dia == 145],
        "golpe novo (dias 170 a 179)": x[dia >= 170],
        "valor em centavos (um dia)": percorrer(centavos)[0][dia[dia <= 145] == 145],
    }
    for nome, mundo in mundos.items():
        indices = vigia.comparar(referencia, mundo)
        maiores = ", ".join(f"{atributo} {quanto:.2f}" for atributo, quanto in list(indices.items())[:3])
        print(f"{nome:28} {vigia.situacao(indices):8} {maiores}")

    print("\nfraudes seguradas a cada dez dias:")
    segurar = limiar.segurar_pelo_valor(modelo.predict(x), valor)
    for de in range(120, 180, 10):
        f = y & (dia >= de) & (dia < de + 10)
        print(f"  dias {de} a {de + 9}: {(segurar & f).sum() / f.sum():.0%}")

    # Dia 170: já se sabe o que foi fraude até o dia 163. Treina de novo com isso.
    teste = dia >= 170
    recente = treinar_arvores(x[dia < 156], y[dia < 156], x[(dia >= 156) & (dia < 163)], y[(dia >= 156) & (dia < 163)])
    for nome, m in {"modelo antigo": modelo, "treinado de novo": recente}.items():
        s = limiar.segurar_pelo_valor(m.predict(x[teste]), valor[teste])
        custo = limiar.custo(s, y[teste], valor[teste])
        print(f"{nome:18} custo R$ {custo:>7,.0f}   pega {(s & y[teste]).sum()} de {y[teste].sum()}")


if __name__ == "__main__":
    main()
```

Rode com `python -m carga.simular`:

```text
um dia comum (dia 145)       normal   historico 0.03, hora 0.00, valor 0.00
golpe novo (dias 170 a 179)  atenção  historico 0.22, categoria 0.00, online 0.00
valor em centavos (um dia)   alarme   valor 8.28, menor_valor_em_1h 8.20, vezes_a_media 7.32
```

### O que ele pegou

Um sistema vizinho passou a mandar `4990` no lugar de `49,90`. Nenhum pedido deu erro, porque o número é válido. O PSI do valor foi a 8,28, mais de trinta vezes o limite. Este é o melhor uso do vigia: achar **entrada estragada** em um dia, e não no fim do mês.

### O alarme à toa

Nos dias 170 a 179, ele pediu atenção por causa do `historico`. É o número de compras de cada cartão, e ele só pode crescer: os cartões ficaram mais velhos. Nada de errado aconteceu. Todo vigia tem um caso desses, e a saída é conhecer cada atributo, e não baixar a guarda para todos.

### O que ele não viu

O golpe novo estava ali, e os índices de `categoria` e `online` deram 0,00. Fraude é menos de 1% das compras. Mesmo que toda ela mude, a distribuição geral **nem se mexe**.

Quem mostra é o outro vigia, o dos resultados:

```text
fraudes seguradas a cada dez dias:
  dias 120 a 129: 68%
  dias 130 a 139: 74%
  dias 140 a 149: 58%
  dias 150 a 159: 42%
  dias 160 a 169: 47%
  dias 170 a 179: 40%
```

A queda está clara, e chega **atrasada**: só se sabe quais eram fraudes quando os donos reclamam.

| Vigia | Percebe | Quando |
| --- | --- | --- |
| Das entradas (PSI) | Dado estragado, público diferente | No mesmo dia |
| Dos resultados | Golpe novo, modelo velho | Semanas depois |

Você precisa dos dois.

## Treinar de novo

No dia 170, já se conhecem as respostas até o dia 163. Treinamos outra vez com elas e comparamos nos dez dias finais:

| Modelo | Custo | Fraudes pegas |
| --- | --- | --- |
| Antigo | R$ 40.132 | 250 de 631 |
| Treinado de novo | R$ 34.294 | 306 de 631 |

Melhorou 15%, e não voltou aos 70% de antes. O golpe novo tinha só duas semanas de exemplos, e ele se parece com gente que compra jogos. Às vezes a resposta é um **atributo novo**, por exemplo quantas compras de jogo o cartão fez em 24 horas, e não mais dados.

> [!sim] Não troque sozinho
>
> Treinar toda semana e publicar sem olhar parece moderno. Se os dados da semana vieram em centavos, o modelo novo aprende o erro. Compare o novo com o antigo nos mesmos dias, e deixe alguém aprovar.

> [!nao] O modelo muda aquilo que mede
>
> Uma compra segurada não vira fraude confirmada, porque foi impedida. Se você treinar só com as fraudes que passaram, o próximo modelo desaprende as que o atual pega. Guarde o que foi segurado e o que o dono respondeu.

> [!atencao] O golpe mais perigoso é o discreto
>
> Os nossos números de “fraudes seguradas” só existem porque inventamos a resposta. Na vida, há fraude que ninguém percebe e ninguém reclama. O seu recall verdadeiro é **menor** que o do painel.
