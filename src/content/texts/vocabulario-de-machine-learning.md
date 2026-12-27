> [!definicao]
>
> **Treinar** um modelo é mostrar a ele exemplos **com a resposta** até que ele ajuste os próprios números. Depois, na **inferência**, ele responde casos **sem** a resposta. Quase todo o vocabulário da área dá nome a uma peça dessa história.

> [!analogia] O aprendiz de feirante
>
> Você contrata um aprendiz para escolher melancias. Ele não sabe nada. Então, você pega uma, anota o **peso** e o **som** da batidinha, abre e prova: doce. Pega outra: sem graça. Depois de muitas melancias, ele acha o ponto: “som grave pesa mais que o tamanho”. No dia seguinte, ele escolhe **sem abrir**. Treinar é provar com ele. Inferência é ele escolher sozinho.

```animacao
aprendiz-de-melancias-ml
```

## Amostra, atributo e alvo

Tudo cabe numa tabela:

| peso (kg) | som (0 agudo, 10 grave) | doce? |
| --- | --- | --- |
| 8 | 9 | sim |
| 10 | 3 | não |
| 6 | 8 | sim |

- **Amostra** (*sample*): uma **linha**. Aqui, uma melancia. Também se diz exemplo, observação ou instância.
- **Atributo** (*feature*): uma **coluna de entrada**, algo que dá para medir **antes** de abrir.
- **Alvo** (*target*): a coluna que você quer descobrir. Quando ela já está preenchida, chama-se **rótulo**.

Nos códigos, os atributos ficam numa variável `X`, maiúscula por ser uma tabela, e o alvo numa variável `y`, minúscula por ser uma lista.

## Parâmetro e hiperparâmetro

O aprendiz decide com uma conta: **nota = peso × a + som × b**. Se a nota passar do corte, ele leva.

- **Parâmetros** são os números que **o treino descobre**: o `a`, o `b` e o corte. O aprendiz os ajusta provando melancias.
- **Hiperparâmetros** são as escolhas **suas**, feitas antes: quantas melancias provar, quanto mudar de ideia a cada erro.

| | Quem define | Quando | Exemplo |
| --- | --- | --- | --- |
| Parâmetro | O treino | Durante | O peso do atributo “som” |
| Hiperparâmetro | Você | Antes | O número de voltas pelos dados |

Um modelo “de 7 bilhões de parâmetros” tem 7 bilhões desses números ajustáveis. O seu aprendiz tem três.

## Treino e inferência

Vamos ver o aprendizado acontecer. A cada melancia, o programa dá um palpite. Se errou, empurra os parâmetros um pouquinho na direção certa. Esse método é de 1958 e se chama [perceptron](/conceitos/perceptron).

```py
X = [[8, 9], [10, 3], [6, 8], [9, 2], [7, 7], [5, 4]]   # atributos: peso, som
y = [1, 0, 1, 0, 1, 0]                                  # alvo: 1 = doce

passo, voltas = 0.1, 30          # hiperparâmetros: você escolhe
a, b, corte = 0.0, 0.0, 0.0      # parâmetros: o treino descobre

def prever(peso, som):
    return 1 if a * peso + b * som + corte > 0 else 0

for volta in range(voltas):      # TREINO: há resposta para comparar
    for (peso, som), certo in zip(X, y):
        erro = certo - prever(peso, som)
        a += passo * erro * peso
        b += passo * erro * som
        corte += passo * erro

print(f"parâmetros: a={a:.1f}  b={b:.1f}  corte={corte:.1f}")
print("acertos no treino:", sum(prever(*x) == c for x, c in zip(X, y)), "de", len(y))
print("melancia nova (9 kg, som 8):", prever(9, 8))   # INFERÊNCIA
```

```text
parâmetros: a=-1.4  b=1.7  corte=-0.3
acertos no treino: 6 de 6
melancia nova (9 kg, som 8): 1
```

Veja os parâmetros. O peso do som ficou **positivo**, e o do tamanho ficou **negativo**. Ninguém escreveu essa regra: ela saiu dos seis exemplos.

O `zip(X, y)` anda pelas duas listas juntas, e o `*x` abre a dupla em dois argumentos. Os detalhes estão em [tipos e coleções](/conceitos/tipos-e-colecoes-em-python-para-ml).

## As duas fases têm vidas diferentes

| | Treino | Inferência |
| --- | --- | --- |
| Precisa do alvo? | Sim | Não: é o que se quer saber |
| Muda os parâmetros? | Sim | Não |
| Acontece | De vez em quando | A cada pedido |
| Preocupação | Aprender bem | Responder rápido |

> [!nao] Achar que o modelo aprende enquanto responde
>
> Na maioria dos sistemas, os parâmetros ficam **congelados** depois do treino. Corrigir o modelo numa conversa não o ensina. Para aprender o caso novo, é preciso treinar de novo.

> [!atencao] Seis melancias não provam nada
>
> O programa acertou todas as que **já tinha visto**. Isso é decorar a feira de ontem. A pergunta que importa é como ele vai nas melancias que nunca viu, e ela tem um artigo inteiro: [decorar ou aprender](/conceitos/generalizacao-e-overfitting).
