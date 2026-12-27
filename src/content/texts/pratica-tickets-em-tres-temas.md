> [!definicao]
>
> Nesta prática, você classifica chamados em **cobrança**, **acesso** e **técnico**, com dois modelos que recebem **exatamente os mesmos vetores**, e compara pelo **F1 macro**.

> [!analogia] Os escaninhos da portaria
>
> O porteiro novo separa a correspondência em três escaninhos. O do 1º andar recebe **60 cartas por dia**, e o do 3º, **9**. Se ele errar todas as do 3º, ainda acertou a grande maioria. O morador do 3º não concorda. O **F1 macro** é o síndico que pergunta a opinião de **cada andar** e dá o mesmo peso a todos.

```animacao
escaninhos-da-portaria-ml
```

## O desafio

Classifique tickets em três temas. Compare Naive Bayes e regressão logística com os mesmos vetores de texto e F1 macro.

## 1. Os tickets

Textos sintéticos: cada tema tem suas palavras preferidas, e todos dividem palavras comuns. De propósito, há palavras **ambíguas**, tema pequeno e 5% de rótulos trocados, como num arquivo real:

```py tickets.py
import numpy as np, pandas as pd

rng = np.random.default_rng(12)
proprias = {
    "cobrança": "boleto fatura cartão valor estorno pagamento cobrado vencimento nota desconto recibo juros plano".split(),
    "acesso": "senha login entrar bloqueado código email usuário autenticação acesso permissão convite conta".split(),
    "técnico": "erro lento travou tela relatório exportar botão integração api timeout falha carregar".split(),
}
comuns = "não consigo preciso ajuda sistema hoje desde ontem quando tento meu minha urgente cliente empresa favor sempre conta plano erro acesso".split()

def ticket(tema):
    n = rng.integers(4, 11)
    return " ".join(
        rng.choice(proprias[tema]) if rng.random() < 0.22 else rng.choice(comuns)
        for _ in range(n)
    )

temas = rng.choice(list(proprias), 3000, p=[0.62, 0.30, 0.08])
d = pd.DataFrame({"texto": [ticket(t) for t in temas], "tema": temas})
troca = rng.random(3000) < 0.05
d.loc[troca, "tema"] = rng.choice(list(proprias), troca.sum())
print(d.head(4).to_string(index=False))
print(d["tema"].value_counts(normalize=True).round(2).to_dict())
```

```text
                                                      texto     tema
             desde plano urgente minha minha acesso cliente cobrança
favor travou plano quando tento sempre cliente conta quando  técnico
          cartão plano favor desde favor tento consigo erro cobrança
        nota plano desde conta acesso desde urgente sistema cobrança
{'cobrança': 0.6, 'acesso': 0.3, 'técnico': 0.09}
```

Alguns tickets **não têm** nenhuma palavra do próprio tema. Ninguém acertaria esses, nem você.

## 2. Os mesmos vetores para os dois

O **TF-IDF** conta as palavras e dá menos valor às que aparecem em todo lugar. O preparo é aprendido só no treino e usado **igual** pelos dois modelos:

```py tickets.py
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB

treino, valid = train_test_split(d, test_size=1000, random_state=0, stratify=d["tema"])
vet = TfidfVectorizer().fit(treino["texto"])
Xa, Xv, ya, yv = (
    vet.transform(treino["texto"]),
    vet.transform(valid["texto"]),
    treino["tema"],
    valid["tema"],
)
modelos = {
    "sempre cobrança": DummyClassifier(strategy="most_frequent"),
    "Naive Bayes": MultinomialNB(alpha=0.3),
    "logística": LogisticRegression(alpha=0.3),
    "logística com pesos": LogisticRegression(alpha=0.3, class_weight="balanced"),
}
prev = {n: m.fit(Xa, ya).predict(Xv) for n, m in modelos.items()}
print(f"{'':20} acurácia  F1 macro")
for n, p in prev.items():
    print(
        f"{n:20} {accuracy_score(yv, p):>7.3f} {f1_score(yv, p, average='macro', zero_division=0):>9.3f}"
    )
```

```text
                     acurácia  F1 macro
sempre cobrança        0.603     0.251
Naive Bayes            0.865     0.827
logística              0.868     0.828
logística com pesos    0.812     0.746
```

## 3. Tema por tema

O **F1** de um tema junta duas coisas: dos que chamei de técnico, quantos eram (precisão), e dos que eram, quantos achei (recall). O **macro** é a média simples dos três temas.

