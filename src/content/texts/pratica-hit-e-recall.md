> [!definicao]
>
> Nesta prática, você monta **um** caso em que duas métricas corretas discordam e explica por quê. Depois, mostra o que isso faz com a **resposta**.

> [!analogia] A banda de três
>
> O show anuncia um trio. No palco, só aparece o **baterista**. O organizador anota: “a banda veio” (**hit**: 1). O público anota: “veio um de três” (**recall**: 1/3). Ninguém mentiu. Só que ninguém ouviu a melodia.

```animacao
banda-de-tres-ml
```

## O desafio

Use uma consulta com **três fontes relevantes** e apenas **uma** recuperada no top 5. Demonstre os dois valores.

## Passo 1: o caso, na mão

A pergunta é “quais cartas **não** têm troca?”. As exceções estão em três documentos.

```py hit_recall.py
relevantes = {"excecao-autografadas": "Cartas autografadas não têm troca.",
              "excecao-promocao": "Itens de promoção não têm troca.",
              "excecao-encomenda": "Cartas sob encomenda não têm troca."}
top5 = ["troca-prazo", "excecao-autografadas", "troca-recibo", "frete", "reserva"]

achados = [d for d in top5 if d in relevantes]
hit5 = 1 if achados else 0
recall5 = len(achados) / len(relevantes)
print("achados:", achados)
print("Hit@5 =", hit5)
print(f"Recall@5 = {len(achados)}/{len(relevantes)} = {recall5:.3f}")
```

```text
achados: ['excecao-autografadas']
Hit@5 = 1
Recall@5 = 1/3 = 0.333
```

Uma linha de cada separa as duas. O hit pergunta “**algum**?” e joga fora a quantidade. O recall divide pelo **total de relevantes**, inclusive os que não vieram.

## Passo 2: o que chega à pessoa

```py hit_recall.py
def responder(ids):
    return "Não têm troca: " + " ".join(relevantes[i] for i in ids if i in relevantes)

print(responder(top5))
print("faltou avisar:", [i for i in relevantes if i not in top5])
```

```text
Não têm troca: Cartas autografadas não têm troca.
faltou avisar: ['excecao-promocao', 'excecao-encomenda']
```

A resposta é verdadeira, tem fonte e **engana**. Quem comprou na promoção lê, não se vê na lista e conclui que pode trocar. Nenhuma frase está errada: o erro é o que **não** foi dito.

## Passo 3: cem perguntas assim

Agora, a média. Dois sistemas imaginários respondem a 100 perguntas, cada uma com três fontes:

```py hit_recall.py
import random

r = random.Random(57)

def sistema(quantos_vieram):  # lista com quantas das 3 fontes vieram em cada pergunta
    return [quantos_vieram(i) for i in range(100)]

um_sempre = sistema(lambda i: 1)  # sempre exatamente uma
tudo_ou_nada = sistema(lambda i: 3 if r.random() < 0.8 else 0)  # três ou nenhuma
for nome, vieram in (("uma sempre", um_sempre), ("tudo ou nada", tudo_ou_nada)):
    print(
        f"{nome:<13} Hit@5 {sum(v > 0 for v in vieram) / 100:.2f} | Recall@5 {sum(vieram) / 300:.2f}"
        f" | respostas completas {sum(v == 3 for v in vieram)}"
    )
```

```text
uma sempre    Hit@5 1.00 | Recall@5 0.33 | respostas completas 0
tudo ou nada  Hit@5 0.81 | Recall@5 0.81 | respostas completas 81
```

## O que concluir

- O primeiro sistema tem o **melhor hit possível** e **nenhuma** resposta completa. O segundo perde no hit e entrega muito mais.
- Se a pergunta se resolve com **uma** fonte, como “qual o prazo?”, o hit é a métrica certa, e mais simples.
- Se ela pede **todas** (“quais”, “liste”, “compare”), use recall. Marque no conjunto de avaliação quais perguntas são desse tipo.
- Mostrar os dois números lado a lado custa uma coluna. Distância grande entre eles é sinal de resposta pela metade.

## Limitação

O recall depende de o gabarito estar **completo**. Se houver uma quarta exceção que ninguém anotou, o valor verdadeiro seria 1/4, e nenhuma conta avisa. Os dois sistemas do passo 3 são inventados para mostrar a ideia. Sistemas reais ficam no meio.

## Vá além

1. Aumente o K para 10 e suponha que as outras duas fontes estão no 7º e no 9º lugar. O que muda, e quanto contexto a mais isso custa?
2. Calcule a Precision@5 do caso. Ela ajuda a decidir alguma coisa aqui?
3. Mude a resposta do passo 2 para avisar que a lista pode estar incompleta. Quando o sistema teria como saber disso?
