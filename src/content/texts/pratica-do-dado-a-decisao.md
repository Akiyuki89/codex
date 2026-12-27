> [!definicao]
>
> Nesta prática, você desenha o **caminho completo**, da informação crua até a ação, e marca em cada etapa **quem decide o valor**: uma pessoa ou o treino.

> [!analogia] A cozinha do restaurante
>
> Entre a feira e a mesa, há várias mãos. Alguém escolhe os ingredientes, alguém corta, o cozinheiro acerta o ponto, e o garçom leva à mesa certa. O treino é só o **cozinheiro acertando o ponto**. Se o prato chegou frio, trocar o cozinheiro não resolve.

```animacao
do-ingrediente-a-mesa-ml
```

## O desafio

Desenhe o fluxo de um sistema que prevê, na chegada, se um chamado será urgente. Depois, identifique quais números o treinamento pode mudar.

## O desenho

**Do chamado à ação**

```fluxo
Coleta: texto, plano e hora do chamado
Preparo: transformar isso em números
Modelo: juntar os números numa probabilidade
Limiar: a partir de quanto agir
Ação: colocar na frente da fila
Registro: anotar se era mesmo urgente
```

A última etapa fecha o círculo. É ela que cria os rótulos do próximo treino.

## O código, com as etapas à vista

O modelo é uma [regressão logística](/conceitos/regressao-logistica), que será explicada mais adiante. Por agora, basta saber que ela faz uma soma com pesos e espreme o resultado entre 0 e 1.

```py fluxo.py
import numpy as np

# COLETA: tamanho do texto, plano grande?, avisos na última hora
X = np.array([[120, 0, 0], [40, 1, 5], [300, 0, 1], [35, 0, 7],
              [80, 1, 6], [210, 0, 0], [60, 0, 4], [150, 1, 1]], dtype=float)
y = np.array([0, 1, 0, 1, 1, 0, 1, 0])

# PREPARO: média e desvio são APRENDIDOS dos dados de treino
media, desvio = X.mean(axis=0), X.std(axis=0)
preparar = lambda X: (X - media) / desvio

# MODELO: pesos e viés começam em zero
pesos, vies = np.zeros(3), 0.0
prob = lambda X: 1 / (1 + np.exp(-(preparar(X) @ pesos + vies)))

# HIPERPARÂMETROS: escolhidos por você
passo, voltas = 0.5, 200
antes = pesos.copy()
for _ in range(voltas):
    erro = prob(X) - y
    pesos = pesos - passo * preparar(X).T @ erro / len(y)
    vies = vies - passo * erro.mean()

print("pesos antes: ", antes)
print("pesos depois:", pesos.round(2))
```

```text
pesos antes:  [0. 0. 0.]
pesos depois: [-2.5  -0.26  3.57]
```

O símbolo `@` multiplica e soma: cada atributo vezes o seu peso, tudo somado. O `.T` vira a tabela de lado para a conta encaixar. O módulo de [NumPy](/conceitos/arrays-no-numpy) explica os dois.

Agora, a decisão. O mesmo modelo, com dois limiares:

```py fluxo.py
novos = np.array([[90, 1, 2], [250, 0, 0], [50, 0, 6]], dtype=float)
p = prob(novos)
print("probabilidades:", p.round(2))
for limiar in (0.5, 0.2):
    print(f"limiar {limiar}:", ["atender já" if x >= limiar else "fila" for x in p])
```

```text
probabilidades: [0.33 0.   1.  ]
limiar 0.5: ['fila', 'fila', 'atender já']
limiar 0.2: ['atender já', 'fila', 'atender já']
```

## Quem manda em quê

| Peça | Quem define | O treino muda? |
| --- | --- | --- |
| Quais atributos coletar | Você | Não |
| `media` e `desvio` | O treino, na etapa de preparo | **Sim** |
| `pesos` e `vies` | O treino | **Sim** |
| `passo` e `voltas` | Você | Não |
| Limiar | Você, olhando o custo dos erros | Não |
| Ação | A equipe | Não |

## O que concluir

- O treino mexeu em **dez** números: três médias, três desvios, três pesos e um viés. Todo o resto foi decisão humana.
- Entre os dois limiares, o modelo é **idêntico**, e a decisão sobre o primeiro chamado mudou.
- Média e desvio também são aprendidos. Eles precisam sair **só** dos dados de treino e ser guardados junto com o modelo. Esquecer disso é um tipo de [vazamento](/conceitos/vazamento-de-dados-em-ml).

## Limitação

São oito chamados inventados, e não há teste com casos novos. O código mostra **onde** cada número nasce. Ele não prova que o modelo presta.

## Vá além

1. Mude `voltas` para 5 e para 5000. O que acontece com os pesos? Eles param de crescer?
2. Acrescente a etapa de registro: guarde cada palpite numa lista, com a hora e a resposta que veio depois.
3. Refaça o desenho para um problema seu e pinte de outra cor o que o treino muda.

> [!atencao] Conserte a etapa certa
>
> Quando o resultado é ruim, a vontade é trocar o modelo. Percorra o desenho antes: o dado chega a tempo? O preparo é igual no treino e em produção? O limiar combina com o custo? Muitas vezes, o defeito está fora do modelo.
