> [!definicao]
>
> O **orçamento de contexto** é a divisão da **janela** do modelo, o total de [tokens](/conceitos/custo-em-tokens) que ele processa de uma vez, entre tudo o que precisa caber: regras, pergunta, trechos e resposta.

> [!analogia] A mesinha do avião
>
> Ela é pequena e não estica. Você quer o notebook, o caderno e o lanche. Só que a comissária ainda vai trazer a **bebida**, e o espaço dela precisa ficar livre **desde já**. Então, o caderno sai, o lanche fica fechado num canto e o que você mais usa fica **bem à sua frente**, e não embaixo do guardanapo.

```animacao
mesinha-do-aviao-ml
```

## Reserva de entrada, instruções e saída

Comece pelo fim: quanto a **resposta** pode ocupar? Depois, as instruções e a pergunta, que têm tamanho conhecido. O resto é dos trechos.

```py orcamento.py
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer

tok = Tokenizer.from_file(
    hf_hub_download(
        "intfloat/multilingual-e5-small",
        "tokenizer.json",
        revision="614241f622f53c4eeff9890bdc4f31cfecc418b3",
    )
)
tok.no_truncation()

def tokens(texto):
    return len(tok.encode(texto, add_special_tokens=False).ids)

JANELA, SAIDA, FOLGA = 400, 120, 20
instrucoes = (
    "Responda só com os trechos. Cite o identificador entre colchetes. "
    "Se os trechos não bastarem, diga o que faltou."
)
pergunta = "Até quando posso trocar uma carta, e o que preciso levar?"
para_trechos = JANELA - SAIDA - FOLGA - tokens(instrucoes) - tokens(pergunta)
print(
    "instruções:",
    tokens(instrucoes),
    "| pergunta:",
    tokens(pergunta),
    "| trechos:",
    para_trechos,
)
```

```text
instruções: 33 | pergunta: 14 | trechos: 213
```

A janela de 400 é de brinquedo. As de verdade têm milhares de tokens, e a conta é a mesma. A **folga** existe porque cada modelo conta tokens do seu jeito: use o contador **dele**, e não o de outro. Se o sistema guarda a conversa, o histórico também entra na divisão.

Sem reservar a saída, acontece o pior: os trechos ocupam tudo, e a resposta é **cortada no meio da frase**.

## Ordem das evidências

Pesquisadores mediram um efeito que ganhou o nome de ***lost in the middle***: com muitos textos no contexto, vários modelos aproveitam melhor o que está no **começo** e no **fim**. O tamanho do efeito varia de modelo para modelo, então teste no seu. Enquanto isso, uma arrumação barata: o melhor trecho primeiro, o segundo melhor por último, os fracos no meio.

```py orcamento.py
def pontas(ordenados):                    # do melhor para o pior
    return ordenados[::2] + ordenados[1::2][::-1]

print(pontas(["1º", "2º", "3º", "4º", "5º", "6º"]))
```

```text
['1º', '3º', '5º', '6º', '4º', '2º']
```

Uma solução ainda melhor é não ter meio: **três trechos bons** no lugar de quinze.

Trechos vizinhos do **mesmo documento** são exceção. Junte e mantenha na ordem original. Um passo a passo embaralhado confunde qualquer um.

## Compressão extrativa e redundância

Comprimir é fazer caber mais assunto no mesmo espaço. O jeito **extrativo** escolhe frases **inteiras** do original e descarta as outras. Nada é reescrito, e a citação continua valendo.

```py orcamento.py
import re
from vetores import Codificador

codificar = Codificador("e5")

trechos = [
    ("troca#1", "A troca vale por 7 dias. O balcão abre às nove. Leve o recibo e a carta."),
    ("troca#2", "Você tem 7 dias para trocar a carta. Cartas autografadas não têm troca."),
    ("loja#1", "A loja tem estacionamento. O café fica no segundo andar."),
]
frases = [(id_, f) for id_, t in trechos for f in re.split(r"(?<=\.)\s", t)]
V = codificar([f for _, f in frases])
q = codificar([pergunta], pergunta=True)[0]

def comprimir(limite, quase_igual=0.93):
    escolhidas, gasto = [], 0
    for i in sorted(range(len(frases)), key=lambda i: -(V[i] @ q)):
        custo = tokens(frases[i][1]) + 6  # 6 pelo identificador
        if gasto + custo > limite:
            continue
        if any(V[i] @ V[j] > quase_igual for j in escolhidas):
            continue  # já foi dito
        escolhidas.append(i)
        gasto += custo
    return sorted(escolhidas), gasto  # volta à ordem original

print("notas:", [round(float(n), 2) for n in V @ q])
print("antes:", sum(tokens(f) + 6 for _, f in frases), "tokens")
ficam, gasto = comprimir(limite=50)
print("depois:", gasto)
for i in ficam:
    print(f"[{frases[i][0]}] {frases[i][1]}")
```

```text
notas: [0.85, 0.8, 0.88, 0.9, 0.87, 0.81, 0.8]
antes: 96 tokens
depois: 46
[troca#1] Leve o recibo e a carta.
[troca#2] Você tem 7 dias para trocar a carta.
[troca#2] Cartas autografadas não têm troca.
```

A frase repetida sobre os 7 dias entrou **uma vez**, e a loja com café ficou de fora. O jeito **abstrativo**, em que outro modelo resume os trechos, encolhe mais e cobra caro: o resumo pode errar, e a citação passa a apontar para um texto que **ninguém escreveu**.

O limite de semelhança (0,93) foi escolhido olhando este exemplo. Alto demais, deixa repetição. Baixo demais, joga fora a exceção que se parece com a regra.

| Sobrou espaço? | Faça |
| --- | --- |
| Muito | Nada. Contexto vazio não é defeito |
| Pouco | Tire repetidos e trechos fracos |
| Faltou | Comprima, ou responda só uma parte e **diga isso** |

> [!sim] Corte pela nota, e não só pelo espaço
>
> Se o quarto trecho não ajuda, deixe de fora mesmo cabendo. Você paga por ele em cada pergunta.

> [!nao] Cortar o trecho pelo meio para caber
>
> “Cartas autografadas não têm” é pior que nada. Remova frases inteiras ou o trecho inteiro.

> [!atencao] A janela enorme não acaba com o orçamento
>
> Modelos com espaço para livros inteiros existem. Cada token continua custando tempo e dinheiro, e a distração continua possível. O orçamento passa de “o que cabe” para “**o que vale a pena**”.
