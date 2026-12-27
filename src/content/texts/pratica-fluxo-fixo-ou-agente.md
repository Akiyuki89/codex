> [!definicao]
>
> Nesta prática, um **fluxo fixo** e um **agente** diagnosticam os mesmos jobs. Você provoca *timeout* e ferramenta fora do ar, e compara o **custo por tarefa concluída**.

> [!analogia] O eletricista com roteiro e o de improviso
>
> A luz não acende. O primeiro segue a lista: disjuntor, tomada, lâmpada. Rápido e barato, desde que o problema esteja na lista **e** o disjuntor esteja acessível. O segundo observa e decide: a caixa está trancada? Testa pela tomada. Cobra mais por hora, e resolve casos em que o primeiro vai embora.

```animacao
eletricista-com-roteiro-ml
```

## O desafio

Compare um fluxo fixo e um agente para diagnosticar um job fictício. Simule timeout e ferramenta indisponível. Meça custo por tarefa concluída.

## 1. Os jobs e as ferramentas

Cada job falhou por uma de quatro causas. Cada ferramenta mostra uma pista, e algumas causas só aparecem em uma delas. As falhas das ferramentas são sorteadas **junto com o caso**, para que os dois concorrentes enfrentem exatamente as mesmas.

```py laboratorio.py
import random

CAUSAS = ["memória", "credencial", "dado inválido", "dependência fora"]
PISTAS = {  # o que cada ferramenta revela
    "log": {
        "memória": "processo encerrado",
        "credencial": "401",
        "dado inválido": "linha 17 inválida",
        "dependência fora": "conexão recusada",
    },
    "metricas": {"memória": "uso em 100%"},
    "historico": {
        "credencial": "senha trocada ontem",
        "dado inválido": "arquivo novo do fornecedor",
    },
    "rede": {"dependência fora": "destino não responde"},
}
CONCLUI = {
    "uso em 100%": "memória",
    "401": "credencial",
    "senha trocada ontem": "credencial",
    "linha 17 inválida": "dado inválido",
    "arquivo novo do fornecedor": "dado inválido",
    "conexão recusada": "dependência fora",
    "destino não responde": "dependência fora",
}

class Falha(Exception):
    pass

def criar_casos(n, p_timeout, p_fora, semente=66):
    r = random.Random(semente)
    casos = []
    for _ in range(n):
        fora = {f for f in PISTAS if r.random() < p_fora}  # fora do ar durante o caso todo
        lentas = {
            f for f in PISTAS if r.random() < p_timeout
        }  # só a primeira tentativa estoura
        casos.append({"causa": r.choice(CAUSAS), "fora": fora, "lentas": lentas})
    return casos

class Ferramentas:
    def __init__(self, caso):
        self.caso, self.tentou, self.segundos = caso, set(), 0

    def usar(self, nome):
        primeira = nome not in self.tentou
        self.tentou.add(nome)
        if nome in self.caso["fora"]:
            self.segundos += 1
            raise Falha("indisponível")
        if nome in self.caso["lentas"] and primeira:
            self.segundos += 5
            raise Falha("timeout")
        self.segundos += 1
        return PISTAS[nome].get(self.caso["causa"], "nada de anormal")
```

## 2. Os dois concorrentes

O **fluxo** olha sempre o log e as métricas, com uma repetição, e usa o modelo **uma vez**, para redigir. O **agente** é um dublê com uma estratégia razoável: olha o log, e segue pela pista ou pelo que estiver disponível. Cada decisão dele é uma chamada, que relê tudo o que veio antes, e por isso custa cada vez mais.

```py concorrentes.py
from laboratorio import *

def tentar(f, nome, vezes=2):
    for _ in range(vezes):
        try:
            return f.usar(nome)
        except Falha as e:
            erro = str(e)
    return erro

def fluxo(f):
    pistas = [tentar(f, "log"), tentar(f, "metricas")]
    return next((CONCLUI[p] for p in pistas if p in CONCLUI), None), 900  # tokens: uma chamada

def agente(f, max_passos=6):
    tokens, contexto, fila, visto = 0, 600, ["log"], []
    for _ in range(max_passos):
        tokens += contexto
        contexto += 250  # relê tudo e cresce
        if not fila:
            break
        nome = fila.pop(0)
        try:
            pista = f.usar(nome)
        except Falha as e:
            if str(e) == "timeout":
                fila.insert(0, nome)
                continue  # tenta a mesma outra vez
            pista = None
        visto.append(nome)
        if pista in CONCLUI:
            return CONCLUI[pista], tokens + contexto  # mais uma chamada, para responder
        ordem = ["metricas", "historico", "rede"]  # segue investigando
        fila = [x for x in ordem if x not in visto][:1]
    return None, tokens
```

