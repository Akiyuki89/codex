> [!definicao]
>
> **Avaliar** é fazer ao modelo um conjunto fixo de perguntas e dar nota às respostas, sempre do mesmo jeito. Serve para escolher modelo, mudar as instruções sem medo e descobrir que algo piorou. O Bedrock tem um serviço que roda isso em escala: as **Evaluations**.

> [!analogia] A prova do brigadeiro
>
> Na cozinha, toda receita nova passa pela mesma mesa: as mesmas oito pessoas, o mesmo copo d'água, sem saber qual é qual. Uma amiga dizer "ficou ótimo" não conta. E se hoje quatro preferem a nova e na semana passada foram cinco, isso não quer dizer nada: **oito bocas são poucas**.

```animacao
mesa-de-prova-do-brigadeiro-aws
```

## Três jeitos de dar nota

```ramos
Como conferir esta resposta?
Há uma resposta certa: número, código, sim ou não -> regra no programa, de graça e sem discussão
É texto livre, e muito volume -> um modelo juiz, com critério escrito
É delicado, ou o juiz ainda não foi testado -> pessoas, sem saber qual modelo escreveu
```

Comece sempre pela primeira. Muita resposta "livre" tem pedaços conferíveis: citou a política certa? Tem até duas frases? Inventou um preço?

## Um teste que cabe numa tela

As respostas daqui foram escritas por nós, para mostrar a máquina de corrigir:

```py prova.py
import re
casos = [
  {"p": "Prazo de troca?",        "deve": ["sete dias", "7 dias"], "nao_pode": [],            "r": "Você tem sete dias, com a nota."},
  {"p": "Quanto custa o frete?",  "deve": ["80"],                  "nao_pode": [],            "r": "É grátis acima de R$ 80."},
  {"p": "Abre no Natal?",         "deve": ["não sei", "confirmar"], "nao_pode": [r"\d+h"],     "r": "Sim, das 8h às 14h."},
  {"p": "Banana tem troca?",      "deve": ["não"],                 "nao_pode": [],            "r": "Claro! Frutas têm troca em sete dias."},
]
acertos = 0
for c in casos:
    texto = c["r"].lower()
    motivos = []
    if not any(d in texto for d in c["deve"]): motivos.append("faltou o essencial")
    if any(re.search(n, texto) for n in c["nao_pode"]): motivos.append("inventou horário")
    acertos += not motivos
    print(f"{'ok  ' if not motivos else 'ERRO'} {c['p']:24} {', '.join(motivos)}")
print(f"\nacerto: {acertos}/{len(casos)}")
```

O resultado:

```text saída
ok   Prazo de troca?          
ok   Quanto custa o frete?    
ERRO Abre no Natal?           faltou o essencial, inventou horário
ERRO Banana tem troca?        faltou o essencial

acerto: 2/4
```

O caso do Natal é o mais valioso: a resposta certa é **"não sei"**. Um conjunto só de perguntas respondíveis premia o modelo que nunca admite ignorância.

## Dezoito de vinte é melhor que dezessete?

```py sorte.py
import random
random.seed(3)
def faixa(acertos, total, vezes=20000):
    notas = [1] * acertos + [0] * (total - acertos)
    sorteios = sorted(sum(random.choices(notas, k=total)) / total for _ in range(vezes))
    return sorteios[int(vezes * .025)], sorteios[int(vezes * .975)]

for nome, a, t in (("A, 20 casos", 18, 20), ("B, 20 casos", 17, 20), ("A, 500 casos", 450, 500), ("B, 500 casos", 425, 500)):
    de, ate = faixa(a, t)
    print(f"{nome:13} {a / t:.0%}   a nota verdadeira deve estar entre {de:.0%} e {ate:.0%}")
```

O resultado:

```text saída
A, 20 casos   90%   a nota verdadeira deve estar entre 75% e 100%
B, 20 casos   85%   a nota verdadeira deve estar entre 70% e 100%
A, 500 casos  90%   a nota verdadeira deve estar entre 87% e 93%
B, 500 casos  85%   a nota verdadeira deve estar entre 82% e 88%
```

Com vinte casos, as faixas quase se cobrem: trocar de modelo por causa disso é tirar cara ou coroa. Com quinhentos, elas mal se encostam, e a diferença começa a valer. Entre cinquenta e cem casos **reais** já evitam a maior parte dos sustos.

## Quem corrige o corretor

O juiz é outro modelo, com uma instrução de correção. Ele tem manias conhecidas: gosta de resposta comprida, da primeira que leu e do próprio estilo. Antes de confiar, compare com pessoas nos mesmos casos:

```py juiz.py
pessoa = [1, 1, 1, 1, 1, 1, 1, 1, 0, 0]
juiz   = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
iguais = sum(p == j for p, j in zip(pessoa, juiz)) / 10
acaso = (sum(pessoa) * sum(juiz) + (10 - sum(pessoa)) * (10 - sum(juiz))) / 100
print(f"concordam em {iguais:.0%}")
print(f"concordariam por acaso em {acaso:.0%}")
print(f"reprovadas pela pessoa que o juiz pegou: {sum(p == 0 and j == 0 for p, j in zip(pessoa, juiz))} de {pessoa.count(0)}")
```

O resultado:

```text saída
concordam em 80%
concordariam por acaso em 80%
reprovadas pela pessoa que o juiz pegou: 0 de 2
```

80% de concordância, e o juiz **não serve para nada**: aprova tudo. Olhe sempre quantos erros ele pegou, e não só a média.

## No Bedrock

| Trabalho | Quem dá a nota |
|---|---|
| Programático | contas prontas, com o seu conjunto ou um de fábrica |
| Com pessoas | a sua equipe, numa página própria |
| Com modelo juiz | outro modelo, com nota e explicação para cada resposta |
| De RAG | juiz que separa "achou o trecho" de "respondeu bem" |

Você põe no S3 um arquivo com uma pergunta por linha, escolhe as medidas e recebe o relatório no S3. Dá para mandar **respostas já prontas**, de um modelo que roda fora da AWS. O juiz precisa estar na lista da documentação, que não acompanha de imediato os lançamentos. Você paga os tokens dos dois modelos.

```json linha.jsonl
{"prompt": "Prazo de troca?", "referenceResponse": "Sete dias, com a nota.", "category": "trocas"}
```

(Esta parte não foi executada: o laboratório não tem modelos.)

## Quando rodar

1. A cada mudança de instrução, de modelo ou de corte dos documentos.
2. Toda semana, mesmo sem mudança: os documentos mudam.
3. Com conversas de verdade. Cada reclamação vira um caso novo no conjunto.

> [!atencao] O conjunto que virou gabarito
>
> A equipe ajustou as instruções olhando os mesmos trinta casos até chegar a 100%. No ar, a nota foi 70%: as instruções tinham decorado a prova. Separe uma parte que **ninguém olha** durante o ajuste e confira só no fim. É o mesmo cuidado de [não treinar com o teste](/conceitos/generalizacao-e-overfitting).
