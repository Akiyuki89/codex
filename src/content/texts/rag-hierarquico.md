> [!definicao]
>
> No **RAG hierárquico**, o documento é guardado em **tamanhos diferentes**, ligados entre si: resumo, seção e frase. A busca acontece em um tamanho, e a leitura, em outro.

> [!analogia] As bonecas russas
>
> A menor boneca é fácil de carregar no bolso, mas não conta a história toda. Ela cabe dentro de uma maior, que cabe dentro de outra. Achou a pequena? Você sabe **de qual caixa ela saiu**, e pode pegar a maior quando precisar do conjunto. A frase é a boneca pequena. A seção é a do meio. O manual é a grande.

```animacao
bonecas-russas-ml
```

## Guardar os tamanhos ligados

Já vimos [a ideia de pai e filho](/conceitos/chunks-com-estrutura). Aqui ela ganha as peças que faltavam. O manual é inventado, de uma empresa de entregas:

```text manual.txt
# Entrega na porta
Toque a campainha e espere dois minutos. Peça o nome de quem recebeu. Tire uma foto do pacote na porta.
# Ninguém em casa
Deixe o aviso azul na caixa de correio. O pacote pode ficar com um vizinho que aceite. Anote o nome e o apartamento dele. Remédio e bebida nunca ficam com vizinho. Nesses casos, o pacote volta para a base.
# Pacote danificado
Não entregue caixa molhada ou rasgada. Fotografe os seis lados. A base decide se troca ou devolve.
# Endereço errado
Ligue para o cliente antes de sair do local. Se ele não atender, espere cinco minutos. Mudança de cidade exige um pedido novo.
```

```py hierarquia.py
import re
from vetores import Codificador              # o arquivo de "codificar textos em lote"

pais, filhos = [], []                        # filho = (número do pai, posição, frase)
for bloco in open("manual.txt", encoding="utf-8").read().split("# ")[1:]:
    titulo, corpo = bloco.strip().split("\n", 1)
    frases = re.split(r"(?<=\.) ", corpo)
    filhos += [(len(pais), n, f) for n, f in enumerate(frases)]
    pais.append((titulo, frases))

cod = Codificador("e5")
vetores = cod([f for _, _, f in filhos])
print(len(pais), "pais,", len(filhos), "filhos")
```

```text
4 pais, 14 filhos
```

O `Codificador` está em [codificar textos em lote](/conceitos/codificar-textos-em-lote).

## Recuperação pai–filho

```py hierarquia.py
def achar_filhos(pergunta, k=4):
    notas = vetores @ cod([pergunta], pergunta=True)[0]
    return [filhos[i] for i in (-notas).argsort()[:k]]

def entregar_pais(achados, limite=60):  # limite em palavras
    saida, gasto = [], 0
    for p in dict.fromkeys(p for p, _, _ in achados):  # cada pai uma vez, na ordem da nota
        tamanho = sum(len(f.split()) for f in pais[p][1])
        if gasto + tamanho <= limite:
            saida.append(p)
            gasto += tamanho
    return saida, gasto

achados = achar_filhos("posso deixar o pacote com o vizinho?")
for p, n, frase in achados:
    print(f"pai {p}, frase {n}: {frase}")
print("pais entregues:", *entregar_pais(achados))
```

```text
pai 1, frase 1: O pacote pode ficar com um vizinho que aceite.
pai 0, frase 2: Tire uma foto do pacote na porta.
pai 1, frase 3: Remédio e bebida nunca ficam com vizinho.
pai 1, frase 4: Nesses casos, o pacote volta para a base.
pais entregues: [1, 0] 59
```

A primeira frase, sozinha, responde “pode”. É uma resposta **perigosa**: falta a regra do remédio. Entregando o pai, a exceção vem junto. Dois cuidados estão no código:

- **Sem repetir.** Dois filhos do mesmo pai viram uma entrega só.
- **Com limite.** O pai que estoura o [orçamento](/conceitos/orcamento-de-contexto) fica de fora. Se o pai fosse o manual todo, a hierarquia não serviria para nada.

