> [!definicao]
>
> O **Cálculo** é a matemática do que **muda**. Ele faz duas perguntas. A **derivada** quer saber **com que rapidez** algo está mudando agora. A **integral** quer saber **quanto acumulou** no total.

> [!analogia] O painel do carro
>
> O painel tem dois números. O **velocímetro** diz a que velocidade você está **agora**. O **hodômetro** diz quantos quilômetros você **já andou**. Só com o hodômetro, dá para descobrir a velocidade: é a derivada. Só com o velocímetro, anotado a viagem toda, dá para descobrir a distância: é a integral. O Cálculo é passar de um para o outro.

```figura
titulo: As duas perguntas no mesmo gráfico
plano: -0.4 5 -0.6 5
altura: 270
marcas: 0 0
curva verde: 0.2*x^2+0.5 0 4.6
passo: Um gráfico qualquer, de algo que muda.
passo: Derivada: qual é a inclinação bem aqui? É a rapidez da mudança.
segmento ambar: 1.6 0.62 4.4 3.98
ponto ambar: 3 2.3
texto ambar: 1.7 2.6 | inclinação
passo: Integral: qual é a área embaixo? É o total acumulado.
area lilas: 0.2*x^2+0.5 0 4
texto lilas: 2.6 0.7 | área
```

## O problema que a matemática antiga não resolvia

Com coisas **constantes**, a conta é fácil:

- a 80 km/h durante 2 horas: $80 \cdot 2 = 160$ km;
- um terreno de 10 por 20 metros: $10 \cdot 20 = 200$ m².

Mas e se a velocidade **muda** o tempo todo? E se o terreno tem uma beira **curva**? A multiplicação não serve mais, porque não há um número só para multiplicar.

## O truque: de perto, tudo é simples

A Terra é redonda, mas o chão da sua casa parece plano. Uma curva, vista **bem de perto**, parece uma reta. É essa a ideia inteira:

1. **Corte** o problema em pedaços minúsculos.
2. Em cada pedaço, finja que nada muda e faça a conta fácil.
3. Junte tudo.
4. Use pedaços **cada vez menores**, até o erro sumir.

```figura
titulo: Aproxime a lente e a curva vira reta
plano: -1 1 -1.4 1.4
altura: 270
eixos: nenhum
controle: zoom 1 20 1 1
leitura: zoom de {zoom} vezes
curva verde: x+0.7*x^2/zoom
tracejado neutro: -1 -1 1 1
ponto ambar: 0 0
```

O passo 4 é o **limite**: descobrir aonde a conta chega, mesmo sem nunca usar um pedaço de tamanho zero.

## O mapa da matéria

| Parte | A pergunta |
| --- | --- |
| **Limites** | para onde isto está indo? |
| **Derivadas** | com que rapidez muda? |
| **Integrais** | quanto deu no total? |
| **Séries** | dá para somar infinitos números? |
| **Várias variáveis** | e se depende de mais de uma coisa? |
| **Cálculo vetorial** | e se há vento, água ou força em cada ponto? |
| **Equações diferenciais** | sei como muda; e como vai ficar? |

Siga nessa ordem. Cada parte usa a anterior.

## Onde você já usa sem saber

- **Mapa do celular:** a hora de chegada junta velocidades que mudam a cada trecho.
- **Conta de luz:** o medidor soma a potência, que varia o dia inteiro.
- **Remédio:** de quantas em quantas horas tomar depende de como a quantidade no sangue **diminui**.
- **Inteligência artificial:** treinar um modelo é seguir uma derivada até o erro ficar pequeno.

> [!sim] O que você precisa saber antes
>
> Funções, gráficos, fatoração, potências, logaritmos e trigonometria: o módulo de Pré-Cálculo. Em Cálculo, quase todo erro de prova é de **álgebra**, e não de Cálculo.

> [!nao] “Cálculo é só decorar fórmula”
>
> As fórmulas são poucas. O que derruba é não saber **o que** se está calculando. Em cada tópico, comece pela pergunta e pelo desenho. A fórmula vem depois.

