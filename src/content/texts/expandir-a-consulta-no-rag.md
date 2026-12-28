> [!definicao]
>
> **Expandir** a consulta é buscar com um texto **melhor** que a frase original, ou com **mais de um**. Quem escreve esses textos costuma ser um modelo de linguagem. A busca continua a mesma.

> [!analogia] O retrato falado
>
> A testemunha não tem uma foto. Ela descreve, e o desenhista faz um **retrato**. A polícia procura por alguém **parecido com o desenho**. Três testemunhas dão três desenhos, e quem aparece em todos é bom suspeito. E há o risco: se a testemunha **inventou** o bigode, a busca inteira vai atrás de bigodes.

```animacao
retrato-falado-ml
```

## Reescrita independente do histórico

A frase reescrita precisa funcionar **sozinha**, para alguém que não viu a conversa. O pedido a um modelo seria este:

```text pedido-de-reescrita.txt
Reescreva a última pergunta para que ela se entenda sem a conversa.
Troque pronomes pelos nomes. Não responda. Não acrescente nada novo.

Conversa: "Quais os limites do plano Curió?" / "Até 3 lojas e 10 usuários."
Última pergunta: "E ele inclui a balança postal?"
```

O resultado esperado: “O plano Curió inclui a balança postal?”. As versões reescritas desta página foram **escritas à mão**, no lugar do modelo. As buscas são de verdade, no [acervo](/conceitos/pratica-dois-modelos-de-embedding) da etapa:

```py expandir.py
import numpy as np
from acervo import ACERVO, IDS, TEXTOS
from vetores import Codificador

codificar = Codificador("e5")
V = codificar(TEXTOS)
titulo = {a["id"]: a["titulo"] for a in ACERVO}

def buscar(texto, k=3, pergunta=True):
    notas = V @ codificar([texto], pergunta=pergunta)[0]
    return [IDS[i] for i in np.argsort(-notas)[:k]]

def mostrar(rotulo, ids):
    print(f"{rotulo:<12}", " | ".join(f"{i} {titulo[i]}" for i in ids))

mostrar("crua:", buscar("E ele, tem quantos usuários?"))
mostrar("reescrita:", buscar("Quantos usuários o plano Curió permite?"))
```

```text
crua:        a05 Papéis de usuário | a46 Aplicativo lento | a41 Cópias de segurança
reescrita:   a08 Plano Curió | a07 Plano Sabiá | a34 Conector Juriti
```

## Multi-query e decomposição

**Multi-query** faz a **mesma** pergunta de três ou quatro jeitos e junta as listas com [RRF](/conceitos/reciprocal-rank-fusion). Serve para paráfrase difícil, quando uma só redação pode passar longe:

```py expandir.py
def fundir(listas, k=3):
    pontos = {}
    for lista in listas:
        for lugar, i in enumerate(lista, 1):
            pontos[i] = pontos.get(i, 0) + 1 / (60 + lugar)
    return sorted(pontos, key=lambda i: -pontos[i])[:k]

original = "como baixo a lista das minhas cartas numa planilha?"
versoes = [
    original,
    "exportar acervo de cartas em CSV",
    "salvar relação de cartas em arquivo Excel",
]
mostrar("uma:", buscar(original))
mostrar("três:", fundir([buscar(v, 10) for v in versoes]))
```

```text
uma:         a18 Cartas duplicadas | a07 Plano Sabiá | a05 Papéis de usuário
três:        a18 Cartas duplicadas | a16 Exportar o acervo em CSV | a17 Importar planilha
```

**Decompor** é outra coisa: a pergunta tem **duas partes**, e cada uma mora num documento. Uma busca só tende a trazer trechos do assunto que falou mais alto.

```py expandir.py
dupla = "quem pode dar desconto e quantas raras tem a Mata Atlântica?"
partes = ["quem pode dar desconto?", "quantas cartas raras tem a coleção Mata Atlântica?"]
mostrar("junta:", buscar(dupla, 2))
for p in partes: mostrar("parte:", buscar(p, 1))
```

```text
junta:       a21 Coleção Mata Atlântica | a20 Coleção Aurora Boreal
parte:       a25 Desconto máximo
parte:       a21 Coleção Mata Atlântica
```

Na pergunta junta, as duas vagas foram para **coleções**, e o desconto ficou de fora. Separadas, cada parte achou o seu texto. Quando os dois assuntos pesam igual, a busca única às vezes traz os dois. Não dá para contar com isso.

| | Multi-query | Decomposição |
| --- | --- | --- |
| A pergunta | É uma, dita de vários jeitos | São várias, dentro de uma |
| As listas | Se **fundem** | Ficam **separadas**, uma vaga para cada |

## HyDE: buscar com a resposta imaginada

Perguntas e textos têm jeitos diferentes. O **HyDE** (*Hypothetical Document Embeddings*) pede ao modelo que **invente** um trecho de resposta e busca com o vetor dele. O conteúdo pode estar errado: o que se aproveita é a **forma**.

```py expandir.py
pergunta = "perdi o celular do 2FA"
boa = "Use um dos códigos de reserva que você guardou ao ativar o aplicativo autenticador."
desviada = "Ligue para a operadora, peça o bloqueio do chip e registre um boletim de ocorrência."
mostrar("pergunta:", buscar(pergunta))
mostrar("HyDE bom:", buscar(boa, pergunta=False))
mostrar("desviado:", buscar(desviada, pergunta=False))
```

```text
pergunta:    a46 Aplicativo lento | a03 Verificação em duas etapas (2FA) | a44 Modo escuro
HyDE bom:    a03 Verificação em duas etapas (2FA) | a19 Reservar uma carta | a46 Aplicativo lento
desviado:    a46 Aplicativo lento | a26 Fechar o caixa | a42 Horário de atendimento
```

O trecho imaginado no assunto certo levou o texto do 2FA ao primeiro lugar. O outro também é um conselho sensato, só que de **outro assunto**, e o texto certo sumiu da lista. Isso é o **desvio semântico**: a resposta inventada **substituiu** a pergunta. O risco cresce com nomes internos, que o modelo nunca viu: ele vai imaginar o que é um “Juriti”, e provavelmente será um pássaro.

Uma proteção barata: **sempre** inclua a pergunta original entre as buscas.

> [!sim] Expanda só quando precisa
>
> Se a primeira busca já veio boa, pare. Cada versão a mais é uma chamada ao modelo e uma ida ao índice.

> [!nao] Reescrita criativa
>
> “Curió” virar “Curió Premium” muda a pergunta. Confira se os nomes e números do original continuam lá.

> [!atencao] Guarde as duas frases
>
> Registre a pergunta **original** e a **reescrita**. A busca usa a segunda. A resposta final deve voltar à primeira, ou a pessoa recebe uma ótima resposta para algo que não perguntou.