## Expansão para trechos vizinhos

Às vezes não há seção, só texto corrido. Então se entrega a frase achada e as que estão **ao lado**:

```py hierarquia.py
def com_vizinhos(filho, janela):
    p, n, _ = filho
    return " ".join(pais[p][1][max(0, n - janela) : n + janela + 1])  # nunca sai do pai

for janela in (0, 1, 2):
    texto = com_vizinhos(achados[0], janela)
    print(
        f"janela {janela}: {len(texto.split()):>2} palavras | tem a exceção? {'Remédio' in texto}"
    )
```

```text
janela 0:  9 palavras | tem a exceção? False
janela 1: 24 palavras | tem a exceção? False
janela 2: 31 palavras | tem a exceção? True
```

Com um vizinho de cada lado, a exceção ficou **uma frase depois** do corte. A janela é um número a [medir](/conceitos/metricas-de-busca), e não um palpite.

| Entrega | Bom quando | Risco |
| --- | --- | --- |
| Só o filho | Fatos soltos: preço, código, data | Perder a exceção |
| Filho e vizinhos | Texto corrido, sem títulos | Parar cedo demais |
| Pai inteiro | Seções curtas e bem divididas | Encher o contexto |

## Resumos por níveis

“Do que trata este manual?” não está em frase nenhuma. Para perguntas largas, guarda-se um **resumo** de cada seção e outro do conjunto. Aqui eles foram escritos à mão. Em produção, um modelo de linguagem escreve, e alguém confere uma amostra.

```py hierarquia.py
import hashlib

marca = lambda ps: hashlib.sha256(
    " ".join(f for p in ps for f in pais[p][1]).encode()
).hexdigest()[:8]
niveis = [
    (
        "manual",
        "Guia do entregador: o que fazer na entrega comum e em cada problema.",
        [0, 1, 2, 3],
    ),
    ("seção", "Passos de uma entrega sem problemas.", [0]),
    ("seção", "Opções quando o cliente não está em casa.", [1]),
    ("seção", "Como agir com caixa estragada.", [2]),
    ("seção", "Como agir quando o endereço não confere.", [3]),
]
resumos = [{"nivel": n, "texto": t, "fontes": f, "marca": marca(f)} for n, t, f in niveis]
v_resumos = cod([r["texto"] for r in resumos])
for q in ("do que trata este guia?", "o cliente não está, e agora?"):
    r = resumos[int((v_resumos @ cod([q], pergunta=True)[0]).argmax())]
    print(q, "->", r["nivel"], "| ler e citar:", [pais[p][0] for p in r["fontes"]])
```

```text
do que trata este guia? -> manual | ler e citar: ['Entrega na porta', 'Ninguém em casa', 'Pacote danificado', 'Endereço errado']
o cliente não está, e agora? -> seção | ler e citar: ['Ninguém em casa']
```

O campo `fontes` é a **ligação à fonte**. O resumo é uma placa na estrada: ele diz para onde ir. Quem entra na [citação](/conceitos/citacoes-e-fundamentacao) é a seção original.

E a `marca`? Ela conta quando o resumo envelheceu:

```py hierarquia.py
pais[1][1][1] = "O pacote não pode mais ficar com vizinho."
for r in resumos:
    if r["marca"] != marca(r["fontes"]): print("refazer:", r["nivel"], "|", r["texto"])
```

```text
refazer: manual | Guia do entregador: o que fazer na entrega comum e em cada problema.
refazer: seção | Opções quando o cliente não está em casa.
```

Mudou **uma frase**, e dois níveis precisam ser refeitos. A mudança sobe até o topo. É o custo escondido desta arquitetura.

> [!atencao] Citar o resumo como prova
>
> O resumo foi escrito por alguém, ou por um modelo, e pode ter perdido o “nunca”. Use-o para **achar**. Na hora de responder, desça até o texto original.

O próximo passo é ligar documentos **diferentes**: [grafos no RAG](/conceitos/graphrag).
