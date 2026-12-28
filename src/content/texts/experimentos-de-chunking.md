> [!definicao]
>
> Um **experimento de chunking** compara jeitos de cortar **com a mesma régua**. A régua é um conjunto de perguntas com a **evidência** marcada: o ponto do documento original onde está a resposta.

> [!analogia] As telhas do telhado
>
> Cada telha cobre um pedaço da de baixo. Sem essa **sobra**, a chuva entra na emenda. Com sobra demais, você compra o dobro de telhas para cobrir a mesma casa. E a goteira se procura **no chão da sala**, num ponto fixo, não na telha: assim dá para trocar o telhado inteiro e testar no mesmo lugar.

```animacao
telhas-sobrepostas-ml
```

## Sobreposição, redundância e custo

***Overlap*** é quanto cada janela repete do final da anterior. Aqui, as posições são letras, para a conta caber na cabeça:

```py experimento.py
def janelas(tamanho_texto, tamanho, sobra):
    passo = tamanho - sobra
    return [(a, min(a + tamanho, tamanho_texto))
            for a in range(0, max(1, tamanho_texto - sobra), passo)]

for sobra in (0, 20, 50, 80):
    j = janelas(1000, 100, sobra)
    guardado = sum(b - a for a, b in j)
    print(f"sobra {sobra:>2}: {len(j):>2} pedaços, guarda {guardado / 1000:.2f} vez o texto")
```

```text
sobra  0: 10 pedaços, guarda 1.00 vez o texto
sobra 20: 13 pedaços, guarda 1.24 vez o texto
sobra 50: 19 pedaços, guarda 1.90 vez o texto
sobra 80: 46 pedaços, guarda 4.60 vez o texto
```

Com metade de sobra, o índice quase **dobra**: mais vetores para calcular, guardar e comparar. E há um custo escondido: os vizinhos se parecem tanto que ocupam duas vagas do top K com o mesmo assunto.

O que se compra com isso? Proteção na **emenda**:

```py experimento.py
def cobre(janela, evidencia):
    return janela[0] <= evidencia[0] and evidencia[1] <= janela[1]

evidencia = (190, 215)                       # a frase está em cima do corte em 200
for sobra in (0, 20, 50):
    quem = [j for j in janelas(1000, 100, sobra) if cobre(j, evidencia)]
    print(f"sobra {sobra:>2}: frase inteira em", quem or "nenhum pedaço")
```

```text
sobra  0: frase inteira em nenhum pedaço
sobra 20: frase inteira em [(160, 260)]
sobra 50: frase inteira em [(150, 250)]
```

Uma frase cabe inteira em algum pedaço sempre que a sobra é **maior ou igual ao tamanho dela**. A sobra de 20 funcionou aqui por sorte: a frase tem 25 letras, e outro corte poderia parti-la. Isso dá um ponto de partida que não é mágica: sobra do tamanho de uma ou duas frases do seu texto.

Se você corta por seção ou parágrafo, não há frase partida. A sobra pode ser **zero**.

## Mínimos e máximos

O corte por estrutura tem outro defeito: tamanhos muito diferentes. Uma seção com “Em breve.” vira um pedaço de duas palavras, e um capítulo sem subtítulos vira um monstro.

```py experimento.py
import re

def ajustar(partes, minimo, maximo):
    saida = []
    for p in partes:
        if len(p) > maximo:  # grande: corta em frases
            atual = ""
            for f in re.split(r"(?<=\.)\s", p):
                if atual and len(atual) + len(f) + 1 > maximo:
                    saida.append(atual)
                    atual = f
                else:
                    atual = (atual + " " + f).strip()
            saida.append(atual)
        elif saida and len(p) < minimo and len(saida[-1]) + len(p) < maximo:
            saida[-1] += " " + p  # migalha: gruda no anterior
        else:
            saida.append(p)
    return saida

partes = [
    "A reserva segura a carta por 48 horas.",
    "Em breve.",
    "O frete sai pelo peso. A balança usa cabo USB. A etiqueta mede 40 por 25 milímetros. "
    "O teste fica em Dispositivos.",
]
for p in ajustar(partes, minimo=20, maximo=60):
    print(len(p), p)
```

```text
48 A reserva segura a carta por 48 horas. Em breve.
46 O frete sai pelo peso. A balança usa cabo USB.
37 A etiqueta mede 40 por 25 milímetros.
29 O teste fica em Dispositivos.
```

O máximo tem um motivo técnico: o que passa do limite do modelo de embedding é **cortado em silêncio**, e o fim do pedaço some da busca. O mínimo tem um motivo prático: “Em breve.” parece um pouco com tudo.

## O rótulo que independe do corte

Aqui mora o erro mais caro. Imagine anotar “a resposta está no **pedaço 7**”. Você muda o tamanho, e o pedaço 7 agora é outro texto. O gabarito morreu.

Anote a **posição no documento original**. Depois, qualquer corte pode ser julgado:

```py experimento.py
documento = ("A loja abre às nove. A troca vale por 7 dias, com o recibo. "
             "O frete sai pelo peso. O reembolso leva 5 dias úteis.")
alvo = "A troca vale por 7 dias, com o recibo."
inicio = documento.index(alvo)
gabarito = {"até quando posso trocar?": (inicio, inicio + len(alvo))}
print(gabarito)

def coberto(pedacos, evidencia):
    """Que parte da evidência está nos pedaços recuperados?"""
    a, b = evidencia
    letras = {i for x, y in pedacos for i in range(max(a, x), min(b, y))}
    return len(letras) / (b - a)

for nome, pedacos in {"janela de 40": janelas(len(documento), 40, 0),
                      "janela de 60": janelas(len(documento), 60, 0)}.items():
    ev = gabarito["até quando posso trocar?"]
    melhor = max(pedacos, key=lambda p: coberto([p], ev))
    print(nome, "| melhor pedaço cobre", f"{coberto([melhor], ev):.0%}")
```

```text
{'até quando posso trocar?': (21, 59)}
janela de 40 | melhor pedaço cobre 50%
janela de 60 | melhor pedaço cobre 100%
```

A mesma anotação julgou os dois cortes. O `coberto` também aceita **vários** pedaços de uma vez, porque duas metades da frase em pedaços diferentes ainda entregam a frase.

> [!sim] Fixe o orçamento, não o K
>
> Cinco pedaços de 512 tokens levam o dobro de texto de cinco de 256. Compare com o **mesmo total de tokens** no contexto, ou o maior sempre parecerá melhor.

> [!nao] Copiar o número de um artigo
>
> “512 com 10% de sobra” funcionou no acervo de alguém. O seu tem outras frases, outro idioma e outras perguntas.

> [!atencao] Guarde a versão do documento no gabarito
>
> A posição 21 a 59 vale para **aquele** texto. Se o documento mudar, os offsets mudam. Guarde também a frase da evidência: com ela, um programa acha a nova posição ou avisa que a frase sumiu.
