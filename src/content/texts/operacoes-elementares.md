> [!definicao]
>
> As **operações elementares** são três mudanças nas linhas de um sistema que **não alteram as soluções**:

1. **trocar** duas linhas;
2. **multiplicar** uma linha por um número diferente de zero;
3. **somar** a uma linha um múltiplo de outra.

> [!analogia] As jogadas do cubo mágico
>
> Você gira uma face, depois outra. As cores mudam de lugar, mas o cubo é o mesmo: nenhuma peça foi arrancada. E todo giro pode ser **desfeito**. Arrancar adesivos resolveria mais rápido, só que aí já não é o mesmo cubo. As três operações são os giros permitidos.

```figura
titulo: As retas mudam, o cruzamento não
plano: -2 6 -2 5
altura: igual
controle: k -1 3 0 0.25
leitura: linha 2 + {k} × linha 1:   {1+k}x + {2*k-1}y = {1+5*k}
nivel neutro: x+2*y 5
nivel verde: (1+k)*x+(2*k-1)*y 1+5*k
ponto ambar: 7/3 4/3
```

A reta verde gira conforme se soma mais da cinza. Mas ela gira **em torno da solução**. O ponto âmbar não sai do lugar.

## Por que cada uma é permitida

- **Trocar:** a ordem das perguntas não muda a resposta.
- **Multiplicar:** $x + y = 3$ e $2x + 2y = 6$ dizem a mesma coisa.
- **Somar múltiplo:** se dois pratos da balança estão iguais, e outros dois também, a soma continua igual.

E todas têm **volta**. Trocou? Troque de novo. Multiplicou por 3? Divida. Somou 2 vezes a linha 1? Subtraia. Por isso nenhuma solução se perde, e nenhuma falsa aparece.

Veja isso acontecer no sistema $x + y = 3$, $x - y = 1$, que tem a solução $x = 2$, $y = 1$:

```conta
A solução sobrevive à jogada
L_1: \; x + y = 3 | em $(2, 1)$: $2 + 1 = 3$, certo
L_2: \; x - y = 1 | em $(2, 1)$: $2 - 1 = 1$, certo
L_2 + 2L_1: \; 3x + y = 7 | $x + 2x$, $-y + 2y$ e $1 + 2 \cdot 3$
3 \cdot 2 + 1 = 7 | a equação nova também aceita $(2, 1)$
(3x + y) - 2(x + y) = 7 - 2 \cdot 3 | a volta: tire da linha nova as mesmas duas linhas 1
x - y = 1 | a equação antiga reaparece inteira: nada se perdeu
```

> [!nao] Multiplicar por zero é proibido
>
> $0x + 0y = 0$ é verdade para tudo. A equação foi **apagada**, e a informação dela, perdida. Não há volta.

## Como se escreve

| Jogada | Notação |
| --- | --- |
| trocar 1 com 3 | $L_1 \leftrightarrow L_3$ |
| multiplicar a 2 por 5 | $L_2 \to 5L_2$ |
| somar à 2 menos três vezes a 1 | $L_2 \to L_2 - 3L_1$ |

Só a linha **antes da seta** muda. A outra é só consultada, e continua como estava.

## A jogada mais usada

O objetivo é fazer aparecer **zeros**. Em cada coluna, escolhe-se um número que vai limpar os outros: o **pivô**.

**Zerar o 6 embaixo do 2:**

$$
\left(\begin{array}{rr|r} 2 & 1 & 7 \\ 6 & 5 & 25 \end{array}\right)
$$

### 1. Quantas vezes o 2 cabe no 6?

$6 \div 2 = 3$

### 2. A jogada

$L_2 \to L_2 - 3L_1$

### 3. Conta por conta

$6 - 6$, $5 - 3$, $25 - 21$

### 4. Nova linha 2

$0 \;\; 2 \mid 4$

---

As três contas, uma por posição, e o fim do sistema:

