> [!definicao]
>
> Todo modelo cobra em três caixas: **treino**, **memória** e **consulta**. KNN e SVM são exemplos opostos. Antes disso, dois ajustes que faltavam: o **gamma**, que é o alcance de cada exemplo, e a **SVR**, que é a SVM para prever números.

> [!analogia] A caixa de fotos
>
> Sua avó guarda dez mil fotos soltas numa caixa. **Guardar** é instantâneo: joga lá dentro. **Achar** a do casamento leva a tarde. Seu tio passou um mês montando um álbum com 200 fotos escolhidas. Montar foi um sofrimento, e achar leva um minuto. A avó é o **KNN**, e o tio é a **SVM**.

```animacao
caixa-de-fotos-ml
```

## Efeito de gamma

No kernel RBF, cada exemplo ilumina em volta, como uma lanterna. O **gamma** regula o alcance: **baixo** é luz larga, e **alto** é luz curtinha.

```py
import numpy as np
from sklearn.datasets import make_moons
from sklearn.svm import SVC

X, y = make_moons(400, noise=0.3, random_state=22)
Xt, yt = make_moons(4000, noise=0.3, random_state=99)
print("gamma   treino   teste   vetores de suporte")
for g in (0.01, 1, 10, 1000):
    m = SVC(gamma=g).fit(X, y)
    print(f"{g:<7} {m.score(X, y):.3f}   {m.score(Xt, yt):.3f} {m.n_support_.sum():>10}")
```

```text
gamma   treino   teste   vetores de suporte
0.01    0.840   0.841        247
1       0.892   0.909        130
10      0.910   0.912        184
1000    0.990   0.691        398
```

- **0,01:** a luz é tão larga que tudo parece igual. A fronteira vira quase uma reta.
- **1 a 10:** acompanha as luas.
- **1000:** cada ponto ilumina só a si mesmo. Acerta o treino inteiro e perde no teste. Quase todos viraram vetores de suporte: ele **decorou**.

O padrão, `gamma="scale"`, ajusta o alcance ao espalhamento dos dados e é um bom começo. `gamma` e `C` se compensam, então procure os dois **juntos**, em escala de potências: 0,01, 0,1, 1, 10.

## Regressão com SVR

A **SVR** (*support vector regression*) desenha um **tubo** em volta da curva. O raio é o **epsilon**. Quem está dentro do tubo não paga nada: “errar até 5 minutos, tudo bem”. Quem está fora paga pela distância até a parede.

```py
from sklearn.svm import SVR

rng = np.random.default_rng(22)
hora = np.sort(rng.uniform(0, 24, 200))
carga = 50 + 30 * np.sin(hora / 24 * 2 * np.pi) + rng.normal(0, 4, 200)
real = lambda h: 50 + 30 * np.sin(h / 24 * 2 * np.pi)
for eps in (0.5, 5, 25):
    m = SVR(C=100, gamma=0.02, epsilon=eps).fit(hora[:, None], carga)
    print(
        f"tubo de ±{eps:<4} pontos usados: {len(m.support_):3} de 200 | erro até a curva real: {np.abs(m.predict(hora[:, None]) - real(hora)).mean():.2f}"
    )
```

```text
tubo de ±0.5  pontos usados: 186 de 200 | erro até a curva real: 0.88
tubo de ±5    pontos usados:  41 de 200 | erro até a curva real: 1.00
tubo de ±25   pontos usados:   3 de 200 | erro até a curva real: 9.32
```

Com o tubo estreito, quase todos os pontos participam. Com ±5, bastam **41 pontos** para um resultado quase igual: os outros cabem no tubo e são dispensados. Com ±25, o tubo engole a curva quase inteira, e o modelo aprende muito pouco. Uma boa largura é o erro que você **aceita** no seu problema.

## Custo de treino, memória e consulta

Chamando de *n* o número de exemplos:

| | Treino | Guarda | Cada consulta |
| --- | --- | --- | --- |
| **KNN** | Quase nada | Todos os exemplos | Procura entre os *n* |
| **SVM com kernel** | Entre n² e n³ | Os vetores de suporte | Compara com cada um deles |
| **SVM linear** | Cresce junto com n | Um peso por pista | Uma soma |

“n²” quer dizer: **dobrou** os dados, **quadruplicou** o tempo. Medindo:

```py
import pickle, time
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import LinearSVC

def medir(m, n):
    X = rng.normal(size=(n, 20))
    y = (X[:, 0] + X[:, 1] * X[:, 2] + rng.normal(0, 0.5, n) > 0).astype(int)
    t = time.perf_counter()
    m.fit(X, y)
    treino = time.perf_counter() - t
    q = rng.normal(size=(2000, 20))
    t = time.perf_counter()
    m.predict(q)
    consulta = (time.perf_counter() - t) / 2000
    return f"{treino:8.3f} s {len(pickle.dumps(m)) / 1e6:9.2f} MB {consulta * 1e6:9.1f} µs"

print(f"{'':12} {'n':>6} {'treino':>10} {'tamanho':>12} {'por consulta':>12}")
for nome, m in [
    ("KNN", KNeighborsClassifier(15)),
    ("SVM RBF", SVC()),
    ("SVM linear", LinearSVC()),
]:
    for n in (2000, 8000, 16000):
        print(f"{nome:12} {n:>6}", medir(m, n))
```

```text
                  n     treino      tamanho por consulta
KNN            2000    0.001 s      0.34 MB       7.4 µs
KNN            8000    0.001 s      1.34 MB      11.0 µs
KNN           16000    0.001 s      2.69 MB      15.8 µs
SVM RBF        2000    0.050 s      0.22 MB      38.1 µs
SVM RBF        8000    0.999 s      0.67 MB     130.1 µs
SVM RBF       16000    3.610 s      1.18 MB     226.9 µs
SVM linear     2000    0.002 s      0.00 MB       0.2 µs
SVM linear     8000    0.005 s      0.00 MB       0.2 µs
SVM linear    16000    0.015 s      0.00 MB       0.2 µs
```

Os tempos são da máquina em que rodamos. Na sua, serão outros. O que se repete é o **formato**: o KNN “treina” num instante, e o arquivo dele cresce junto com os dados, porque **é** os dados. Na SVM com kernel, de 2 mil para 8 mil exemplos (4 vezes), o treino ficou mais de 10 vezes mais demorado. A linear quase não sai do lugar.

> [!sim] Acima de uns 20 mil exemplos, troque a SVM com kernel
>
> Use `LinearSVC`, ou o boosting. A própria documentação do scikit-learn avisa que o `SVC` fica impraticável com dezenas de milhares de amostras.

> [!nao] Guardar o KNN sem pensar em privacidade
>
> O arquivo do modelo **contém os dados do treino**. Mandar o modelo para fora é mandar os clientes junto.

> [!atencao] Vizinhos em milhões
>
> Para procurar entre milhões de vetores, ninguém compara com todos. Usam-se índices que aceitam errar um pouco para responder muito mais rápido, como o [HNSW](/conceitos/hnsw-e-ivfflat).
