> [!definicao]
>
> Uma imagem em tons de cinza é uma **matriz**: cada casa é o brilho de um ponto, de 0 (preto) a 255 (branco). Guardar só as $k$ primeiras camadas da [SVD](/conceitos/decomposicao-em-valores-singulares) é **comprimir** a imagem.

> [!analogia] O pintor de camadas
>
> Ele começa com pinceladas enormes: céu claro em cima, chão escuro embaixo. Depois manchas médias. Só no fim, os fios de cabelo. Se parar no meio, já se sabe o que é o quadro. A SVD pinta nessa ordem, da pincelada mais importante para a menos.

```figura
titulo: Uma cruz precisa de duas camadas
plano: -0.4 10.4 -0.6 5.4
altura: igual
eixos: nenhum
passo: Camada 1: um padrão de linhas vezes um de colunas.
retangulo neutro: 0 0 5 5
retangulo verde: 2 0 1 5
passo: Camada 2: outra barra, deitada.
retangulo neutro: 0 0 5 5
retangulo verde: 2 0 1 5
retangulo neutro: 5.4 0 5 5
retangulo lilas: 5.4 2 5 1
passo: Juntas: a cruz. São 25 pontos, e bastam 2 camadas.
retangulo neutro: 0 0 5 5
retangulo verde: 2 0 1 5
retangulo lilas: 0 2 5 1
```

## O que é uma camada

$\sigma\,\vec{u}\,\vec{v}^{\,T}$: cada linha da imagem é a **mesma** linha $\vec{v}$, mais clara ou mais escura conforme $\vec{u}$. Um xadrez, uma persiana, uma bandeira de listras: posto 1 ou 2.

**A bandeira de três faixas verticais** tem todas as linhas iguais: **posto 1**, seja qual for o tamanho.

```conta
Uma bandeira de 2 linhas e 3 colunas
\begin{pmatrix} 1 \\ 1 \end{pmatrix}\begin{pmatrix} 50 & 200 & 90 \end{pmatrix} | coluna de uns: repita a linha, sem clarear nem escurecer
= \begin{pmatrix} 50 & 200 & 90 \\ 50 & 200 & 90 \end{pmatrix} | 6 números, guardados com $2 + 3 = 5$
100 \times 300:\; 30.000 \text{ viram } 400 | em uma bandeira maior, $100 + 300$ números em vez de $100 \cdot 300$
```

```conta
A cruz da figura, em 3×3
\begin{pmatrix} 1 \\ 1 \\ 1 \end{pmatrix}\begin{pmatrix} 0 & 1 & 0 \end{pmatrix} = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 1 & 0 \\ 0 & 1 & 0 \end{pmatrix} | a barra em pé
\begin{pmatrix} 0 \\ 1 \\ 0 \end{pmatrix}\begin{pmatrix} 1 & 0 & 1 \end{pmatrix} = \begin{pmatrix} 0 & 0 & 0 \\ 1 & 0 & 1 \\ 0 & 0 & 0 \end{pmatrix} | a barra deitada, sem o centro, que já foi pintado
\text{soma} = \begin{pmatrix} 0 & 1 & 0 \\ 1 & 1 & 1 \\ 0 & 1 & 0 \end{pmatrix} | duas camadas: **posto 2**
```

## A conta da economia

**Uma foto de $1000 \times 800$, com $k = 40$.**

### 1. Inteira

$1000 \cdot 800 = 800.000$ números

### 2. Por camada

$1000 + 800 + 1 = 1.801$

### 3. Com 40

$40 \cdot 1.801 = 72.040$

### 4. Razão

$800.000 \div 72.040 \approx 11,1$: cerca de **11 vezes** menor

## Quantas camadas?

| $k$ | O que se vê |
| --- | --- |
| 1 | faixas borradas |
| 5 | manchas; dá para adivinhar |
| 20 | reconhece-se tudo |
| 50 | quase igual |
| 200 | não se nota diferença |

São valores típicos para uma foto comum, e não uma lei: uma parede lisa pede 2, e uma multidão pede muito mais.

> [!nao] Comprimir demais pode aumentar
>
> Com $k$ grande, $k(m + n + 1)$ **passa** de $mn$. Na foto acima, isso ocorre em $k = 445$. Além daí, guardar camadas é pior que guardar a foto.

```conta
Até onde vale a pena
k(m + n + 1) < mn | a foto comprimida precisa ocupar menos
1.801\,k < 800.000 | com $m = 1000$ e $n = 800$
k < 444,2 | divida: $800.000 \div 1.801$
k \leq 444 | com 445 já ocupa mais que a foto inteira
```

## Por que a diagonal é difícil

Uma linha **em pé** é posto 1. A mesma linha, na **diagonal**, é a matriz identidade: posto cheio, todos os $\sigma$ iguais, impossível de resumir. A SVD enxerga linhas e colunas, e se atrapalha com o que está torto. Por isso, girar um pouco a foto pode mudar muito a compressão.

```conta
A diagonal, em 3×3
I = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{pmatrix} | uma linha torta de três pontos
I^TI = I \Rightarrow \sigma = 1, 1, 1 | os três valores são iguais: nenhum é menos importante
\frac{\sigma_1^2}{\sigma_1^2 + \sigma_2^2 + \sigma_3^2} = \frac{1}{3} | uma camada guarda só um terço da imagem
```

## E o JPEG?

O JPEG não usa SVD. Ele corta a foto em quadrados de $8 \times 8$ e troca de [base](/conceitos/mudanca-de-base) para ondas, parente de [Fourier](/conceitos/transformada-discreta-de-fourier). A vantagem: a base é **fixa**, então não é preciso guardá-la. Na SVD, $U$ e $V$ são feitos sob medida, e isso ocupa lugar. O princípio é o mesmo: uma base boa e poucos coeficientes grandes.

> [!sim] Onde a SVD ganha
>
> Em **muitas** imagens parecidas. Ponha mil rostos em uma matriz, um por linha. As primeiras direções são “rostos médios” que servem para todos, e cada pessoa vira uma lista de uns 100 números. Um dos primeiros sistemas de reconhecimento facial funcionava assim.

## Em cores

São três tabelas, vermelho, verde e azul. Faça a SVD de cada uma.

## Treine

**1.** Posto de um tabuleiro de xadrez $8 \times 8$ de 0 e 1.

> [!resposta] Ver a resposta
>
> As linhas ímpares são todas iguais, $0, 1, 0, 1, \dots$, e as pares também, $1, 0, 1, 0, \dots$
>
> São dois tipos de linha, e um não é múltiplo do outro: posto **$2$**.

**2.** $500 \times 500$ com $k = 25$. Quantos números?

> [!resposta] Ver a resposta
>
> Por camada: $500 + 500 + 1 = 1.001$.
>
> Total: $25 \cdot 1.001 =$ **$25.025$**.
>
> A foto inteira tem $500 \cdot 500 = 250.000$: quase **dez vezes** mais.

**3.** Por que uma foto de chuvisco não comprime?

> [!resposta] Ver a resposta
>
> Porque não tem **padrão**: os $\sigma$ quase não caem.
