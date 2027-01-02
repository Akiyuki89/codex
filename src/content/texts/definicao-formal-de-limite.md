> [!definicao]
>
> $\lim_{x \to a} f(x) = L$ quer dizer: para **qualquer** tolerância $\varepsilon > 0$ na saída, **existe** uma distância $\delta > 0$ na entrada que garante a tolerância.

$$
0 < \lvert x - a \rvert < \lilas{\delta} \quad\Rightarrow\quad \lvert f(x) - L \rvert < \verde{\varepsilon}
$$

> [!analogia] A fábrica de parafusos
>
> O cliente diz: “quero parafusos de 10 mm, com erro menor que **0,1 mm**”. A engenheira responde: “então mantenho a máquina a menos de **2 graus** da temperatura certa”. O cliente volta, exigente: “erro menor que 0,01”. Ela: “a menos de 0,2 grau”. Se ela tem resposta para **toda** exigência, a máquina é confiável. O erro do cliente é o $\varepsilon$ (épsilon). A folga da máquina é o $\delta$ (delta).

```figura
titulo: Encolha a faixa verde: há sempre uma faixa lilás que serve
plano: 0 4 0 9
altura: 280
controle: eps 0.25 2 1.5 0.25
leitura: ε = {eps}   δ = {eps/2}
retangulo verde: 0 5-eps 4 2*eps
retangulo lilas: 2-eps/2 0 eps 9
curva neutro: 2*x+1
ponto ambar: 2 5
```

A função é $2x + 1$, e o limite em 2 é 5. Enquanto $x$ estiver na faixa lilás, a reta fica dentro da verde.

## Ler a frase, pedaço por pedaço

| Símbolo | Em português |
| --- | --- |
| $\lvert f(x) - L \rvert < \varepsilon$ | a saída está a menos de $\varepsilon$ do limite |
| $\lvert x - a \rvert < \delta$ | a entrada está a menos de $\delta$ do ponto |
| $0 < \lvert x - a \rvert$ | e **não é** o ponto |
| para todo $\varepsilon$ | o adversário escolhe, tão cruel quanto quiser |
| existe $\delta$ | você só precisa achar **um** que funcione |

> [!atencao] A ordem importa
>
> Primeiro vem o $\varepsilon$. **Depois** você escolhe o $\delta$, que pode depender dele. Quem escolhe o $\delta$ antes de ouvir a exigência perde o jogo.

## Provar que um limite é verdadeiro

**Mostre que $\lim_{x \to 2} (2x + 1) = 5$.**

```conta
Rascunho: do erro até o $\delta$
\lvert (2x + 1) - 5 \rvert = \lvert 2x - 4 \rvert | a distância entre a saída e o limite
= 2\lvert x - 2 \rvert | ponha o 2 em evidência: apareceu a distância da entrada
2\lvert x - 2 \rvert < \varepsilon | é isto que o adversário exige
\lvert x - 2 \rvert < \frac{\varepsilon}{2} | divida por 2
\delta = \frac{\varepsilon}{2} | a resposta para qualquer exigência
```

Com números: ele exige $\varepsilon = 0,01$. Você responde $\delta = 0,005$. Teste $x = 2,004$: a saída é $5,008$, e o erro, $0,008$, menor que $0,01$.

Agora o texto da prova, na ordem certa: *Dado $\varepsilon > 0$, tome $\delta = \frac{\varepsilon}{2}$. Se $0 < \lvert x - 2 \rvert < \delta$, então $\lvert (2x + 1) - 5 \rvert = 2\lvert x - 2 \rvert < 2\delta = \varepsilon$.* Fim.

> [!sim] Rascunho e prova andam ao contrário
>
> No rascunho, você parte do erro e **descobre** o $\delta$. Na prova, começa pelo $\delta$, como se tivesse adivinhado, e chega ao erro.

## Quando não é uma reta

**Mostre que $\lim_{x \to 3} x^2 = 9$.**

