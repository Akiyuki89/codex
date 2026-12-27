> [!definicao]
>
> Um **juiz automático** é um modelo que dá nota às respostas de outro. Quando ele é um modelo de linguagem, chama-se ***LLM-as-a-judge***. Ele é rápido e barato perto de uma pessoa, e **também erra**.

> [!analogia] O diapasão
>
> O violão desafina devagar, e o ouvido se acostuma. Por isso existe o **diapasão**: bate, soa o lá verdadeiro, e você compara. O afinador eletrônico é prático, **desde que** alguém o confira contra o diapasão de vez em quando. As notas humanas são o diapasão. O juiz automático é o afinador.

```animacao
diapasao-ml
```

## Revisão humana cega e concordância

**Cega** quer dizer: sem o nome do sistema, em ordem sorteada, com as respostas misturadas. Quem sabe que a B é “a nova” tende a gostar da B.

Duas pessoas avaliam as mesmas respostas. Elas concordam? Contar as iguais engana: se quase tudo está bom, dizer sempre “bom” já concorda muito. O **kappa de Cohen** desconta a sorte: 1 é concordância total, 0 é a que o acaso daria.

```py concordancia.py
from sklearn.metrics import cohen_kappa_score
ana   = [1, 1, 1, 1, 1, 1, 1, 1, 1, 0]
bruno = [1, 1, 1, 1, 1, 1, 1, 1, 0, 1]
iguais = sum(a == b for a, b in zip(ana, bruno)) / 10
print(f"iguais: {iguais:.0%} | kappa: {cohen_kappa_score(ana, bruno):.2f}")
```

```text
iguais: 80% | kappa: -0.11
```

Oito em dez iguais, e kappa **abaixo de zero**: eles nunca concordaram sobre o que é **ruim**. Se as pessoas não se entendem, o problema está na [rubrica](/conceitos/rubrica-de-resposta-gerada). Nenhum juiz automático vai ser melhor que uma regra confusa.

## O juiz, calibrado com exemplos humanos

Vamos construir um juiz de **fidelidade**: dado um trecho, ele sustenta a afirmação? No lugar de um modelo de linguagem, usamos o pequeno [reranker](/conceitos/reranking) local, que dá nota a pares de textos. As notas humanas são 16, escritas para este exemplo:

```py juiz.py
import re
import numpy as np
from sklearn.metrics import cohen_kappa_score
from reordenar import Reordenador

casos = [  # trecho, afirmação, o trecho sustenta? (nota humana)
    ("A troca vale por 7 dias, com o recibo.", "Dá para trocar em até 7 dias.", 1),
    ("A troca vale por 7 dias, com o recibo.", "É preciso levar o recibo.", 1),
    ("A troca vale por 7 dias, com o recibo.", "Dá para trocar em até 10 dias.", 0),
    ("A troca vale por 7 dias, com o recibo.", "A troca não exige recibo.", 0),
    (
        "Cada conta pode fazer 600 chamadas por minuto.",
        "O limite é de 600 chamadas por minuto.",
        1,
    ),
    (
        "Cada conta pode fazer 600 chamadas por minuto.",
        "O limite é de 900 chamadas por minuto.",
        0,
    ),
    ("O chat funciona de segunda a sábado.", "O chat não abre no domingo.", 1),
    ("O chat funciona de segunda a sábado.", "O atendimento por telefone é gratuito.", 0),
    (
        "O backup é feito toda noite, e guardamos 35 dias.",
        "As cópias ficam guardadas por 35 dias.",
        1,
    ),
    (
        "O backup é feito toda noite, e guardamos 35 dias.",
        "O backup é feito de hora em hora.",
        0,
    ),
    ("O Sabiá é gratuito, com 1 loja.", "O plano Sabiá não tem mensalidade.", 1),
    ("O Sabiá é gratuito, com 1 loja.", "O plano Sabiá aceita várias lojas.", 0),
    ("O vale-presente tem validade de 12 meses.", "O vale-presente dura um ano.", 1),
    ("O vale-presente tem validade de 12 meses.", "O vale-presente nunca vence.", 0),
    ("A impressora aceita etiquetas de 40 por 25 mm.", "As etiquetas medem 40 por 25 mm.", 1),
    ("A impressora aceita etiquetas de 40 por 25 mm.", "A impressora imprime em cores.", 0),
]
humano = np.array([h for *_, h in casos])
reordenar = Reordenador()
nota = np.array([float(reordenar(a, [t])[0]) for t, a, _ in casos])

ajuste, prova = np.arange(16) < 8, np.arange(16) >= 8  # calibrar em 8, conferir em 8
corte = max(nota[ajuste], key=lambda c: np.mean((nota[ajuste] >= c) == humano[ajuste]))
juiz = (nota >= corte).astype(int)
print(f"corte escolhido: {corte:.2f}")
for nome, s in (("ajuste", ajuste), ("prova", prova)):
    print(
        f"{nome}: concorda {np.mean(juiz[s] == humano[s]):.0%}, kappa {cohen_kappa_score(humano[s], juiz[s]):.2f}"
    )
```

