> [!definicao]
>
> O **Amazon Comprehend** lê um texto e devolve etiquetas: o tom é **negativo**, aqui há um **lugar**, ali uma **data**, o idioma é português. Ele não conversa nem escreve. Responde sempre com as mesmas opções e um número de confiança.

> [!analogia] A triagem do correio do prédio
>
> As cartas da caixa de sugestões chegam aos montes. O zelador não responde a nenhuma: passa os olhos e **separa em pilhas**: elogio, reclamação, pedido. Ele é rápido e põe sempre nas mesmas pilhas. Ironia o engana: "Parabéns pelo elevador, **só** quebrou três vezes" vai para os elogios.

```animacao
triagem-da-caixa-de-sugestoes-aws
```

## O que há, e em que língua

| Recurso | Português? |
|---|---|
| Sentimento do texto todo | sim |
| Entidades: pessoa, lugar, data, quantia | sim |
| Frases importantes | sim |
| Classes de palavra | sim |
| Categorias e entidades suas, treinadas | sim, em texto puro |
| Sentimento por assunto | só inglês |
| **Dados pessoais** | só inglês e espanhol |

A última linha surpreende: para achar CPF e telefone em português, use o filtro de dados sensíveis dos [Guardrails](/conceitos/guardrails-do-bedrock). Outra surpresa: em janeiro de 2027, o Comprehend **não existe em São Paulo**.

## Como uma máquina separa pilhas

Um classificador conta que palavras aparecem em cada pilha e, no texto novo, soma as pistas. Este é dos mais antigos, e cabe em poucas linhas:

```py pilhas.py
import math, re
from collections import Counter
treino = [
  ("elogio", "entrega rápida adorei o queijo"), ("elogio", "fruta fresca e entrega no prazo"),
  ("elogio", "adorei o atendimento"), ("reclamação", "a entrega atrasou e a fruta veio amassada"),
  ("reclamação", "veio errado e ninguém responde"), ("reclamação", "atrasou de novo péssimo"),
]
pilha = {"elogio": Counter(), "reclamação": Counter()}
for nome, texto in treino: pilha[nome].update(re.findall(r"\w+", texto))
todas = set().union(*pilha.values())

def separar(texto):
    pontos = {n: sum(math.log((c[p] + 1) / (c.total() + len(todas))) for p in re.findall(r"\w+", texto.lower()) if p in todas)
              for n, c in pilha.items()}
    maior = max(pontos.values())
    chance = {n: math.exp(v - maior) for n, v in pontos.items()}
    melhor = max(chance, key=chance.get)
    return melhor, chance[melhor] / sum(chance.values())

for t in ("Adorei, fruta fresca!", "Atrasou e veio amassada", "Não adorei", "Adorei esperar três horas", "Vocês vendem pneu?"):
    nome, certeza = separar(t)
    print(f"{t:28} {nome:11} {certeza:.0%}")
```

O resultado:

```text saída
Adorei, fruta fresca!        elogio      88%
Atrasou e veio amassada      reclamação  95%
Não adorei                   elogio      77%
Adorei esperar três horas    elogio      77%
Vocês vendem pneu?           elogio      50%
```

Os dois primeiros estão certos. "Não adorei" e a ironia enganaram. E o pneu, sem nenhuma palavra conhecida, saiu com 50%: **não sei**, disfarçado de resposta. O Comprehend usa modelos muito melhores que este, mas as três situações continuam sendo as difíceis. Nota baixa vai para uma pessoa.

## Chamar

```py sentimento.py
import boto3
c = boto3.client("comprehend", region_name="us-east-1")
r = c.batch_detect_sentiment(LanguageCode="pt", TextList=["Chegou amassado.", "Nota dez!"])
for x in r["ResultList"]:
    print(x["Index"], x["Sentiment"], round(max(x["SentimentScore"].values()), 2))
print("falhas:", r["ErrorList"])
```

(Não executado: o emulador não tem o modelo.) As respostas possíveis são `POSITIVE`, `NEGATIVE`, `NEUTRAL` e `MIXED`. Cada lote leva até 25 textos. Confira o `ErrorList`: a chamada volta com sucesso mesmo quando **alguns** textos falharam. Para muitos arquivos, há trabalhos que leem e gravam no S3.

## Categorias suas

Com exemplos etiquetados, ele treina um classificador próprio: "entrega", "produto", "cobrança". Três conselhos:

1. Tenha número parecido de exemplos por categoria. Pilha pequena demais é ignorada.
2. Use texto **real**, com erro de digitação e tudo.
3. Inclua uma categoria "outros". Sem ela, o pneu vai parar em "produto".

O modelo treinado, para responder na hora, fica num ponto de acesso que cobra **por hora ligada**. Para uma vez por dia, rode em lote.

## O que fechou

Desde o primeiro semestre de 2026, contas novas não têm mais três funções: agrupar textos por tema (*topic modeling*), detectar acontecimentos e classificar pedidos perigosos. A AWS indica o Bedrock para as duas primeiras e os Guardrails para a terceira.

## Comprehend ou Bedrock

```ramos
Qual usar para separar textos?
Sentimento básico, muitos milhões de textos -> Comprehend
Categorias que mudam toda semana -> modelo do Bedrock, mudando só a instrução
Ironia, contexto, resposta com motivo -> modelo do Bedrock
Texto não pode sair de São Paulo -> modelo que rode na região
```

Um modelo pequeno, com [saída estruturada](/conceitos/ferramentas-streaming-e-saida-estruturada-no-bedrock), hoje faz quase tudo do Comprehend, sem treino. Compare os dois com cem textos **seus** e a resposta certa ao lado. O preço do Comprehend é por pedaço de 100 caracteres; veja a página.

> [!atencao] 80% positivo, e daí?
>
> O painel mostrava "80% de satisfação" e todos ficaram contentes. Ninguém viu que os neutros tinham sumido da conta, e que as reclamações de entrega dobraram no mês. Mostre a **quantidade** e o **assunto** das reclamações, e leia dez delas por semana. A etiqueta serve para achar o que ler, e não para deixar de ler.
