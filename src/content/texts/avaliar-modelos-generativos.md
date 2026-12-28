> [!definicao]
>
> **Avaliar um modelo generativo** é responder a quatro perguntas: cada saída **convence** (*fidelidade*)? O conjunto é **variado**? Atende ao **pedido** (*correspondência*)? E é **criação**, ou cópia do treino?

> [!analogia] O retratista da praça
>
> Um pintor faz retratos na praça. O primeiro quadro é lindo: **fidelidade**. Mas todos saem com o mesmo rosto: falta **variedade**. Você pediu “de perfil, com chapéu”, e veio de frente: não houve **correspondência**. E uma turista jura que aquele quadro é igual a um do museu. Uma nota só não separaria os quatro problemas.

```animacao
retratista-da-praca-ml
```

## Fidelidade e variedade são duas notas

Vamos usar as oito bolinhas de [modelos generativos](/conceitos/modelos-generativos) e quatro geradores de mentira, com defeitos conhecidos:

```py avaliar.py
import numpy as np
from sklearn.neighbors import NearestNeighbors

rng = np.random.default_rng(773)
ang = np.arange(8) * np.pi / 4
CENTROS = np.c_[np.cos(ang), np.sin(ang)] * 2

def reais(n, quais=range(8)):
    return CENTROS[rng.choice(list(quais), n)] + 0.1 * rng.normal(size=(n, 2))

treino, reserva = reais(1000), reais(1000)
geradores = {
    "bom": reais(1000),
    "repetitivo": reais(1000, quais=[0, 4]),  # só 2 das 8 bolinhas
    "borrado": rng.multivariate_normal(treino.mean(0), np.cov(treino.T), 1000),
    "copião": treino[rng.integers(0, 1000, 1000)],
}

def dentro(pontos, referencia, k=5):
    """Fração dos pontos que caem perto de alguma vizinhança da referência."""
    raio = NearestNeighbors(n_neighbors=k + 1).fit(referencia).kneighbors(referencia)[0][:, -1]
    d = np.linalg.norm(pontos[:, None] - referencia[None], axis=2)
    return (d < raio).any(1).mean()

print(f"{'':<12}fidelidade  variedade")
for nome, g in geradores.items():
    print(f"{nome:<12}{dentro(g, reserva):>10.2f}{dentro(reserva, g):>11.2f}")
```

```text
            fidelidade  variedade
bom               0.99       0.98
repetitivo        0.99       0.24
borrado           0.10       1.00
copião            0.99       0.98
```

- **Fidelidade**: quantas saídas geradas caem onde há dados **reais**.
- **Variedade**: quantos dados reais caem onde há **saídas geradas**.

O repetitivo tira nota alta na primeira e baixa na segunda. O borrado faz o contrário: espalha pontos por toda parte, e assim “cobre” tudo. Leia sempre as duas juntas. A dupla também é chamada de precisão e recall para geradores.

## O limite de uma nota só

A métrica automática mais citada em imagens é a **FID**. Ela passa as imagens por uma rede pronta, que devolve vetores, e compara **só a média e o espalhamento** dos dois conjuntos. Zero seria “iguais”. A conta, nos nossos pontos:

```py avaliar.py
from scipy.linalg import sqrtm

def frechet(a, b):
    ca, cb = np.cov(a.T), np.cov(b.T)
    return float(
        ((a.mean(0) - b.mean(0)) ** 2).sum() + np.trace(ca + cb - 2 * np.real(sqrtm(ca @ cb)))
    )

print("régua: reais contra reais:", round(frechet(treino, reserva), 3))
for nome, g in geradores.items():
    print(f"{nome:<12} distância {frechet(g, reserva):.3f}")
```

```text
régua: reais contra reais: 0.015
bom          distância 0.010
repetitivo   distância 2.092
borrado      distância 0.018
copião       distância 0.012
```

O **borrado** tirou nota tão boa quanto o bom! Ele tem a mesma média e o mesmo espalhamento, e quase nenhum ponto cai numa bolinha. Uma nota que resume demais aceita coisas muito diferentes. Outras cautelas:

- A FID muda com o **número de imagens**. Só compare conjuntos do mesmo tamanho.
- A rede usada para tirar os vetores viu fotos comuns. Em exames médicos, ela pode não enxergar o que importa.
- Para o **pedido**, mede-se o cosseno entre a imagem e o texto num modelo tipo [CLIP](/conceitos/modelos-multimodais). Ele erra em contagem e posição, e a métrica herda o erro.

## O copião

O copião só devolve pontos do treino. Fidelidade ótima, variedade ótima, distância ótima. O que o denuncia é a **distância até o vizinho mais próximo do treino**, comparada com a de dados reais que ele nunca viu:

```py avaliar.py
perto = NearestNeighbors(n_neighbors=1).fit(treino)

def ate_o_treino(x):
    return perto.kneighbors(x)[0][:, 0]

print(
    f"{'reserva':<12} distância mediana {np.median(ate_o_treino(reserva)):.4f} | cópias exatas {(ate_o_treino(reserva) < 1e-9).mean():.0%}"
)
for nome in ("bom", "copião"):
    d = ate_o_treino(geradores[nome])
    print(
        f"{nome:<12} distância mediana {np.median(d):.4f} | cópias exatas {(d < 1e-9).mean():.0%}"
    )
```

```text
reserva      distância mediana 0.0160 | cópias exatas 0%
bom          distância mediana 0.0158 | cópias exatas 0%
copião       distância mediana 0.0000 | cópias exatas 100%
```

Um gerador honesto fica tão longe do treino quanto dados reais **novos**. Muito mais perto que isso é **memorização**. Exemplos repetidos no treino são os mais decorados: [remova duplicatas](/conceitos/corpus-para-modelo-de-linguagem) antes de treinar. Em imagens, compare vetores, e não pixels, para pegar cópias levemente mudadas.

## Pessoas, e de onde veio

Nenhuma conta acima percebe uma mão com seis dedos. A **revisão humana** percebe. Para ela valer:

- mostre **pares sem dizer** qual modelo fez cada um, em ordem sorteada;
- pergunte **uma coisa por vez**: “qual obedece mais ao pedido?”, “qual parece mais real?”;
- use duas ou três pessoas por par e meça se elas **concordam** ([dados de preferência](/conceitos/dados-de-preferencia)).

E guarde a **procedência**: que modelo, que versão, que pedido, que semente e que dados de treino, com a licença deles. Para o arquivo publicado, existe o padrão aberto **C2PA**, que anexa um histórico assinado à imagem. Ele prova o que foi declarado e **não** prova que uma imagem sem o selo é verdadeira: o selo pode ter sido removido.

| Pergunta | Medida automática | O que ela não vê |
| --- | --- | --- |
| Convence? | Fidelidade, FID | Detalhe absurdo, texto ilegível |
| É variado? | Variedade | Estereótipos que se repetem |
| Obedece? | Cosseno imagem–texto | Contagem, posição, negação |
| É cópia? | Distância até o treino | Estilo de um artista específico |

> [!sim] Monte um conjunto fixo de pedidos
>
> Cem pedidos do seu uso real, com alguns difíceis de propósito. Rode os mesmos em toda versão, com as mesmas sementes.

> [!nao] Mostre só os melhores
>
> Escolher as quatro melhores de cem é uma prática comum e esconde o que o usuário vai receber. Se escolheu, diga quantas descartou.

> [!atencao] Quem gera mais parece mais variado
>
> Compare conjuntos do mesmo tamanho e com o mesmo número de tentativas. Um modelo com direito a cinco tentativas por pedido ganha de um melhor que só teve uma.
