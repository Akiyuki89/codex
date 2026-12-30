> [!definicao]
>
> O **teorema de Taylor** diz que o erro do polinômio de grau $n$ é, para algum $c$ entre $a$ e $x$:

$$
R_n(x) = \frac{f^{(n+1)}(c)}{(n + 1)!}(x - a)^{n+1}
$$

Se a derivada nunca passa de $M$ no caminho, $\lvert R_n(x) \rvert \le \frac{M}{(n + 1)!}\lvert x - a \rvert^{n+1}$.

> [!analogia] O orçamento do pedreiro
>
> Um bom pedreiro diz “fica em 5 mil” e completa: “no máximo **200 a mais ou a menos**”. A segunda frase vale tanto quanto a primeira. Um valor aproximado sem a margem de erro não serve para decidir nada. O resto de Taylor é essa margem, com garantia assinada.

```figura
titulo: O erro ao imitar eˣ, conforme o grau
plano: -0.2 2.6 -1 13.5
altura: 280
marcas: 0.5 2
controle: n 0 6 1 1
leitura: em x = 2: aproximação {soma(2^k/fat(k),0,n)}   erro {exp(2)-soma(2^k/fat(k),0,n)}
curva neutro: exp(x) 0 2.55
curva verde: soma(x^k/fat(k),0,n) 0 2.55
segmento erro: 2 soma(2^k/fat(k),0,n) 2 exp(2)
ponto neutro: 2 exp(2)
ponto verde: 2 soma(2^k/fat(k),0,n)
```

## Ler a fórmula

É o **próximo termo** da série, com uma diferença: a derivada está em $c$, um ponto que ninguém conhece. Não faz mal. Você não quer o erro exato, só um **teto**. Então use o pior caso.

## Usar

**Estime $\cos(0,3)$ com $1 - \frac{x^2}{2}$ e diga o erro.**

### 1. Valor

$1 - 0,045 = 0,955$

### 2. Próxima derivada

O termo de grau 3 é zero: vale o grau **4**

### 3. Teto

$\lvert \cos c \rvert \le 1$: $M = 1$

### 4. Erro

$\frac{0,3^4}{24} \approx 0,00034$

O exato é $0,95534$: erro de $0,00034$. O teto foi certeiro.

> [!sim] Pule o termo nulo
>
> No seno e no cosseno, o polinômio de grau 2 já é também o de grau 3. Usar o grau 4 no erro é permitido, e dá um teto bem melhor.

## Quantos termos?

**Calcule $e$ com erro menor que 0,000001.** Em $x = 1$, a derivada é $e^c < 3$. Precisamos de:

$$
\frac{3}{(n + 1)!} < 0,000001 \quad\Rightarrow\quad (n + 1)! > 3\,000\,000
$$

$10! = 3\,628\,800$. Então $n = 9$: **dez termos**, contando o zero.

## Em séries alternadas, mais fácil

Se os sinais trocam e os termos diminuem, o erro é menor que o [primeiro termo de fora](/conceitos/teste-de-leibniz). Para $\operatorname{sen}(0,5) \approx 0,5 - \frac{0,125}{6}$, o erro é menor que $\frac{0,5^5}{120} \approx 0,00026$.

## Dois jeitos de melhorar

| Jeito | Efeito no erro |
| --- | --- |
| aumentar o **grau** | mais um fatorial embaixo |
| chegar **perto** do centro | potência de um número menor |

Na metade da distância, o erro de grau $n$ cai $2^{n+1}$ vezes. Por isso, antes de somar mais termos, **aproxime-se**: para $\operatorname{sen} 100$, tire as voltas completas primeiro.

> [!nao] Achar M no lugar errado
>
> $M$ é o maior valor da derivada em **todo** o caminho de $a$ até $x$, e não só no centro. Para $e^x$ até 2, use $e^2$, e não $e^0$.

> [!nao] Usar n em vez de n + 1
>
> O erro começa no termo que você **não** pôs. Grau 3, erro com a quarta derivada, $4!$ e potência 4.

## A série chega à função?

Uma série de Taylor vale a função quando $R_n(x) \to 0$. Para seno, cosseno e exponencial, o fatorial embaixo vence qualquer potência em cima, para **todo** $x$. É essa a prova de que as três séries valem na reta inteira.

## Indo mais fundo: o valor médio, de novo

Faça $n = 0$ no teorema de Taylor:

$$
f(x) = f(a) + f'(c)(x - a)
$$

É o [teorema do valor médio](/conceitos/teorema-do-valor-medio), sem tirar nem pôr. O teorema de Taylor é ele com mais derivadas: o mesmo $c$ misterioso, a mesma ideia de Rolle por trás da prova.

E as calculadoras? Muitas não usam Taylor puro. O polinômio de Taylor é perfeito no centro e péssimo na borda. Para um botão de seno, é melhor um polinômio que erre **igualmente pouco** em todo o intervalo. Esses se chamam **minimax**, e Chebyshev estudou seus parentes ao projetar peças de máquinas a vapor. Com o mesmo grau, o maior erro pode ser dezenas de vezes menor. Taylor ensina a ideia. A engenharia ajusta os coeficientes.

## Treine

**1.** Teto do erro de $e^{0,1} \approx 1 + 0,1 + 0,005$.

> [!resposta] Ver a resposta
>
> $M < 1,2$: $\frac{1,2 \cdot 0,001}{6} = 0,0002$.

**2.** Quantos termos de $\cos 1 = 1 - \frac{1}{2!} + \frac{1}{4!} - \ldots$ dão erro menor que 0,001?

> [!resposta] Ver a resposta
>
> $\frac{1}{6!} = 0,0014$ não basta; $\frac{1}{8!}$ sim. Some até $\frac{1}{6!}$: 4 termos.

**3.** Por que a reta tangente erra menos em curvas pouco tortas?

> [!resposta] Ver a resposta
>
> O erro de grau 1 tem $f''(c)$. Se ela é pequena, o erro é pequeno.
