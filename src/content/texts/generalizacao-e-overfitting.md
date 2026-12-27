> [!definicao]
>
> **Generalizar** é acertar o que **não** estava no treino. É o objetivo de tudo. O contrário é decorar: o **sobreajuste** (*overfitting*), quando o modelo aprende até os acidentes dos exemplos.

> [!analogia] O gabarito decorado
>
> Dois alunos recebem uma lista com 20 exercícios resolvidos. Um **decora** as respostas: “a 7 é 42”. O outro entende o método e erra uma ou outra. Se a prova repetir a lista, o primeiro tira 10. Se a prova trouxer exercícios **novos**, ele não sabe nem começar. E há um terceiro aluno, que responde “42” em tudo, porque nem estudou.

```animacao
gabarito-decorado-ml
```

## Função de perda e risco empírico

Para aprender, o modelo precisa saber **quanto** errou. A **função de perda** (*loss*) transforma cada erro num número: zero é perfeito, e quanto maior, pior.

Uma perda muito usada é o erro ao quadrado. Se a espera real foi 5 horas e o palpite foi 3, a perda é (5 − 3)² = 4.

Junte as perdas de todos os exemplos e tire a média. Esse número se chama **risco empírico**. “Empírico” quer dizer “medido nos exemplos que você tem”:

```text
risco empírico = (perda₁ + perda₂ + … + perdaₙ) ÷ n
```

O que você queria de verdade é o **risco real**: a perda média em **todos** os casos que ainda vão aparecer. Esse ninguém consegue medir. Por isso, guardamos uns exemplos que o modelo **não vê** e usamos a perda neles como estimativa.

## Capacidade e viés indutivo

**Capacidade** é quanto o modelo consegue **se dobrar** para passar pelos pontos. Uma linha reta dobra pouco. Uma curva com muitos parâmetros passa por qualquer lugar.

**Viés indutivo** é o que o modelo **supõe antes de olhar** os dados. A reta supõe que, se a entrada dobra, o efeito cresce no mesmo ritmo. Os vizinhos supõem que casos próximos têm respostas parecidas. Sem suposição nenhuma, não haveria como dar palpite sobre um caso nunca visto. Escolher um modelo é escolher em que acreditar.

## Subajuste e sobreajuste

Vamos ver os três alunos em números. Os dados seguem uma curva suave, com um pouco de barulho. Ajustamos polinômios, que são curvas cuja capacidade cresce com o **grau**:

```py
import numpy as np

sorteio = np.random.default_rng(3)
def dados(n):
    x = sorteio.uniform(0, 1, n)
    return x, np.sin(4 * x) + sorteio.normal(0, 0.2, n)   # curva + barulho

x_treino, y_treino = dados(15)
x_novo, y_novo = dados(500)            # exemplos que o modelo nunca verá

print("grau  perda no treino  perda nos novos")
for grau in (0, 1, 3, 6, 11):
    curva = np.polynomial.Polynomial.fit(x_treino, y_treino, grau)
    perda = lambda x, y: np.mean((curva(x) - y) ** 2)
    print(f"{grau:>4}{perda(x_treino, y_treino):>16.3f}{perda(x_novo, y_novo):>17.3f}")
```

```text
grau  perda no treino  perda nos novos
   0           0.170            0.340
   1           0.168            0.304
   3           0.015            0.085
   6           0.014            0.234
  11           0.002       173445.920
```

Leia as colunas de cima para baixo:

- **No treino**, a perda **só cai**. Mais capacidade, menos erro. Olhando só para ela, o último grau seria o campeão.
- **Nos novos**, ela cai, chega a um ponto bom e **sobe de novo**.

O número gigante do grau 11 não é defeito de impressão. Para passar rente a cada um dos 15 pontos, a curva dá saltos enormes no espaço entre eles e além deles. É ali que caem os exemplos novos.

| Grau | O que aconteceu | Nome |
| --- | --- | --- |
| 0 e 1 | Dobra pouco, vai mal nos dois | **Subajuste** (*underfitting*) |
| 3 | Pegou a curva, ignorou o barulho | Equilíbrio |
| 11 | Passou por cima do barulho também | **Sobreajuste** (*overfitting*) |

Uma parte da perda nunca some. O barulho sorteado tem perda média de 0,04 (0,2 ao quadrado), e nem a curva verdadeira venceria isso.

## O que fazer em cada caso

| Sintoma | Tente |
| --- | --- |
| Ruim no treino **e** nos novos | Mais atributos, modelo com mais capacidade |
| Ótimo no treino, ruim nos novos | Mais dados, modelo menor, [regularização](/conceitos/regularizacao-ridge-e-lasso) |
| Bom nos dois | Pare e confira se não há [vazamento](/conceitos/vazamento-de-dados-em-ml) |

> [!nao] Comemorar o acerto no treino
>
> 100% de acerto no treino não é boa notícia nem má notícia. É nenhuma notícia. O número que conta vem de exemplos guardados.

> [!atencao] Nem todo exagero estraga
>
> Redes neurais enormes têm capacidade para decorar tudo e, mesmo assim, muitas vezes generalizam bem. Os motivos ainda são estudados. A regra prática não muda: quem decide é a perda em dados que o modelo não viu, e nunca o tamanho dele.
