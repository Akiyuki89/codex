> [!definicao]
>
> Para saber se o modelo aprendeu, guardam-se exemplos que ele **não vê**. São três partes: **treino**, para aprender; **validação**, para escolher; **teste**, para a nota final.

> [!analogia] Treino, amistoso e final
>
> Durante a semana, o time **treina**: repete, erra, corrige. No **amistoso**, o técnico testa formações e escolhe a escalação. A **final** é uma vez só, e nela ninguém mais ajusta nada. Se o técnico pudesse jogar a final dez vezes e contar só a melhor, o placar não diria quem é o melhor time.

```animacao
treino-amistoso-e-final-ml
```

## Treino, validação e teste reservado

| Parte | Para quê | Quantas vezes se olha |
| --- | --- | --- |
| **Treino** | Ajustar os parâmetros | Sempre |
| **Validação** | Escolher modelo e hiperparâmetros | Muitas |
| **Teste** | Estimar o desempenho de verdade | **Uma**, no fim |

Por que não basta a validação? Porque **escolher também é aprender**. Veja cem “modelos” que respondem no cara ou coroa:

```py
import numpy as np

rng = np.random.default_rng(0)
y_val, y_teste = rng.integers(0, 2, 100), rng.integers(0, 2, 100)
palpites = rng.integers(0, 2, (100, 200))            # 100 modelos que só chutam

na_validacao = (palpites[:, :100] == y_val).mean(axis=1)
no_teste = (palpites[:, 100:] == y_teste).mean(axis=1)
campeao = na_validacao.argmax()
print(f"campeão na validação: {na_validacao[campeao]:.0%}")
print(f"o mesmo modelo no teste: {no_teste[campeao]:.0%}")
```

```text
campeão na validação: 62%
o mesmo modelo no teste: 44%
```

O campeão parece bom porque foi **escolhido** por parecer bom. O teste, que não participou da escolha, mostra a verdade.

Quanto para cada parte? Com 10 mil exemplos, algo como 60/20/20 é comum. Com milhões, 1% de teste já basta. Com poucas centenas, use [validação cruzada](/conceitos/validacao-cruzada) no lugar da validação fixa. O que importa é ter **positivos** suficientes no teste.

## Separação estratificada

Com classe rara, o sorteio puro pode deixar a validação quase sem positivos. **Estratificar** mantém a proporção:

```py
from sklearn.model_selection import train_test_split

y = np.array([1] * 30 + [0] * 970)                   # 3% de positivos
X = np.arange(1000).reshape(-1, 1)
for estratos, nome in ((None, "sorteio puro"), (y, "estratificada")):
    q = [train_test_split(X, y, test_size=0.2, random_state=s, stratify=estratos)[3].sum()
         for s in range(200)]
    print(f"{nome:<14} positivos no teste: de {min(q)} a {max(q)}")
```

```text
sorteio puro   positivos no teste: de 1 a 13
estratificada  positivos no teste: de 6 a 6
```

O `stratify=y` resolve em uma palavra. Use sempre que classificar e o sorteio fizer sentido.

Para três partes, chame a função duas vezes: primeiro, separe o teste; depois, divida o resto em treino e validação.

## Separação por grupo, tempo e fonte

O sorteio supõe que as linhas são **independentes**. Muitas vezes, não são. A pergunta que decide: **o que será novo quando o modelo estiver em uso?**

| O que será novo | Separe por |
| --- | --- |
| Clientes que ele nunca viu | **Grupo**: o cliente inteiro de um lado |
| A semana que vem | **Tempo**: treina no passado, testa no futuro |
| Outro hospital, outra loja, outro aparelho | **Fonte**: uma fonte inteira de fora |
| Só mais linhas do mesmo tipo | Sorteio |

Veja o que acontece ao ignorar o grupo. Cada cliente tem um jeito próprio, e **não existe** regra geral a aprender:

```py
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GroupShuffleSplit

clientes = np.repeat(np.arange(200), 10)  # 10 linhas por cliente
perfil = rng.normal(size=(200, 5))[clientes]
X = perfil + rng.normal(0, 0.1, perfil.shape)  # quase iguais entre si
y = rng.integers(0, 2, 200)[clientes]  # sorteado por cliente

def nota(treino, teste):
    return (
        RandomForestClassifier(100, random_state=0)
        .fit(X[treino], y[treino])
        .score(X[teste], y[teste])
    )

treino, teste = train_test_split(np.arange(2000), test_size=0.25, random_state=0)
print(f"linhas sorteadas:   {nota(treino, teste):.0%}")
treino, teste = next(GroupShuffleSplit(1, test_size=0.25, random_state=0).split(X, y, clientes))
print(f"clientes separados: {nota(treino, teste):.0%}")
```

```text
linhas sorteadas:   97%
clientes separados: 45%
```

Com linhas sorteadas, o modelo **reconhece o cliente** e lembra a resposta. Com clientes separados, sobra o cara ou coroa, que é a verdade. O primeiro número é real, e só vale se em produção chegarem **os mesmos** clientes.

A separação por tempo tem [artigo próprio](/conceitos/validacao-temporal). E grupo e tempo podem valer juntos.

> [!sim] Separe antes de qualquer outra coisa
>
> Antes de preencher vazios, de escolher atributos, de olhar gráficos. Guarde a lista de identificadores do teste num arquivo.

> [!nao] Melhorar o modelo depois de ver o teste
>
> Olhou, não gostou, ajustou e olhou de novo? O teste virou validação. Será preciso arranjar outro.

> [!atencao] O teste envelhece
>
> Mesmo guardado com cuidado, um teste do ano passado fala do ano passado. E, se a equipe o usa em toda versão, aos poucos todos aprendem o que agrada a ele. Renove-o de tempos em tempos, com dados recentes.