```py tickets.py
tab = {
    n: f1_score(yv, p, average=None, labels=list(proprias), zero_division=0).round(2)
    for n, p in prev.items()
}
print(pd.DataFrame(tab, index=list(proprias)).T, "\n")

for n in ("logística", "logística com pesos"):
    t = classification_report(yv, prev[n], output_dict=True)["técnico"]
    print(
        f"{n:20} chamou {(prev[n] == 'técnico').sum():3} de técnico | precisão {t['precision']:.2f} | recall {t['recall']:.2f}"
    )
```

```text
                     cobrança  acesso  técnico
sempre cobrança          0.75    0.00     0.00
Naive Bayes              0.90    0.80     0.78
logística                0.90    0.81     0.77
logística com pesos      0.87    0.80     0.57 

logística            chamou  61 de técnico | precisão 0.98 | recall 0.64
logística com pesos  chamou 152 de técnico | precisão 0.46 | recall 0.74
```

Olhe a primeira linha: 60% de acurácia e **zero** em dois temas. O F1 macro de 0,25 não deixa isso passar.

E uma surpresa na última. O `class_weight="balanced"` faz o tema raro pesar mais no treino, e muita gente o liga por reflexo. Aqui, **piorou**. O modelo achou um pouco mais de técnicos (recall de 0,64 para 0,74) e, em troca, passou a chamar de técnico **mais que o dobro** de tickets, errando metade. Pesos são uma escolha sobre [qual erro custa mais](/conceitos/classes-desbalanceadas), e não um botão de melhorar.

## 4. Quem aprende com menos?

```py tickets.py
r = np.random.default_rng(0)
print("tickets de treino   Naive Bayes   logística")
for n in (60, 200, 600, 2000):
    notas = []
    for _ in range(20):
        i = r.choice(2000, n, replace=False)
        notas.append(
            [
                f1_score(
                    yv,
                    modelos[m].fit(Xa[i], ya.iloc[i]).predict(Xv),
                    average="macro",
                    zero_division=0,
                )
                for m in ("Naive Bayes", "logística")
            ]
        )
    print(f"{n:>12} {np.mean(notas, axis=0)[0]:>16.3f} {np.mean(notas, axis=0)[1]:>12.3f}")
```

```text
tickets de treino   Naive Bayes   logística
          60            0.608        0.527
         200            0.751        0.687
         600            0.813        0.787
        2000            0.827        0.828
```

Com 60 tickets, o Naive Bayes sai bem na frente. A distância encolhe a cada linha, e com 2.000 os dois **empatam**. Se você tem poucos exemplos rotulados, comece por ele.

## 5. O que ele aprendeu

```py tickets.py
m = modelos["logística"].fit(Xa, ya)
nomes = vet.get_feature_names_out()
for tema, w in zip(m.classes_, m.coef_):
    print(f"{tema:9}", ", ".join(nomes[np.argsort(-w)[:6]]))
```

```text
acesso    senha, login, convite, bloqueado, usuário, email
cobrança  cartão, estorno, boleto, nota, juros, cobrado
técnico   api, timeout, exportar, carregar, botão, integração
```

São as palavras certas. Se ali aparecesse o nome de um atendente, seria um atalho: o modelo teria aprendido **quem** responde, e não o tema.

## O que concluir

- Os dois modelos chegaram a 0,83 de F1 macro. A diferença, de um milésimo, não quer dizer nada: escolha por outro motivo, como facilidade de explicar ou de atualizar.
- O Naive Bayes precisou de **menos exemplos** para ficar bom.
- O tema pequeno é o mais difícil, e só a conta por tema mostrou isso.
- Dar peso extra ao tema raro aumentou o recall dele e derrubou a precisão. Meça antes de ligar.

## Limitação

As frases são sorteios de palavras, sem ordem nem gramática. Isso favorece modelos que só contam, e ainda mais o Naive Bayes, cuja hipótese de independência aqui é quase verdadeira. Tickets de verdade têm erros de digitação, ironia e assuntos novos. A diferença entre dois modelos próximos pode vir só da partição: repita com outras antes de anunciar um vencedor.

## Vá além

1. Troque `TfidfVectorizer()` por `TfidfVectorizer(ngram_range=(1, 2))`. Pares de palavras ajudam aqui? E ajudariam em texto real?
2. Escreva o ticket “não consigo pagar porque a senha do boleto não funciona” e veja as três probabilidades.
3. Mande para uma pessoa todo ticket cuja maior chance fique abaixo de 0,6. Quanto sobe o acerto do resto?

> [!atencao] Meça também quem rotulou
>
> Com 5% de rótulos trocados, nem o modelo perfeito chega a 100%. Antes de caçar o último ponto, dê cem tickets a duas pessoas e veja em quantos elas **concordam**. Esse é o seu teto.
