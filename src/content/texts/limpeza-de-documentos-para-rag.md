> [!definicao]
>
> **Limpar** é deixar no texto só o que uma pessoa leria, **na ordem em que leria**, uma vez só e na versão que ainda vale.

> [!analogia] Catar feijão
>
> Antes da panela, o feijão vai para a mesa. A mão separa as **pedrinhas**, os grãos **quebrados** e os **murchos** do pacote velho que alguém misturou. Leva cinco minutos e ninguém agradece. Só que, sem isso, é na mesa do almoço que alguém morde a pedra.

```animacao
catar-feijao-ml
```

## Ordem de leitura

O PDF diz **onde** está cada linha. Numa folha de duas colunas, ordenar pela altura lê a primeira linha da esquerda, depois a primeira da direita, e sai uma conversa de doido:

```py limpar.py
# (x, y, texto): x cresce para a direita, y cresce para baixo
linhas = [
    (40, 100, "A troca vale por"),   (320, 100, "O reembolso leva"),
    (40, 115, "7 dias, com recibo."), (320, 115, "até 5 dias úteis."),
]
por_altura = sorted(linhas, key=lambda l: (l[1], l[0]))
print("altura: ", " ".join(t for *_, t in por_altura))

MEIO = 300                                          # onde uma coluna acaba
por_coluna = sorted(linhas, key=lambda l: (l[0] > MEIO, l[1]))
print("colunas:", " ".join(t for *_, t in por_coluna))
```

```text
altura:  A troca vale por O reembolso leva 7 dias, com recibo. até 5 dias úteis.
colunas: A troca vale por 7 dias, com recibo. O reembolso leva até 5 dias úteis.
```

Na primeira versão, “o reembolso leva 7 dias”. A frase é lisa, e a informação é falsa. Nenhum modelo tem como perceber. Ferramentas de análise de layout acham o `MEIO` sozinhas. Mesmo assim, confira algumas páginas com os olhos.

## Cabeçalhos repetidos

“Fichário, manual interno” no alto das 80 páginas vira 80 trechos que não dizem nada. O sinal é a **repetição**: linhas do topo ou do pé que aparecem em quase todas as páginas, ignorando os números.

```py limpar.py
import re
from collections import Counter

paginas = [
    "Fichário | Manual interno\nA troca vale por 7 dias.\nO recibo é obriga-\ntório.\nPágina 1 de 3",
    "Fichário | Manual interno\nPara trocar:\n• leve a carta\n• mostre o\nrecibo\nPágina 2 de 3",
    "Fichário | Manual interno\nDúvidas? Fale com o gerente.\nPágina 3 de 3",
]
molde = lambda l: re.sub(r"\d+", "#", l)  # "Página 2 de 3" -> "Página # de #"
bordas = Counter(molde(l) for p in paginas for l in (p.split("\n")[0], p.split("\n")[-1]))
moldura = {l for l, n in bordas.items() if n / len(paginas) >= 0.8}
print("moldura:", moldura)
limpas = ["\n".join(l for l in p.split("\n") if molde(l) not in moldura) for p in paginas]
```

```text
moldura: {'Fichário | Manual interno', 'Página # de #'}
```

Só as **bordas** entram na conta. Uma frase que se repete no meio das páginas pode ser um aviso importante.

## Listas e tabelas

O extrator quebra a linha onde o papel acabou. Três remendos resolvem a maioria dos casos: juntar a palavra partida por hífen, juntar a continuação de um item e **levar a frase de abertura para cada item**.

```py limpar.py
def remendar(texto):
    texto = re.sub(r"(\w)-\n(\w)", r"\1\2", texto)  # obriga-\ntório
    texto = re.sub(r"\n(?=[a-zà-ú])", " ", texto)  # linha que continua a anterior
    saida, abertura = [], ""
    for l in texto.split("\n"):
        if l.endswith(":"):
            abertura = l
        elif l.startswith("• "):
            saida.append(f"{abertura} {l[2:]}".strip())
        else:
            abertura = ""
            saida.append(l)
    return saida

for p in limpas:
    print(remendar(p))
```

```text
['A troca vale por 7 dias.', 'O recibo é obrigatório.']
['Para trocar: leve a carta', 'Para trocar: mostre o recibo']
['Dúvidas? Fale com o gerente.']
```

“Para trocar: mostre o recibo” se entende sozinho. “• mostre o” não. Com tabelas vale a mesma ideia: repita o **nome da coluna** em cada linha.

O remendo do hífen tem um preço: “guarda-\nchuva” perderia o hífen que era dela. Em textos cheios de palavras compostas, confira num dicionário antes de juntar.

## Duplicatas e conteúdo obsoleto

Cópia idêntica se acha por ***hash***, uma impressão digital do texto. Cópia **quase** igual pede outra conta: quantas sequências de três palavras os dois textos têm em comum, dividido pelo total. É a semelhança de **Jaccard**.

```py limpar.py
import hashlib
from datetime import date

docs = [
    (
        "troca-2024",
        date(2024, 1, 10),
        "A troca pode ser feita em até 15 dias com o recibo da loja.",
    ),
    (
        "troca-2026",
        date(2026, 3, 2),
        "A troca pode ser feita em até 7 dias com o recibo da loja.",
    ),
    (
        "troca-copia",
        date(2026, 5, 9),
        "A troca pode ser feita em até 7 dias  com o RECIBO da loja.",
    ),
    ("pix", date(2026, 2, 1), "O código do Pix vale por dez minutos no caixa."),
]
padrao = lambda t: " ".join(re.findall(r"\w+", t.lower()))
digital = lambda t: hashlib.sha256(padrao(t).encode()).hexdigest()[:8]

def trincas(t):
    p = padrao(t).split()
    return {tuple(p[i : i + 3]) for i in range(len(p) - 2)}

def jaccard(a, b):
    return len(trincas(a) & trincas(b)) / len(trincas(a) | trincas(b))

for i, (na, _, a) in enumerate(docs):
    for nb, _, b in docs[i + 1 :]:
        if digital(a) == digital(b):
            print("iguais:  ", na, nb)
        elif jaccard(a, b) > 0.4:
            print("parecidos:", na, nb, round(jaccard(a, b), 2))
```

```text
parecidos: troca-2024 troca-2026 0.6
parecidos: troca-2024 troca-copia 0.6
iguais:   troca-2026 troca-copia
```

Os iguais: fique com um e guarde o endereço dos dois. Os **parecidos** são o caso perigoso. Um diz 15 dias, o outro diz 7, e só a **data** ou um dono do assunto desempata. Não apague o antigo por conta própria: marque como **vencido** e tire da busca comum.

> [!sim] Compare antes e depois
>
> Guarde o texto bruto ao lado do limpo e leia dez pares a cada mudança de regra.

> [!nao] Limpar demais
>
> Tirar acentos, números e pontuação do texto exibido estraga a citação. Faça isso só na cópia usada para comparar.

> [!atencao] Repetido custa vaga
>
> Se o mesmo parágrafo existe em 5 páginas e você busca o top 5, as cinco vagas podem ir para **a mesma frase**. O usuário vê uma resposta pobre, e o defeito parece ser do modelo.
