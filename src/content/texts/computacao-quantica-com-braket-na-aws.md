> [!definicao]
>
> Um computador comum trabalha com **bits**: 0 ou 1. Um computador quântico trabalha com **qubits**, que ficam em uma mistura dos dois até alguém olhar. O **Amazon Braket** é o serviço da AWS que aluga simuladores e computadores quânticos de verdade, de várias empresas, pela mesma biblioteca.

> [!analogia] A moeda girando
>
> Ponha uma moeda para **girar** na mesa. Enquanto gira, ela não é cara nem coroa. Você põe a mão, ela para, e só aí vira uma coisa. Um programa quântico é a arte de **empurrar a moeda enquanto gira**, para que ela caia mais vezes do lado que interessa. Parou, acabou: para tentar de novo, gire outra vez.

```animacao
moeda-girando-aws
```

## Um computador quântico em 25 linhas

Dá para simular poucos qubits no seu computador. O estado é uma lista com um número para cada resultado possível. O **quadrado** do número é a chance daquele resultado.

```py quantico.py
import random
from math import sqrt

class Circuito:
    def __init__(self, n):
        self.n, self.estado = n, [0j] * 2 ** n
        self.estado[0] = 1                              # todos os qubits em 0

    def h(self, q):                                     # põe a moeda para girar
        bit, novo = 1 << (self.n - 1 - q), self.estado[:]
        for i in range(len(novo)):
            a, b = self.estado[i & ~bit], self.estado[i | bit]
            novo[i] = (a - b if i & bit else a + b) / sqrt(2)
        self.estado = novo

    def cnot(self, controle, alvo):                     # se um é 1, vira o outro
        c, a = 1 << (self.n - 1 - controle), 1 << (self.n - 1 - alvo)
        self.estado = [self.estado[i ^ a] if i & c else self.estado[i] for i in range(len(self.estado))]

    def medir(self, vezes):
        chances = [abs(x) ** 2 for x in self.estado]
        saidas = random.choices(range(len(chances)), chances, k=vezes)
        return {format(i, f"0{self.n}b"): saidas.count(i) for i in range(len(chances))}
```

## Um qubit, e depois dois ligados

```py moedas.py
import random
from quantico import Circuito
random.seed(1)

uma = Circuito(1)
uma.h(0)
print("uma moeda girando:    ", uma.medir(1000))

par = Circuito(2)
par.h(0)
par.cnot(0, 1)
print("duas moedas ligadas:  ", par.medir(1000))
```

```text mil medições de cada
uma moeda girando:     {'0': 473, '1': 527}
duas moedas ligadas:   {'00': 504, '01': 0, '10': 0, '11': 496}
```

A segunda linha é o **emaranhamento**. Cada moeda sozinha é sorteio puro. Mas as duas caem **sempre iguais**: `01` e `10` nunca aparecem. Duas moedas comuns dariam as quatro combinações. Isso não serve para mandar mensagem à distância, porque nenhum dos lados escolhe o resultado.

## Onde está a vantagem

Três qubits têm oito caixas. Uma delas tem o prêmio. Um computador comum abre uma por uma. O algoritmo de **Grover** mexe nas chances de todas ao mesmo tempo:

```py busca.py
from math import sqrt
premio, caixas = 5, [1 / sqrt(8)] * 8

for rodada in range(4):
    print(f"rodada {rodada}: chance de achar o prêmio {caixas[premio] ** 2:6.1%}   cada outra {caixas[0] ** 2:5.1%}")
    caixas[premio] *= -1                       # marca a certa, sem saber qual é
    media = sum(caixas) / 8
    caixas = [2 * media - x for x in caixas]   # reflete em torno da média
```

O resultado:

```text saída
rodada 0: chance de achar o prêmio  12.5%   cada outra 12.5%
rodada 1: chance de achar o prêmio  78.1%   cada outra  3.1%
rodada 2: chance de achar o prêmio  94.5%   cada outra  0.8%
rodada 3: chance de achar o prêmio  33.0%   cada outra  9.6%
```

Em duas rodadas, a chance passa de 12% para quase 95%. Na terceira, ela **cai**: o programa precisa parar na hora certa. Com um milhão de caixas, seriam umas 800 rodadas em vez de até um milhão de tentativas.

É essa a natureza da vantagem. Ela não testa "tudo ao mesmo tempo e escolhe". Ela funciona em problemas com uma estrutura que deixa a resposta errada se cancelar, e são poucos.

