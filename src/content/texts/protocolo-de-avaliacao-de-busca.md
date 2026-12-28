> [!definicao]
>
> Um **protocolo** é o combinado de **como** comparar, escrito antes de olhar o resultado: quais perguntas, qual métrica, quem julga e que diferença conta como melhora.

> [!analogia] Um tênis em cada pé
>
> Para saber qual sola gasta menos, uma fábrica deu a cada criança **um pé de cada**. Se cada criança usasse só um modelo, uma menina que pula corda o dia todo estragaria a comparação. Com um em cada pé, a mesma menina pula com **os dois**. O que sobra de diferença é da sola.

```animacao
um-tenis-em-cada-pe-ml
```

## Desenvolvimento e teste

Cada escolha que você faz olhando as perguntas, como o modelo, o K e o peso da fusão, se ajusta um pouco **àquelas** perguntas. Por isso, separe duas partes. Na de **desenvolvimento** (`dev`), mexa à vontade. A de **teste**, olhe uma vez, no fim.

```py protocolo.py
import numpy as np
from acervo import IDS, TEXTOS, COM_RESPOSTA
from bm25 import BM25
from metricas import rr
from vetores import Codificador

consultas = [p["pergunta"] for p in COM_RESPOSTA]
codificar = Codificador("e5")
densa = codificar(consultas, pergunta=True) @ codificar(TEXTOS).T
lexical = np.array([BM25(TEXTOS).notas(c) for c in consultas])
faixa = lambda m: (m - m.min(axis=1, keepdims=True)) / np.ptp(m, axis=1, keepdims=True).clip(1e-9)

def por_pergunta(peso):                                   # RR de cada pergunta
    notas = peso * faixa(lexical) + (1 - peso) * faixa(densa)
    return np.array([rr([IDS[i] for i in np.argsort(-n, kind="stable")], p["evidencias"])
                     for n, p in zip(notas, COM_RESPOSTA)])

dev = np.array([p["parte"] == "dev" for p in COM_RESPOSTA])
pesos = [0.0, 0.2, 0.4, 0.6, 0.8]
for w in pesos: print(f"peso lexical {w}: MRR no dev {por_pergunta(w)[dev].mean():.3f}")
melhor = max(pesos, key=lambda w: por_pergunta(w)[dev].mean())
print(f"escolhido {melhor} | no teste: {por_pergunta(melhor)[~dev].mean():.3f}"
      f" | só densa no teste: {por_pergunta(0.0)[~dev].mean():.3f}")
```

```text
peso lexical 0.0: MRR no dev 0.953
peso lexical 0.2: MRR no dev 0.892
peso lexical 0.4: MRR no dev 0.842
peso lexical 0.6: MRR no dev 0.813
peso lexical 0.8: MRR no dev 0.766
escolhido 0.0 | no teste: 0.912 | só densa no teste: 0.912
```

O escolhido foi **zero**: neste acervo, misturar a busca lexical só piorou a nota. O teste veio um pouco abaixo do desenvolvimento, o que é normal.

Escreva o número do teste **mesmo que decepcione**. Se você voltar, mexer no peso e olhar o teste de novo, ele virou desenvolvimento.

Separe por **assunto** ou por documento, e não por sorteio de frases. Duas versões da mesma pergunta, uma de cada lado, vazam a resposta.

## Julgamentos incompletos e revisores

Ninguém lê o acervo inteiro para cada pergunta. O gabarito marca o que alguém **achou**. Se um sistema novo traz um trecho bom que ninguém tinha visto, ele leva **zero** por isso.

```py protocolo.py
ordem = np.argsort(-densa, axis=1)
sem_nota = [(COM_RESPOSTA[i]["pergunta"], IDS[ordem[i, 0]]) for i in range(len(consultas))
            if IDS[ordem[i, 0]] not in COM_RESPOSTA[i]["evidencias"]]
titulo = {i: t.split(".")[0] for i, t in zip(IDS, TEXTOS)}
for pergunta, id_ in sem_nota: print(f"{pergunta}\n   em 1º, sem julgamento: {id_} {titulo[id_]}")
```

```text
como baixo a lista das minhas cartas numa planilha?
   em 1º, sem julgamento: a18 Cartas duplicadas
parei de pagar, o que acontece com a loja?
   em 1º, sem julgamento: a05 Papéis de usuário
está tudo travando no celular
   em 1º, sem julgamento: a45 Usar sem internet
perdi o celular do 2FA
   em 1º, sem julgamento: a46 Aplicativo lento
```