## Um gostinho: a velocidade de uma pedra

Uma pedra cai, e em $t$ segundos percorre $5t^2$ metros. Qual é a velocidade dela **em** $t = 2$?

Meça a velocidade média em intervalos cada vez menores depois do 2:

| De 2 até | Andou | Velocidade média |
| --- | --- | --- |
| $3$ | $25$ m | $25$ m/s |
| $2,1$ | $2,05$ m | $20,5$ m/s |
| $2,01$ | $0,2005$ m | $20,05$ m/s |

De onde vêm esses números? A linha do $2,1$, com todos os passos:

```conta
Velocidade média de 2 até 2,1
5 \cdot 2^2 = 20\ \text{m} | onde a pedra está em $t = 2$
5 \cdot 2,1^2 = 5 \cdot 4,41 = 22,05\ \text{m} | onde está em $t = 2,1$
22,05 - 20 = 2,05\ \text{m} | quanto andou nesse tempinho
\frac{2,05}{0,1} = 20,5\ \text{m/s} | distância dividida pelo tempo
```

Os números se aproximam de **20**. Para ter certeza, troque o tempinho por uma letra, $h$:

```conta
A mesma conta, com um tempinho $h$ qualquer
5(2 + h)^2 = 5(4 + 4h + h^2) = 20 + 20h + 5h^2 | onde está depois de $h$ segundos: abra o quadrado
20h + 5h^2 | tire os 20 m do começo: é o que andou
\frac{20h + 5h^2}{h} = 20 + 5h | divida pelo tempo $h$
h \to 0 \Rightarrow 20\ \text{m/s} | com o tempinho sumindo, $5h$ some: sobra 20
```

Essa é a velocidade no instante 2. Você acabou de calcular uma **derivada**.

## E a volta: da velocidade para a distância

Repetindo a conta em outros instantes, a velocidade dá sempre $10t$. Dá para recuperar a distância só com ela?

```conta
Somar os pedacinhos, de 0 a 2 segundos
v(0) = 0 \qquad v(2) = 10 \cdot 2 = 20 | a velocidade cresce em linha reta, de 0 a 20
\text{área} = \frac{2 \cdot 20}{2} = 20\ \text{m} | no gráfico, é um triângulo: base 2, altura 20
5 \cdot 2^2 = 20\ \text{m} | confere com a fórmula da distância
```

Essa área é uma **integral**. Uma conta desfez a outra.

## Indo mais fundo: quem inventou

No fim do século XVII, **Isaac Newton**, na Inglaterra, e **Gottfried Leibniz**, na Alemanha, chegaram às mesmas ideias por caminhos separados. Newton pensava em movimento. Leibniz, em curvas e em uma boa **escrita**. As duas torcidas brigaram por décadas sobre quem foi o primeiro. Hoje, os dois dividem o crédito, e usamos principalmente os símbolos de Leibniz: $\frac{dy}{dx}$ e $\int$.

A parte rigorosa, que explica **por que** tudo funciona, só ficou pronta no século XIX. Eles usaram a ferramenta por mais de cem anos antes de alguém provar que era segura.

## Treine

**1.** “A caixa enche 3 litros por minuto agora.” Isso é informação de derivada ou de integral?

> [!resposta] Ver a resposta
>
> De **derivada**: é a rapidez neste momento.

**2.** “Durante a noite, entraram 900 litros.” E isso?

> [!resposta] Ver a resposta
>
> De **integral**: é o total acumulado.

**3.** Um carro anda a 60 km/h por 1 hora e depois a 90 km/h por 2 horas. Qual é a distância? Que passos do truque você usou?

> [!resposta] Ver a resposta
>
> Primeiro pedaço: $60 \cdot 1 = 60$ km. Segundo: $90 \cdot 2 = 180$ km.
>
> $60 + 180$ = **240 km**.
>
> Você cortou em pedaços em que a velocidade é constante, fez a conta fácil em cada um e somou.
