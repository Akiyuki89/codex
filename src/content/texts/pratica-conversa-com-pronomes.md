> [!definicao]
>
> Nesta prática, você testa uma **conversa** de três perguntas. A segunda usa “ele”, e a terceira **muda de assunto**. Para cada uma, registre a **consulta final** e a **fonte esperada**.

> [!analogia] O recado na geladeira
>
> “Ele ligou de novo. Disse que passa amanhã.” Quem escreveu sabia quem era **ele**. Quem lê às dez da noite, não. O encanador? O tio? Um recado bom se entende **sem o dono por perto**: “**O encanador** ligou de novo e passa amanhã”.

```animacao
recado-na-geladeira-ml
```

## O desafio

Compare três jeitos de lidar com o histórico: **ignorar**, **colar tudo** e **reescrever**. Use o [acervo](/conceitos/pratica-dois-modelos-de-embedding) e o [`vetores.py`](/conceitos/codificar-textos-em-lote).

## Passo 1: a conversa e o que se espera

A fonte esperada é anotada **antes** de rodar qualquer coisa.

```py conversa.py
conversa = [   # pergunta, fonte esperada
    ("O que o conector Juriti faz?", "a34"),
    ("E ele roda de quanto em quanto tempo?", "a34"),
    ("E o Tucano, manda as vendas a que horas?", "a35"),
    ("Ele manda para quem?", "a35"),
    ("Mudando de assunto: como funciona o vale-presente?", "a27"),
    ("E ele acaba quando?", "a27"),
]
```

São seis turnos: as três perguntas pedidas e mais três, para o pronome aparecer depois de **cada** troca de assunto.

## Passo 2: três estratégias

A reescrita usa uma regra: troque o pronome pela **última entidade citada** pela pessoa. As entidades vêm de uma lista. Num sistema real, um modelo faria a reescrita, com o mesmo contrato: histórico e pergunta entram, **uma frase** sai.

```py conversa.py
import re
import numpy as np
from acervo import IDS, TEXTOS
from vetores import Codificador

codificar = Codificador("e5")
V = codificar(TEXTOS)

ENTIDADES = {
    "juriti": "o conector Juriti",
    "tucano": "o conector Tucano",
    "curió": "o plano Curió",
    "vale-presente": "o vale-presente",
    "pix": "o Pix",
}

def ultima_entidade(historico):
    for frase in reversed(historico):
        achadas = [
            (frase.lower().rfind(k), nome)
            for k, nome in ENTIDADES.items()
            if k in frase.lower()
        ]
        if achadas:
            return max(achadas)[1]  # a que apareceu por último

def reescrever(historico, frase):
    if any(k in frase.lower() for k in ENTIDADES):
        return frase  # já cita alguém: não mexa
    entidade = ultima_entidade(historico)
    if entidade is None:
        return frase
    return re.sub(
        r"^(E )?ele\b", entidade[0].upper() + entidade[1:], frase, count=1, flags=re.I
    )

ESTRATEGIAS = {
    "ignorar": lambda h, f: f,
    "colar tudo": lambda h, f: " ".join(h + [f]),
    "reescrever": reescrever,
}
historico = []
for frase, _ in conversa:
    print(reescrever(historico, frase))
    historico.append(frase)
```

```text
O que o conector Juriti faz?
O conector Juriti roda de quanto em quanto tempo?
E o Tucano, manda as vendas a que horas?
O conector Tucano manda para quem?
Mudando de assunto: como funciona o vale-presente?
O vale-presente acaba quando?
```

## Passo 3: medir a fonte

```py conversa.py
def buscar(texto):
    notas = V @ codificar([texto], pergunta=True)[0]
    return [IDS[i] for i in np.argsort(-notas)]

registro = {}
for nome, preparar in ESTRATEGIAS.items():
    historico, lugares = [], []
    for frase, esperada in conversa:
        ordem = buscar(preparar(historico, frase))
        lugares.append(ordem.index(esperada) + 1)
        historico.append(frase)
    registro[nome] = lugares
    print(f"{nome:<11} lugar da fonte em cada turno: {lugares}")
```

```text
ignorar     lugar da fonte em cada turno: [1, 19, 1, 6, 1, 12]
colar tudo  lugar da fonte em cada turno: [1, 1, 1, 1, 3, 3]
reescrever  lugar da fonte em cada turno: [1, 1, 1, 1, 1, 1]
```

## O que concluir

- **Ignorar** o histórico funciona quando a frase é completa e desaba nos três turnos com “ele”: a fonte foi parar no 19º, no 6º e no 12º lugar.
- **Colar tudo** resolveu os pronomes do começo e piorou o fim. Depois da troca de assunto, os conectores ainda pesavam na busca, e o vale-presente caiu para 3º. Quanto mais longa a conversa, pior.
- **Reescrever** pôs a fonte em 1º lugar nos seis turnos.
- A tabela mostra o defeito **por turno**. Se o teste olhasse só a resposta final, “o robô se confundiu” seria tudo o que você saberia.

## Limitação

A regra só conhece as entidades da lista e só entende “ele” no começo da frase. “E quanto custa?” não tem pronome nenhum e depende do histórico do mesmo jeito. “O primeiro que você citou” exige olhar também as **respostas**. É aí que um modelo compensa, e a tabela de fontes esperadas continua servindo para julgá-lo.

## Vá além

1. Acrescente “E quanto custa?” depois do turno 1. O que a sua regra deveria fazer?
2. Faça duas entidades aparecerem na mesma frase: “Compare o Juriti e o Tucano. Ele roda de madrugada?”. Reescrever ou [perguntar](/conceitos/interpretar-a-pergunta-no-rag)?
3. Cole na busca só o **último** turno, em vez de todos. Em quais perguntas isso basta?
