> [!definicao]
>
> O **Naive Bayes** classifica **contando**. Ele mede quanto cada pista aparece em cada classe e, diante de um caso novo, multiplica essas frequências para ver qual classe combina mais. Treinar é uma passada pelos dados.

> [!analogia] A sacola no caixa do mercado
>
> A moça do caixa vê passar **carvão, linguiça e pão de alho** e pensa: churrasco. Passou **vela, balão e brigadeiro**: aniversário. Ninguém ensinou uma regra. Ela viu milhares de sacolas e sabe o que **costuma aparecer** em cada ocasião. E “refrigerante”? Aparece nas duas, então não ajuda.

```animacao
sacola-do-mercado-ml
```

## Independência condicional

O [teorema de Bayes](/conceitos/probabilidade-condicional-e-bayes) troca a pergunta “dado o texto, qual é o tema?” por outra, que dá para contar:

```text
nota do tema = (quão comum é o tema) × (chance de cada palavra aparecer nesse tema)
```

Suponha 60% de chamados de cobrança e 40% de acesso. A palavra “boleto” está em 30% das palavras de cobrança e em 1% das de acesso. “Senha”, em 2% e 25%:

```text
texto: "boleto senha"
cobrança:  0,6 × 0,30 × 0,02 = 0,0036
acesso:    0,4 × 0,01 × 0,25 = 0,0010      → cobrança, com 0,0036 ÷ 0,0046 = 78%
```

Multiplicar assim só é certo se, **dentro de cada tema**, uma palavra não dá pista sobre a outra. É a **independência condicional**. E é falso: quem escreve “cartão” escreve “crédito” logo depois. Daí o nome *naive*, ingênuo.

Então por que funciona? Para acertar o tema, basta que o **certo fique na frente**. A nota pode estar exagerada, e está:

```py
import numpy as np
from sklearn.naive_bayes import GaussianNB

rng = np.random.default_rng(0)
y = rng.integers(0, 2, 4000)
pista = (y * 1.0 + rng.normal(0, 1, 4000))[:, None]
for copias in (1, 5):
    nb = GaussianNB().fit(np.repeat(pista, copias, axis=1), y)
    p = nb.predict_proba(np.repeat([[2.0]], copias, axis=1))[0, 1]
    print(
        f"a mesma pista repetida {copias}x: acerto {nb.score(np.repeat(pista, copias, axis=1), y):.3f} | chance que ele diz: {p:.3f}"
    )
```

```text
a mesma pista repetida 1x: acerto 0.701 | chance que ele diz: 0.834
a mesma pista repetida 5x: acerto 0.702 | chance que ele diz: 1.000
```

Cinco cópias da mesma notícia contam como cinco testemunhas. O acerto não muda, e a certeza vai às alturas. Use a **ordem** que ele dá e desconfie do número. Se precisar dele, [calibre](/conceitos/calibracao-de-probabilidades).

## Variantes gaussiana, multinomial e Bernoulli

A diferença está em **como** cada uma mede a chance de uma pista:

| Variante | A pista é… | Ela guarda, por classe |
| --- | --- | --- |
| `GaussianNB` | Um número: altura, minutos | A média e o espalhamento |
| `MultinomialNB` | Uma contagem: quantas vezes a palavra aparece | A fatia de cada palavra |
| `BernoulliNB` | Sim ou não: a palavra está no texto? | Em quantos textos ela aparece |

A Bernoulli tem um detalhe: ela também usa a **ausência**. Não ver “boleto” conta contra a cobrança. Isso ajuda em textos curtos.

```py
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB

textos = [
    "boleto vencido segunda via boleto",
    "cobrança dupla no cartão",
    "não recebi o boleto",
    "esqueci a senha do boleto",
    "senha não funciona no login",
    "login bloqueado",
]
temas = ["cobrança"] * 3 + ["acesso"] * 3
cv = CountVectorizer()
C = cv.fit_transform(textos)
nb = MultinomialNB(alpha=1).fit(C, temas)
for t in ("meu boleto não chegou", "login e senha"):
    print(
        f"{t!r}: {nb.predict(cv.transform([t]))[0]}",
        nb.predict_proba(cv.transform([t]))[0].round(2),
        "na ordem",
        *nb.classes_,
    )
```

```text
'meu boleto não chegou': cobrança [0.35 0.65] na ordem acesso cobrança
'login e senha': acesso [0.91 0.09] na ordem acesso cobrança
```

Com **seis** frases, ele já acerta as duas. É uma das forças dele: precisa de poucos exemplos.

## Suavização e palavras raras

A palavra “login” nunca apareceu em cobrança. A chance dela ali seria **zero**, e zero vezes qualquer coisa é zero. Uma palavra apagaria todas as outras provas. A **suavização** finge que toda palavra foi vista um pouquinho a mais, `alpha` vezes:

```text
chance = (vezes que apareceu + alpha) ÷ (total de palavras + alpha × tamanho do vocabulário)
```

```py
frase = cv.transform(["boleto boleto boleto login"])
for alpha in (1e-10, 1):
    p = MultinomialNB(alpha=alpha).fit(C, temas).predict_proba(frase)[0]
    print(f"alpha {alpha:g}: acesso {p[0]:.3f}, cobrança {p[1]:.3f}")
```

```text
alpha 1e-10: acesso 1.000, cobrança 0.000
alpha 1: acesso 0.303, cobrança 0.697
```

Três “boleto” apontam para cobrança. Sem suavização, um único “login” **vetou** a classe, e o modelo jurou 100% que é acesso. Com `alpha=1`, o “login” conta contra, sem poder de veto, e a cobrança volta a liderar. O melhor `alpha` se escolhe por validação, em geral entre 0,01 e 1.

E a palavra que **nunca** apareceu no treino, em tema nenhum? O `CountVectorizer` a ignora. Um texto só com palavras novas recebe apenas a proporção dos temas.

> [!sim] Use como primeira referência em texto
>
> Treina em milissegundos, aceita milhares de colunas e aprende em pedaços, com `partial_fit`.

> [!nao] Usar GaussianNB em contagens de palavras
>
> A maioria das palavras vale zero, e isso não tem nada de curva de sino. Para contagens, é `MultinomialNB`.

> [!atencao] O computador soma, não multiplica
>
> Mil chances pequenas multiplicadas viram zero por arredondamento. Por dentro, ele soma **logaritmos**. Por isso o que fica guardado se chama `feature_log_prob_`, e olhar as maiores diferenças ali mostra as palavras que mais denunciam cada tema.
