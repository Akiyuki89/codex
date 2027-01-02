> [!definicao]
>
> Uma **função** é uma regra que liga cada valor de entrada a **exatamente um** valor de saída. Entrou o mesmo número, sai sempre o mesmo resultado.

> [!analogia] A máquina de suco
>
> Você coloca laranja, sai suco de laranja. Coloca uva, sai suco de uva. Nunca acontece de a laranja sair às vezes laranja e às vezes uva: isso seria uma máquina quebrada. Mas duas laranjas de feiras diferentes podem dar o **mesmo** suco, e tudo bem.

```figura
titulo: A máquina “dobra e soma 1”
plano: 0 12 0 6
altura: igual
eixos: nenhum
passo: Entra um número. Aqui, o 3.
retangulo verde: 4.3 1.7 3.4 2.6 | 2x + 1
seta neutro: 2.4 3 4.1 3
ponto lilas: 1.6 3 | 3
texto neutro: 1.6 1.9 | entrada
passo: A regra trabalha: dobra e soma 1. 2 · 3 + 1.
retangulo ambar: 4.3 1.7 3.4 2.6 | 2 · 3 + 1
passo: Sai um único resultado: 7. Escreve-se f(3) = 7.
retangulo verde: 4.3 1.7 3.4 2.6 | 2x + 1
seta neutro: 7.9 3 9.6 3
ponto ambar: 10.4 3 | 7
texto neutro: 10.4 1.9 | saída
```

## Como se escreve

$$
\verde{f}(\lilas{x}) = 2\lilas{x} + 1
$$

- **$\verde{f}$:** o nome da função. Podia ser $g$, $h$ ou $p$ de preço.
- **$\lilas{x}$:** a entrada, um lugar vazio esperando um número.
- **$2x + 1$:** a regra, o que fazer com quem entrou.

Para usar, troque o $x$ pelo número **em todos os lugares**:

$$
f(\lilas{3}) = 2 \cdot \lilas{3} + 1 = 7 \qquad f(\lilas{-4}) = 2 \cdot (\lilas{-4}) + 1 = -7
$$

Quando o $x$ aparece duas vezes, troque **as duas**. Com $g(x) = x^2 - 4x$:

```conta
Calcular $g(-3)$
g(x) = \lilas{x}^2 - 4\lilas{x} | a regra: há dois lugares vazios
g(\lilas{-3}) = (\lilas{-3})^2 - 4 \cdot (\lilas{-3}) | ponha o $-3$, com parênteses, nos dois
= 9 + 12 | $(-3)^2 = 9$, e $-4$ vezes $-3$ é $+12$
= 21 | entrou $-3$, saiu 21
```

> [!nao] f(3) não é f vezes 3
>
> Os parênteses aqui não são multiplicação. $f(3)$ se lê “**f de 3**” e quer dizer “o que sai quando entra o 3”.

O que entra não precisa ser um número. Pode ser outra expressão, e ela vai **entre parênteses** para o lugar do $x$:

```conta
Entrar com uma expressão em $f(x) = 2x + 1$
f(\lilas{a + 5}) = 2(\lilas{a + 5}) + 1 | o $a + 5$ inteiro no lugar do $x$
= 2a + 10 + 1 | o 2 multiplica os dois
= 2a + 11 | junte os números
a = 1: \; f(6) = 13 \quad 2 \cdot 1 + 11 = 13 | prova com um número
```

## Cada um com o seu, e só um

A regra de ouro tem duas partes: toda entrada tem resultado, e esse resultado é **único**.

| Relação | É função? | Por quê |
| --- | --- | --- |
| pessoa → data de nascimento | sim | cada pessoa tem uma |
| data → pessoa nascida nela | não | muita gente nasceu no mesmo dia |
| número → seu quadrado | sim | $3$ e $-3$ dão $9$, e isso pode |
| número → suas raízes quadradas | não | o 9 levaria a $3$ e a $-3$ |