## Por que não simular sempre

Cada qubit a mais **dobra** a lista:

```py memoria.py
for n in (10, 20, 30, 34, 40, 50):
    b = 16 * 2 ** n
    for nome in ("bytes", "KB", "MB", "GB", "TB", "PB"):
        if b < 1024: break
        b /= 1024
    print(f"{n} qubits: {b:>4.0f} {nome}")
```

```text memória para guardar o estado
10 qubits:   16 KB
20 qubits:   16 MB
30 qubits:   16 GB
34 qubits:  256 GB
40 qubits:   16 TB
50 qubits:   16 PB
```

O simulador pago da AWS, o SV1, chega até 34 qubits. Depois disso, só a máquina real ou métodos aproximados.

## As máquinas do Braket

O preço tem duas partes: US$ 0,30 por **tarefa** e um valor por **disparo** (cada vez que o circuito roda e é medido). Da lista pública, em janeiro de 2027:

```py preco.py
maquinas = {"Rigetti Cepheus (Califórnia)": 0.000425, "IQM Garnet (Estocolmo)": 0.00145, "IQM Emerald (Estocolmo)": 0.0016,
            "QuEra Aquila (Virgínia)": 0.01, "AQT IBEX-Q1 (Estocolmo)": 0.0235, "IonQ Forte (Virgínia)": 0.08}
for nome, disparo in maquinas.items():
    print(f"{nome:30} 1.000 disparos: US$ {0.30 + 1000 * disparo:6.2f}")
print(f"{'simulador SV1':30} 3 minutos:      US$ {3 * 0.075:6.2f}")
```

```text uma tarefa em cada
Rigetti Cepheus (Califórnia)   1.000 disparos: US$   0.72
IQM Garnet (Estocolmo)         1.000 disparos: US$   1.75
IQM Emerald (Estocolmo)        1.000 disparos: US$   1.90
QuEra Aquila (Virgínia)        1.000 disparos: US$  10.30
AQT IBEX-Q1 (Estocolmo)        1.000 disparos: US$  23.80
IonQ Forte (Virgínia)          1.000 disparos: US$  80.30
simulador SV1                  3 minutos:      US$   0.22
```

O Braket **não existe em São Paulo**. As máquinas ficam nos Estados Unidos e na Suécia, e cada uma tem horário de funcionamento. Você entrega a tarefa, e o resultado aparece no S3 quando chegar a vez.

O mesmo circuito das moedas, na biblioteca oficial:

```py exemplo para a sua conta
from braket.aws import AwsDevice
from braket.circuits import Circuit
from braket.devices import LocalSimulator

par = Circuit().h(0).cnot(0, 1)
print(LocalSimulator().run(par, shots=1000).result().measurement_counts)      # de graça, no seu computador

maquina = AwsDevice("arn:aws:braket:us-west-1::device/qpu/rigetti/Cepheus-1-108Q")
tarefa = maquina.run(par, shots=1000)                                         # cobra
```

Na máquina real, `01` e `10` **aparecem**, em uma parte das vezes. É o **ruído**: calor e vibração estragam o cálculo. Consertar isso com muitos qubits vigiando uns aos outros é o grande trabalho da área hoje.

Este último bloco não foi executado aqui. Os anteriores, sim.

## Isso já serve para a quitanda?

```ramos
O que você quer fazer?
Aprender como funciona -> o simulador local, de graça
Pesquisar química, materiais ou algoritmos -> Braket, começando pelo simulador
Otimizar a rota de 30 vans -> um programa comum; ele resolve em segundos
Treinar um modelo de IA -> placas de vídeo
```

## O que já afeta você

Um computador quântico grande o bastante quebraria a criptografia de chave pública usada hoje. Ele não existe ainda. Mas alguém pode **guardar agora** o tráfego cifrado para abrir daqui a quinze anos. A resposta são algoritmos novos, feitos para resistir, e a AWS já os oferece em conexões com serviços como o [KMS](/conceitos/politicas-e-rotacao-de-chaves-no-kms). O que cabe a você é manter SDK e bibliotecas em dia: a troca chega por atualização.

> [!atencao] O laço com preço por disparo
>
> Um programa que ajusta o circuito aos poucos manda centenas de tarefas. Em uma máquina de US$ 0,08 por disparo, cem tarefas de mil disparos passam de oito mil dólares. O Braket tem **limite de gasto por máquina**, e ele vem desligado. Ligue antes da primeira tarefa.
