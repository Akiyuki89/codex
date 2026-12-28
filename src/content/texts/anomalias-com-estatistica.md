> [!definicao]
>
> Uma **anomalia** é um caso que **foge do esperado**. A parte difícil é o “esperado”. A estatística resolve isso de um jeito simples: descreva o normal com dois números (**onde fica** e **quanto varia**) e desconfie do que estiver longe demais.

> [!analogia] O casaco no verão
>
> Alguém de casaco pesado em julho, em Porto Alegre, ninguém repara. O **mesmo** casaco em janeiro, na praia, faz todo mundo olhar. O casaco não é estranho. Ele é estranho **ali, naquele dia**. E três amigos de camiseta não chamam atenção, mas quarenta pessoas com a camiseta igual, paradas em fila, chamam.

```animacao
casaco-no-verao-ml
```

## Z-score e mediana dos desvios absolutos

O **z-score** responde: quantos desvios padrão este valor está longe da média? Costuma-se desconfiar acima de 3.

```py
import numpy as np

ms = np.array(
    [102, 98, 105, 99, 101, 97, 103, 100, 104, 96, 101, 99.0]
)  # tempo de resposta normal

def z(x):
    return (x - x.mean()) / x.std()

um = np.append(ms, 200)
varios = np.append(ms, [900, 950, 1000])
print("um valor estranho   (200):", z(um)[-1].round(1))
print(
    "três valores estranhos   :",
    z(varios)[-3:].round(1),
    "| média virou",
    round(varios.mean()),
    "e o desvio,",
    round(varios.std()),
)
```

```text
um valor estranho   (200): 3.4
três valores estranhos   : [1.9 2.  2.1] | média virou 270 e o desvio, 340
```

Um estranho sozinho aparece. Três estranhos **se escondem uns aos outros**: puxaram a média para 270 e o desvio para 340, e agora nenhum passa de 3. O valor suspeito ajudou a fazer a régua que deveria pegá-lo.

A saída é trocar as duas réguas por outras que não se deixam puxar. No lugar da média, a **mediana**. No lugar do desvio, o **MAD**: a mediana das distâncias até a mediana.

```py
def z_robusto(x):
    med = np.median(x)
    mad = np.median(np.abs(x - med))
    return (x - med) / (1.4826 * mad)  # 1,4826 deixa o MAD na mesma escala do desvio padrão

print("mediana", np.median(varios), "| MAD", np.median(np.abs(varios - np.median(varios))))
print(
    "com mediana e MAD:",
    z_robusto(varios)[-3:].round(0),
    "| maior entre os normais:",
    np.abs(z_robusto(varios)[:-3]).max().round(1),
)
```

```text
mediana 101.0 | MAD 3.0
com mediana e MAD: [180. 191. 202.] | maior entre os normais: 1.1
```

Os três valores estranhos saltam para perto de 200, e os normais ficam em 1. A mediana só muda de lugar se **metade** dos dados estiver estragada.

Dois cuidados. Se mais da metade dos valores for **igual**, o MAD dá zero e a conta quebra. E o corte em 3 supõe um normal em forma de sino. Em tempos de resposta, que têm uma cauda comprida à direita, aplique o logaritmo antes.

## Intervalos por sazonalidade

Duas mil requisições às 15h são normais. Às 4h, são um susto. Se você junta o dia inteiro numa régua só, ela fica tão larga que tudo cabe:

```py
rng = np.random.default_rng(33)
horas = np.arange(24 * 28)
h = horas % 24  # quatro semanas
trafego = (
    1000 + 900 * np.sin((h - 9) / 24 * 2 * np.pi) + rng.normal(0, 60, len(horas))
)  # noite calma, tarde cheia
trafego[24 * 20 + 4] = 1300  # pico de madrugada
geral = np.abs(z_robusto(trafego)) > 4
por_hora = np.zeros(len(horas), bool)
for k in range(24):
    por_hora[h == k] = np.abs(z_robusto(trafego[h == k])) > 4
alvo = 24 * 20 + 4
print(
    "normal às 4h:",
    round(np.median(trafego[h == 4])),
    "| naquele dia:",
    round(trafego[alvo]),
    "| maior valor da série:",
    round(trafego.max()),
)
print(
    "régua única: achou?",
    bool(geral[alvo]),
    "| alarmes falsos:",
    int(geral.sum() - geral[alvo]),
)
print(
    "régua por hora: achou?",
    bool(por_hora[alvo]),
    "| alarmes falsos:",
    int(por_hora.sum() - por_hora[alvo]),
)
```

```text
normal às 4h: 125 | naquele dia: 1300 | maior valor da série: 2019
régua única: achou? False | alarmes falsos: 0
régua por hora: achou? True | alarmes falsos: 0
```

Na régua única, 1300 é um número comum: a série vai até 2019. Na régua das 4h, em que o normal é 125, ele salta aos olhos. Não trocamos de modelo. Trocamos a **pergunta**.

Na prática, a chave costuma ser **hora + dia útil ou fim de semana**. Feriados pedem um calendário. E use só o **passado** para montar a régua, ou o próprio incidente entra nela.

## Anomalias pontuais, contextuais e coletivas

- **Pontual**: o valor é estranho em qualquer lugar. Um tempo de resposta de 90 segundos.
- **Contextual**: o valor é comum, e o **contexto** não é. As 1300 requisições às 4h. O casaco na praia.
- **Coletiva**: cada valor é comum, e a **sequência** não é. O sinal parado por horas, a fila de camisetas iguais.

A coletiva engana qualquer régua que olhe um ponto por vez. Meça a **janela**:

```py
s = rng.normal(100, 5, 300)
s[200:215] = 100 + rng.normal(0, 0.05, 15)  # o sensor travou em 100
desvio = np.array(
    [s[i - 10 : i].std() for i in range(10, 300)]
)  # desvio das últimas 10 leituras
print(
    "ponto a ponto, alertas no trecho travado:", int((np.abs(z_robusto(s))[200:215] > 4).sum())
)
print(
    "desvio da janela: normal",
    np.median(desvio).round(1),
    "| menor",
    desvio.min().round(2),
    "na leitura",
    int(desvio.argmin()) + 9,
)
```

```text
ponto a ponto, alertas no trecho travado: 0
desvio da janela: normal 4.3 | menor 0.05 na leitura 214
```

Nenhuma leitura do trecho é estranha: 100 é o valor mais comum da série. O estranho é a **falta de variação**, e isso só aparece olhando dez leituras juntas.

> [!sim] Guarde a régua junto do alerta
>
> “1300 requisições; às 4h, o normal é até 300” deixa a pessoa decidir em segundos. Só “anomalia detectada” não ajuda ninguém.

> [!nao] Apagar do banco tudo o que passar de 3 desvios
>
> Estranho não é errado. Pode ser o seu melhor cliente ou a fraude que você procurava. Investigue antes de jogar fora.

> [!atencao] Comece por aqui
>
> Mediana e MAD por hora do dia cabem numa consulta SQL e resolvem boa parte dos alertas de uma operação. Este é o **baseline** que qualquer modelo do próximo artigo precisa vencer.