Repare na terceira linha. **Entradas diferentes com a mesma saída** é permitido. O proibido é **uma entrada com duas saídas**.

## O teste da reta vertical

Em um gráfico, a entrada anda na horizontal, e a saída, na vertical. Passe uma régua em pé pelo desenho. Se em algum lugar ela tocar a curva **duas vezes**, aquela entrada tem duas saídas: não é função.

```figura
titulo: A régua em pé denuncia
plano: -3.6 3.6 -3 3
altura: igual
passo: Parábola: em qualquer lugar, a régua toca uma vez só. É função.
curva verde: x^2-2
tracejado ambar: 1.3 -3 1.3 3
ponto ambar: 1.3 1.3^2-2
passo: Círculo: a régua toca em cima e embaixo. Não é função.
circulo erro: 0 0 2
tracejado ambar: 1.3 -3 1.3 3
ponto ambar: 1.3 raiz(4-1.3^2)
ponto ambar: 1.3 -raiz(4-1.3^2)
```

## Quatro jeitos de contar a mesma função

- **Em palavras:** “o dobro mais um”.
- **Em fórmula:** $f(x) = 2x + 1$.
- **Em tabela:** alguns pares de entrada e saída.
- **Em gráfico:** todos os pares de uma vez.

| $x$ | $-1$ | $0$ | $1$ | $2$ |
| --- | --- | --- | --- | --- |
| $f(x)$ | $-1$ | $1$ | $3$ | $5$ |

Cada um mostra bem uma coisa. A fórmula calcula, a tabela responde rápido, e o gráfico mostra o **comportamento**: se sobe, se desce, onde muda.

## Quem depende de quem

Em $y = f(x)$, o $x$ é a **variável independente**: você escolhe. O $y$ é a **dependente**: ele obedece. O preço da corrida depende da distância. A distância não depende do preço.

> [!atencao] Depender não é causar
>
> O número de sorvetes vendidos e o de afogamentos sobem juntos. Dá para escrever um como função do outro, e nem por isso sorvete afoga alguém. Os dois dependem do calor. A função descreve a relação e não explica o motivo.

## Indo mais fundo: a definição formal

Em linguagem de conjuntos, uma função $f$ de $A$ em $B$ se escreve

$$
f: A \to B
$$

e quer dizer: para **todo** $x \in A$, **existe um único** $y \in B$ com $y = f(x)$. Em símbolos, com $\exists!$ no lugar de “existe um único”:

$$
\forall x \in A,\ \exists!\, y \in B \ \text{ tal que }\ y = f(x)
$$

A função é a **regra junto com os dois conjuntos**. Por isso, $f(x) = x^2$ com entrada em todos os reais e $g(x) = x^2$ só com positivos são funções **diferentes**: a segunda pode ser desfeita, e a primeira não. Isso será decisivo na [função inversa](/conceitos/funcao-inversa).

## Treine

**1.** Com $f(x) = x^2 - 3x$, calcule $f(5)$ e $f(-2)$.

> [!resposta] Ver a resposta
>
> $f(5) = 5^2 - 3 \cdot 5 = 25 - 15$ = **10**.
>
> $f(-2) = (-2)^2 - 3 \cdot (-2) = 4 + 6$ = **10**.
>
> Entradas diferentes, mesma saída: permitido.

**2.** “A cada CPF, o nome da pessoa.” É função? E “a cada nome, o CPF”?

> [!resposta] Ver a resposta
>
> A primeira é. A segunda não: existem pessoas com o mesmo nome, e um nome levaria a vários CPFs.

**3.** Se $f(x) = 3x - 2$, para que valor de $x$ temos $f(x) = 13$?

> [!resposta] Ver a resposta
>
> Aqui a **saída** é conhecida, e procura-se a entrada: $3x - 2 = 13$.
>
> Some 2: $3x = 15$. Divida por 3: **$x = 5$**.
>
> Prova: $f(5) = 15 - 2 = 13$.