## 3. Três cenários

```py
from concorrentes import *

def medir(nome, funcao, casos):
    certos = tokens = segundos = 0
    for caso in casos:
        f = Ferramentas(caso)
        causa, t = funcao(f)
        certos += causa == caso["causa"]
        tokens += t
        segundos += f.segundos
    return (
        f"  {nome:<7} acertos {certos:>3}/{len(casos)} | tokens por tarefa {tokens / len(casos):>4.0f}"
        f" | por acerto {tokens / certos:>4.0f} | espera {segundos / len(casos):.1f} s"
    )

for titulo, lento, fora in (
    ("tudo funcionando", 0, 0),
    ("30% de timeout", 0.3, 0),
    ("30% de ferramentas fora", 0, 0.3),
):
    casos = criar_casos(400, lento, fora)
    print(titulo)
    print(medir("fluxo", fluxo, casos))
    print(medir("agente", agente, casos))
```

```text
tudo funcionando
  fluxo   acertos 400/400 | tokens por tarefa  900 | por acerto  900 | espera 2.0 s
  agente  acertos 400/400 | tokens por tarefa 1717 | por acerto 1717 | espera 1.2 s
30% de timeout
  fluxo   acertos 400/400 | tokens por tarefa  900 | por acerto  900 | espera 4.8 s
  agente  acertos 400/400 | tokens por tarefa 2152 | por acerto 2152 | espera 3.0 s
30% de ferramentas fora
  fluxo   acertos 302/400 | tokens por tarefa  900 | por acerto 1192 | espera 2.5 s
  agente  acertos 347/400 | tokens por tarefa 2521 | por acerto 2906 | espera 1.8 s
```

## 4. O meio-termo

E se o fluxo cuidar de todos, e só os casos **sem resposta** forem para o agente?

```py
def escalonado(f):
    causa, t = fluxo(f)
    if causa:
        return causa, t
    causa, t2 = agente(f)
    return causa, t + t2

casos = criar_casos(400, 0, 0.3)
print("30% de ferramentas fora")
for nome, funcao in (("fluxo", fluxo), ("agente", agente), ("misto", escalonado)):
    print(medir(nome, funcao, casos))

total = lambda g: [
    sum(x) for x in zip(*((c == k["causa"], t) for k in casos for c, t in [g(Ferramentas(k))]))
]
(a0, t0), (a1, t1) = total(fluxo), total(escalonado)
print(f"cada acerto a mais do misto custou {(t1 - t0) / (a1 - a0):.0f} tokens")
```

```text
30% de ferramentas fora
  fluxo   acertos 302/400 | tokens por tarefa  900 | por acerto 1192 | espera 2.5 s
  agente  acertos 347/400 | tokens por tarefa 2521 | por acerto 2906 | espera 1.8 s
  misto   acertos 347/400 | tokens por tarefa 2140 | por acerto 2466 | espera 3.5 s
cada acerto a mais do misto custou 11018 tokens
```

## O que concluir

- Com tudo no ar, os dois acertaram todos, e o agente gastou quase o **dobro** de tokens. Ali, o agente é só despesa. Ele foi até mais rápido, porque para assim que acha a pista.
- O *timeout* sozinho não separou os dois: uma repetição resolve. Encareceu o agente, porque cada tentativa dele passa pelo modelo.
- Com ferramentas **fora do ar**, o agente resolveu mais casos, achando a pista por outro lado. Em troca, cada acerto dele custou mais que o dobro.
- O **misto** alcançou os acertos do agente gastando menos. E o acerto **a mais** saiu bem caro, como mostra a última linha. Se vale, depende de quanto custa um job parado.
- Nem o agente resolveu tudo: quando a única ferramenta que mostra a causa está fora, ninguém descobre. O certo ali é dizer “não sei” e chamar uma pessoa.

## Limitação

O agente é um dublê com regras fixas: ele nunca se perde, não inventa uma causa e não esquece o que leu. Um LLM de verdade faz as três coisas, então os acertos dele aqui são um **teto**. Os tokens são contas redondas, e não medidas. E tratamos todo erro como igual: num caso real, um diagnóstico **errado** pode custar mais que nenhum.

## Vá além

1. Faça o agente errar a causa em 10% das conclusões. A partir de quanto ele deixa de compensar?
2. Dê um preço ao minuto de uma pessoa e some os casos sem resposta. O vencedor muda?
3. Acrescente ao fluxo um terceiro passo fixo, o histórico. Ele alcança o agente sem virar agente?

> [!atencao] O fracasso também entra na conta
>
> O gasto com tarefas que falharam é real. Dividir só o custo dos acertos pelos acertos deixa o agente parecer barato. Some tudo e divida pelo que foi resolvido.