```conta
Domar o fator que atrapalha
\lvert x^2 - 9 \rvert = \lvert x - 3 \rvert \cdot \lvert x + 3 \rvert | o erro, fatorado; o $\lvert x + 3 \rvert$ muda com $x$
\lvert x - 3 \rvert < 1 \Rightarrow 2 < x < 4 | prometa ficar a menos de 1 do 3
5 < x + 3 < 7 \Rightarrow \lvert x + 3 \rvert < 7 | some 3: o fator chato não passa de 7
\lvert x^2 - 9 \rvert < 7\lvert x - 3 \rvert | troque pelo teto
7\lvert x - 3 \rvert < \varepsilon \Leftarrow \lvert x - 3 \rvert < \frac{\varepsilon}{7} | a segunda promessa
\delta = \text{o menor entre } 1 \text{ e } \frac{\varepsilon}{7} | cumpra as duas: fique com a mais apertada
```

Com $\varepsilon = 0,1$: $\delta = \frac{0,1}{7} \approx 0,014$. Teste $x = 3,01$: $3,01^2 = 9,0601$, erro $0,0601$. Passou.

## Provar que não existe

Basta **um** $\varepsilon$ que derrube todo $\delta$. No degrau em que a esquerda vale 2 e a direita, 4, exija $\varepsilon = 0,5$. Por mais perto que você fique, sempre haverá pontos com valor 2 e pontos com valor 4.

```conta
Nenhum $L$ serve
\lvert 2 - L \rvert < 0,5 \quad \text{e} \quad \lvert 4 - L \rvert < 0,5 | o que $L$ teria de cumprir
\lvert 4 - 2 \rvert \le \lvert 4 - L \rvert + \lvert L - 2 \rvert | ir de 2 a 4 passando por $L$ nunca é mais curto
2 < 0,5 + 0,5 = 1 | impossível: 2 não é menor que 1. O limite **não existe**
```

> [!nao] “Quanto menor o delta, melhor prova”
>
> Se um $\delta$ serve, qualquer menor também serve. Não há prêmio por achar o maior nem o menor. Basta **um**, com a justificativa.

## Preciso disso para calcular?

Não. Ninguém calcula limites com épsilon e delta. A definição serve para **ter certeza** de que as [propriedades](/conceitos/propriedades-dos-limites) são verdadeiras. Provadas uma vez, você usa as regras tranquilo.

## Indo mais fundo: por que foi preciso inventar isso

Newton e Leibniz trabalhavam com quantidades “infinitamente pequenas”, que ora eram zero, ora não eram. Em 1734, o bispo **George Berkeley** debochou delas: seriam “os fantasmas de quantidades que já se foram”. A crítica era justa. As contas funcionavam, e ninguém sabia dizer por quê.

No século XIX, **Cauchy** e depois **Weierstrass** trocaram o “infinitamente pequeno” pelo jogo do $\varepsilon$ e do $\delta$. Nele só há números comuns e desigualdades. Nenhum fantasma.

A mesma estrutura, de uma **exigência** seguida de uma **resposta**, serve para o infinito. $\lim_{x \to \infty} f(x) = L$ quer dizer: para todo $\varepsilon$, existe um ponto $M$ a partir do qual o erro é **sempre** menor que $\varepsilon$. Para $\frac{1}{x} \to 0$: $\frac{1}{x} < \varepsilon$ quando $x > \frac{1}{\varepsilon}$. Com $\varepsilon = 0,001$, a resposta é $M = 1.000$.

## Treine

**1.** Para $\lim_{x \to 1} (5x - 2) = 3$, que $\delta$ responde a $\varepsilon = 0,1$?

> [!resposta] Ver a resposta
>
> O erro: $\lvert (5x - 2) - 3 \rvert = \lvert 5x - 5 \rvert = 5\lvert x - 1 \rvert$.
>
> $$
> 5\lvert x - 1 \rvert < 0,1 \quad\Rightarrow\quad \lvert x - 1 \rvert < 0,02
> $$
>
> **$\delta = 0,02$**.

**2.** E em geral?

> [!resposta] Ver a resposta
>
> $5\lvert x - 1 \rvert < \varepsilon$ pede $\lvert x - 1 \rvert < \frac{\varepsilon}{5}$.
>
> **$\delta = \frac{\varepsilon}{5}$**: a tolerância dividida pela inclinação da reta.

**3.** Por que a definição pede $0 < \lvert x - a \rvert$?

> [!resposta] Ver a resposta
>
> Para deixar o próprio ponto de fora. O valor de $f(a)$, se existir, não interfere no limite.