```conta
A jogada inteira
\left(\begin{array}{rr|r} 2 & 1 & 7 \\ 6 & 5 & 25 \end{array}\right) | a matriz de partida; o pivô é o 2 da primeira linha
\left(\begin{array}{rr|r} 2 & 1 & 7 \\ 0 & 2 & 4 \end{array}\right) | $L_2 \to L_2 - 3L_1$: $6 - 3 \cdot 2$, $5 - 3 \cdot 1$ e $25 - 3 \cdot 7$
2y = 4 | leia a linha 2: o $x$ sumiu
y = 2 | divida por 2
2x + 2 = 7 | leia a linha 1 com $y = 2$
x = \frac{5}{2} = 2,5 | passe o 2 e divida: $7 - 2 = 5$
```

Confira na segunda equação original: $6 \cdot 2,5 + 5 \cdot 2 = 15 + 10 = 25$.

> [!sim] O número da jogada
>
> É sempre **o que você quer zerar dividido pelo pivô**, com sinal de menos na frente. Se o pivô for 1, é só copiar o número.

> [!nao] A linha inteira, com o lado direito junto
>
> Esquecer de fazer a conta no 25 é o erro mais comum. O traço vertical é só um enfeite: a operação passa por cima dele.

## Fazer duas de uma vez

Pode, desde que cada uma use uma linha que **não está mudando** ao mesmo tempo. $L_2 \to L_2 - L_1$ e $L_3 \to L_3 - 2L_1$ juntas: sim. $L_1 \to L_1 + L_2$ e $L_2 \to L_2 + L_1$ juntas: **não**. As duas linhas ficariam iguais, e uma informação sumiria.

```conta
O estrago, com números
\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} | duas linhas diferentes: duas informações
L_1 + L_2 = (1 + 3,\; 2 + 4) | a nova linha 1 seria $(4, 6)$
L_2 + L_1 = (3 + 1,\; 4 + 2) | a nova linha 2 também seria $(4, 6)$
\begin{pmatrix} 4 & 6 \\ 4 & 6 \end{pmatrix} | sobrou **uma** informação repetida: não dá para voltar
```

O certo é fazer uma de cada vez. Depois de $L_1 \to L_1 + L_2$, a linha 1 vale $(4, 6)$. Então $L_2 \to L_2 + L_1$ dá $(3 + 4,\; 4 + 6) = (7, 10)$, diferente da primeira.

## Só linhas

Em um sistema, não se mexe em **colunas**. Trocar as colunas 1 e 2 é trocar os nomes de $x$ e $y$. Somar colunas mistura as letras e muda a solução.

```conta
Mexer na coluna muda a resposta
\left(\begin{array}{rr|r} 1 & 0 & 4 \\ 0 & 1 & 5 \end{array}\right) | solução pronta: $x = 4$ e $y = 5$
\left(\begin{array}{rr|r} 1 & 1 & 4 \\ 0 & 1 & 5 \end{array}\right) | some a coluna 1 na coluna 2
x + y = 4 \quad y = 5 | o que as linhas dizem agora
x = -1 | $4 - 5$: a solução virou $(-1, 5)$, e não é mais $(4, 5)$
```

## Treine

**1.** Que jogada zera o 4 em $\left(\begin{array}{rr} 1 & 3 \\ 4 & 5 \end{array}\right)$?

> [!resposta] Ver a resposta
>
> O número da jogada é $4 \div 1 = 4$: $L_2 \to L_2 - 4L_1$.
>
> Contas: $4 - 4 \cdot 1 = 0$ e $5 - 4 \cdot 3 = -7$.
>
> A linha 2 fica **$(0, -7)$**.

**2.** Qual é a volta de $L_3 \to L_3 + 2L_1$?

> [!resposta] Ver a resposta
>
> Quem somou duas vezes a linha 1 tira duas vezes a linha 1: **$L_3 \to L_3 - 2L_1$**.
>
> Com números: se um lugar da linha 3 era 7 e o da linha 1 é 5, a ida dá $7 + 10 = 17$, e a volta dá $17 - 10 = 7$.

**3.** O pivô está em zero, em $\left(\begin{array}{rr} 0 & 2 \\ 3 & 1 \end{array}\right)$. O que fazer?

> [!resposta] Ver a resposta
>
> Nenhum múltiplo de 0 alcança o 3: a conta $3 \div 0$ não existe.
>
> **Troque** as linhas, $L_1 \leftrightarrow L_2$:
>
> $$
> \begin{pmatrix} 3 & 1 \\ 0 & 2 \end{pmatrix}
> $$
>
> Agora o pivô é 3, e embaixo dele já há um zero.