```text
corte escolhido: 4.16
ajuste: concorda 75%, kappa 0.50
prova: concorda 62%, kappa 0.25
```

E **onde** ele erra? É a parte mais valiosa:

```py juiz.py
print("verdadeiras que ele reprovou:")
for (_, a, h), n in zip(casos, nota):
    if h and n < corte: print(f"   {n:>5.2f} {a}")
print("falsas com as maiores notas:")
for n, a in sorted(((n, a) for (_, a, h), n in zip(casos, nota) if not h), reverse=True)[:3]:
    print(f"   {n:>5.2f} {a}")
```

```text
verdadeiras que ele reprovou:
   -3.60 É preciso levar o recibo.
    1.10 O chat não abre no domingo.
    2.43 As cópias ficam guardadas por 35 dias.
   -3.04 O plano Sabiá não tem mensalidade.
    2.12 O vale-presente dura um ano.
falsas com as maiores notas:
    3.91 O plano Sabiá aceita várias lojas.
    1.43 A troca não exige recibo.
    0.28 O vale-presente nunca vence.
```

Baixar o corte não conserta: há **mentiras com nota maior que verdades**. O padrão aparece. Ele mede se os textos **falam do mesmo assunto**, e não se um **prova** o outro. “O plano Sabiá aceita várias lojas” fala muito de Sabiá e de loja. “O plano Sabiá não tem mensalidade” usa outras palavras para dizer “gratuito”. Um modelo de linguagem grande erra menos aqui e erra **em outros lugares**: pode preferir respostas longas, a que veio primeiro ou a escrita por um modelo da mesma família.

O remédio é o mesmo para qualquer juiz: peça a regra por escrito, dê exemplos humanos, meça a concordância **em casos separados** e refaça a medida quando o juiz mudar de versão.

## Ragas

O [Ragas](https://docs.ragas.io/) é uma biblioteca aberta que reúne medidas prontas para RAG. As principais usam um modelo de linguagem por dentro:

| Medida | Pergunta | Precisa de referência humana? |
| --- | --- | --- |
| *Faithfulness* | As afirmações têm apoio no contexto? | Não |
| *Response relevancy* | A resposta trata da pergunta? | Não |
| *Context precision* | Os trechos úteis vieram no topo? | Depende da variante |
| *Context recall* | O contexto cobre a referência? | Sim |

A *faithfulness* segue a conta da rubrica: quebra a resposta em afirmações, confere cada uma e divide as apoiadas pelo total. O Ragas **não foi executado aqui**, porque precisa de um modelo de linguagem como juiz. Quem usa herda os vícios desse juiz, e a calibração com pessoas continua sendo sua.

## Testes de regressão e custo

Um **teste de regressão** roda o conjunto a cada mudança e **trava** a entrega se a nota cair. Combine a margem antes, porque a nota balança um pouco sozinha:

```py regressao.py
base = {
    "recall@5": 0.94,
    "fidelidade": 0.91,
    "recusa_correta": 0.83,
}  # versão no ar (inventado)
nova = {"recall@5": 0.95, "fidelidade": 0.84, "recusa_correta": 0.83}
MARGEM = 0.03
quedas = {k: round(nova[k] - v, 2) for k, v in base.items() if nova[k] < v - MARGEM}
print("BLOQUEAR" if quedas else "liberar", quedas)

def custo(perguntas, juizes, tokens_entrada, tokens_saida, preco_entrada, preco_saida):
    """preços por milhão de tokens; procure os do seu provedor"""
    return (
        perguntas * juizes * (tokens_entrada * preco_entrada + tokens_saida * preco_saida) / 1e6
    )

print("tokens por rodada:", f"{200 * 3 * (1500 + 200):,}".replace(",", "."))
print("custo com preços de exemplo 1 e 5:", custo(200, 3, 1500, 200, 1, 5))
```

```text
BLOQUEAR {'fidelidade': -0.07}
tokens por rodada: 1.020.000
custo com preços de exemplo 1 e 5: 1.5
```

O recall subiu, e a fidelidade caiu 7 pontos. Olhando só a busca, a mudança passaria.

A conta de custo ajuda a escolher a frequência: um conjunto **pequeno** a cada mudança, o **completo** uma vez por dia e **pessoas** numa amostra por semana.

> [!nao] O modelo corrigindo a si mesmo
>
> O mesmo modelo que escreveu tende a aprovar o próprio estilo. Use outro como juiz, quando puder.

> [!atencao] Guarde o motivo, e não só a nota
>
> Peça ao juiz a afirmação que falhou e o trecho que faltou. Uma nota 0 sem motivo não ajuda a consertar nada, e é o motivo que uma pessoa consegue conferir em dez segundos.