Estes são os primeiros lugares que o gabarito chama de erro. **Leia cada um.** Aqui, nenhum dos quatro responde mesmo: são erros da busca. Quando algum responder, conserte o gabarito, para todos os sistemas ao mesmo tempo. O costume é juntar os primeiros resultados de **todos** os sistemas e julgar essa pilha, sem dizer de qual sistema veio cada trecho.

Use **dois revisores** numa parte dos casos. Onde eles discordam, a regra de julgamento está confusa. A medida da concordância está em [juiz e revisão humana](/conceitos/juiz-llm-e-ragas).

## Análise pareada

Dois sistemas, as mesmas perguntas. Não compare só as médias: olhe a **diferença em cada pergunta**. O [bootstrap](/conceitos/amostragem-e-bootstrap) sorteia as perguntas de novo, milhares de vezes, e mostra quanto essa diferença balança.

```py protocolo.py
outro = Codificador("minilm")
notas_outro = outro(consultas, pergunta=True) @ outro(TEXTOS).T
a = por_pergunta(0.0)
b = np.array([rr([IDS[i] for i in np.argsort(-n, kind="stable")], p["evidencias"])
              for n, p in zip(notas_outro, COM_RESPOSTA)])
d = a - b
print(f"e5 {a.mean():.3f} | minilm {b.mean():.3f} | diferença {d.mean():.3f}")
print(f"e5 melhor em {(d > 0).sum()}, pior em {(d < 0).sum()}, igual em {(d == 0).sum()}")
r = np.random.default_rng(57)
sorteios = d[r.integers(len(d), size=(10_000, len(d)))].mean(axis=1)
print("intervalo de 95%:", np.percentile(sorteios, [2.5, 97.5]).round(3))
```

```text
e5 0.932 | minilm 0.816 | diferença 0.116
e5 melhor em 8, pior em 1, igual em 25
intervalo de 95%: [0.027 0.217]
```

Se o intervalo inclui zero, a diferença pode ser sorte daquelas perguntas. Se não inclui, há um sinal, ainda limitado a **este** conjunto.

## Por idioma, tema e cliente

A média esconde quem perdeu. Quebre o resultado antes de decidir:

```py protocolo.py
def quebrar(chave):
    for valor in sorted({chave(p) for p in COM_RESPOSTA}):
        sel = np.array([chave(p) == valor for p in COM_RESPOSTA])
        print(
            f"   {valor:<10} n={sel.sum():>2}  e5 {a[sel].mean():.2f}  minilm {b[sel].mean():.2f}"
        )

print("idioma")
quebrar(lambda p: p["idioma"])
print("tipo")
quebrar(lambda p: p["tipo"])
```

```text
idioma
   en         n= 4  e5 1.00  minilm 1.00
   pt         n=30  e5 0.92  minilm 0.79
tipo
   multi      n= 4  e5 1.00  minilm 0.76
   nome       n= 6  e5 1.00  minilm 0.89
   parafrase  n=15  e5 0.88  minilm 0.77
   sigla      n= 9  e5 0.94  minilm 0.86
```

Com `n=4`, uma pergunta muda tudo. Use o grupo pequeno para **levantar suspeita**, e não para bater o martelo.

Com vários **clientes**, a média geral é dominada pelo maior. Calcule também a média **das médias** de cada um:

```py protocolo.py
acertos = {
    "cliente grande": [1] * 170 + [0] * 10,
    "cliente pequeno": [1] * 8 + [0] * 12,
}  # inventado
todas = sum(acertos.values(), [])
print(
    f"por pergunta: {np.mean(todas):.2f} | por cliente: {np.mean([np.mean(v) for v in acertos.values()]):.2f}",
    {k: round(float(np.mean(v)), 2) for k, v in acertos.items()},
)
```

```text
por pergunta: 0.89 | por cliente: 0.67 {'cliente grande': 0.94, 'cliente pequeno': 0.4}
```

> [!sim] Escreva antes
>
> “Troco de modelo se o MRR no teste subir, com o intervalo acima de zero, e nenhum idioma piorar.” Uma frase evita uma semana de discussão.

> [!nao] Testar trinta variações e contar a melhor
>
> Entre trinta, alguma ganha por sorte. Diga quantas você tentou.

> [!atencao] Mesmo acervo, mesma data
>
> Se um sistema foi medido ontem e o outro hoje, depois de vinte documentos novos, a comparação não vale. Congele a versão do acervo junto com as perguntas.
