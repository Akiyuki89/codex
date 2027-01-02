> [!analogia] O elástico em cada ponto
>
> Pregue os pontos em uma tábua e ponha uma vara no meio. Ligue cada ponto à vara com um elástico **em pé**. Solte. A vara treme e para onde o puxão total é o menor. Essa posição é a reta de regressão. Um ponto muito longe puxa forte: cuidado com ele.

```figura
titulo: Ajuste você
plano: -0.4 5.4 -0.6 8.6
controle: b 0 3 0.5 0.1
leitura: inclinação {b}; soma dos quadrados {(1-3-b*(1-2.5))^2+(3-3-b*(2-2.5))^2+(2-3-b*(3-2.5))^2+(6-3-b*(4-2.5))^2}
curva verde: 3+b*(x-2.5) 0 5
segmento ambar: 1 1 1 3+b*(1-2.5)
segmento ambar: 2 3 2 3+b*(2-2.5)
segmento ambar: 3 2 3 3+b*(3-2.5)
segmento ambar: 4 6 4 3+b*(4-2.5)
ponto lilas: 1 1
ponto lilas: 2 3
ponto lilas: 3 2
ponto lilas: 4 6
```

## Um exercício feito do começo ao fim

Uma reta que não está na lista: **ache a melhor reta para $(1, 2)$, $(2, 4)$, $(3, 5)$ e $(4, 5)$, e confira os resíduos.**

```conta
Os dois números da reta
\bar{x} = 2,5 \qquad \bar{y} = 4 | o centro dos pontos, por onde a reta vai passar
(-1,5)(-2) + 0 + 0,5 + 1,5 = 5 | produtos dos desvios; no segundo ponto, o desvio de $y$ é zero
2,25 + 0,25 + 0,25 + 2,25 = 5 | quadrados dos desvios de $x$
b = \frac{5}{5} = 1 | inclinação: quanto $y$ acompanha, por unidade de $x$
a = 4 - 1 \cdot 2,5 = 1,5 | o começo é ajustado para passar pelo centro
\hat{y} = 1,5 + x | a reta
-0,5;\ 0,5;\ 0,5;\ -0,5 | prova real: os resíduos (real menos previsto) somam **zero**
```

## Fácil

**1.** A reta é $\hat{y} = 20 + 3x$. O que ela prevê para $x = 10$?

> [!resposta] Ver a resolução
>
> Ponha 10 no lugar de $x$. Primeiro a multiplicação:
>
> $$
> \hat{y} = 20 + 3 \cdot 10 = 50
> $$

**2.** Nessa reta, o que o 3 quer dizer?

> [!resposta] Ver a resolução
>
> É a inclinação. Passe de $x$ para $x + 1$: $20 + 3(x + 1)$ é 3 a mais que $20 + 3x$.
>
> Uma unidade a mais em $x$ vem com **3 a mais** em $y$, em média. Não quer dizer que $x$ **causa** o aumento.

**3.** O valor real em $x = 10$ foi 46. Qual o resíduo?

> [!resposta] Ver a resolução
>
> Resíduo é o real menos o previsto:
>
> $$
> 46 - 50 = -4
> $$
>
> Negativo: o ponto ficou **abaixo** da reta.

**4.** A reta de regressão passa sempre por que ponto?

> [!resposta] Ver a resolução
>
> Pelo ponto das médias, $(\bar{x}, \bar{y})$.
>
> O motivo está na conta do começo da reta: $a = \bar{y} - b\bar{x}$. Ponha $x = \bar{x}$: $\hat{y} = \bar{y} - b\bar{x} + b\bar{x} = \bar{y}$.

**5.** $r = 0,9$. Quanto vale $R^2$?

> [!resposta] Ver a resolução
>
> Com uma variável só, $R^2$ é o quadrado de $r$:
>
> $$
> 0,9^2 = 0,81
> $$
>
> A reta explica **81%** da variação de $y$. Os outros 19% ficam nos resíduos.

## Médio

**6.** Ache a melhor reta para os pontos do desenho, $(1, 1)$, $(2, 3)$, $(3, 2)$, $(4, 6)$.

> [!resposta] Ver a resolução
>
> **Médias:** $\bar{x} = \frac{10}{4} = 2,5$ e $\bar{y} = \frac{12}{4} = 3$.
>
> **Desvios:** $x$: $-1,5;\ -0,5;\ 0,5;\ 1,5$. $y$: $-2;\ 0;\ -1;\ 3$.
>
> **Produtos:** $3 + 0 - 0,5 + 4,5 = 7$. **Quadrados de $x$:** $2,25 + 0,25 + 0,25 + 2,25 = 5$.
>
> $$
> b = \frac{7}{5} = 1,4 \qquad a = 3 - 1,4 \cdot 2,5 = -0,5
> $$
>
> $\hat{y} = -0,5 + 1,4x$. Confira no controle do desenho.

**7.** Quanto é $R^2$ nesse ajuste?

> [!resposta] Ver a resolução
>
> **Variação total:** quadrados dos desvios de $y$: $4 + 0 + 1 + 9 = 14$.
>
> **O que a reta prevê:** $0,9;\ 2,3;\ 3,7;\ 5,1$. **Resíduos:** $0,1;\ 0,7;\ -1,7;\ 0,9$. Ao quadrado: $0,01 + 0,49 + 2,89 + 0,81 = 4,2$.
>
> $$
> R^2 = 1 - \frac{4,2}{14} = 1 - 0,3 = 0,7
> $$
>
> A reta explica 70%.

**8.** Uma reta feita com crianças de 2 a 10 anos dá altura $= 77 + 6 \cdot$ idade. O que ela prevê aos 40? Por que é absurdo?

> [!resposta] Ver a resolução
>
> $77 + 6 \cdot 40 = 317$ cm: uma pessoa de mais de 3 metros.
>
> A reta foi feita entre 2 e 10 anos, e só vale **onde havia dados**. Fora dali, ninguém a conferiu, e gente para de crescer. Isso se chama extrapolar.

**9.** Uma turma tirou, em média, 60, com desvio 10, nas duas provas, e $r = 0,5$. Ana tirou 80 na primeira. Previsão para a segunda?

> [!resposta] Ver a resolução
>
> **Meça em desvios.** Ana ficou $\frac{80 - 60}{10} = 2$ desvios acima.
>
> **A previsão** anda só $r$ vezes isso: $0,5 \cdot 2 = 1$ desvio.
>
> $$
> 60 + 1 \cdot 10 = 70
> $$
>
> Ana não piorou. Para tirar 80 são precisos saber e sorte, e a sorte não se repete de encomenda. É a regressão à média.

**10.** Preço $= 50 + 4 \cdot$ m² $- 2 \cdot$ idade. Compare um imóvel de 80 m² e 10 anos com um igual de 20 anos.

> [!resposta] Ver a resolução
>
> Ponha os números:
>
> $$
> 50 + 4 \cdot 80 - 2 \cdot 10 = 50 + 320 - 20 = 350
> $$
>
> **Com 20 anos**, a mesma área: muda só o último termo, $-2 \cdot 20 = -40$. Dá **330**.
>
> Cada coeficiente responde: “mudando só esta variável, quanto muda o preço?”. Dez anos a mais, 20 a menos.

## Difícil

**11.** Em $\ln\frac{p}{1 - p} = -4 + 0,1x$, com $x$ a pontuação, ache $p$ para $x = 40$ e para $x = 60$.

> [!resposta] Ver a resolução
>
> **$x = 40$:** $-4 + 0,1 \cdot 40 = 0$. O logaritmo das odds é 0, e as odds são $e^0 = 1$: um para um, $p = 50\%$.
>
> **$x = 60$:** $-4 + 6 = 2$. Odds $e^2 \approx 7,39$. De odds para chance:
>
> $$
> p = \frac{7,39}{1 + 7,39} \approx 0,88
> $$
>
> **88%**. A reta está no logaritmo das odds; em $p$, é uma curva em S que nunca passa de 1.

**12.** A melhor reta que passa **pela origem**, $y = bx$, para os mesmos pontos do desenho: ache $b$.

> [!resposta] Ver a resolução
>
> Sem o $a$, há um número só para achar. Minimize a soma dos quadrados dos erros:
>
> $$
> S(b) = \sum (y - bx)^2
> $$
>
> Derive e iguale a zero: $-2\sum x(y - bx) = 0$, ou $\sum xy = b\sum x^2$.
>
> **Somas:** $1 \cdot 1 + 2 \cdot 3 + 3 \cdot 2 + 4 \cdot 6 = 37$ e $1 + 4 + 9 + 16 = 30$.
>
> $$
> b = \frac{37}{30} \approx 1,23
> $$
>
> É menor que $1,4$: presa na origem, a reta não pode começar em $-0,5$.

**13.** Regredindo $y$ em $x$, a inclinação é 0,8; regredindo $x$ em $y$, é 0,45. Quanto é $r$? Por que uma não é o inverso da outra?

> [!resposta] Ver a resolução
>
> As duas inclinações têm a mesma soma em cima: $b_{yx} = \frac{S_{xy}}{S_{xx}}$ e $b_{xy} = \frac{S_{xy}}{S_{yy}}$. Multiplique:
>
> $$
> b_{yx} \cdot b_{xy} = \frac{S_{xy}^2}{S_{xx}S_{yy}} = r^2
> $$
>
> $0,8 \cdot 0,45 = 0,36$, e $r = \sqrt{0,36} = 0,6$. Positivo, como as inclinações.
>
> **Por que não são inversas:** uma mede erros **em pé**, em $y$; a outra, deitados, em $x$. São duas retas diferentes. Só coincidem quando $r^2 = 1$, com os pontos em reta.

**14.** Os dados seguem $y = Ae^{kx}$. Como ajustar com uma reta? Faça com $(0, 2)$, $(1, 6)$, $(2, 18)$.

> [!resposta] Ver a resolução
>
> Tome o logaritmo dos dois lados: produto vira soma, e o expoente desce.
>
> $$
> \ln y = \ln A + kx
> $$
>
> É uma reta em $x$, com começo $\ln A$ e inclinação $k$. Ajuste $\ln y$.
>
> **Nos pontos:** $\ln 2,\ \ln 6,\ \ln 18$. De um para o outro soma-se $\ln 3$, porque cada um é o triplo.
>
> $k = \ln 3 \approx 1,1$ e $\ln A = \ln 2$, então $A = 2$.
>
> Confira em $x = 2$: $2e^{2\ln 3} = 2 \cdot 9 = 18$. Ajuste exato.

**15.** Um modelo com 10 variáveis em 12 dados tem $R^2 = 0,95$. Ache o ajustado.

> [!resposta] Ver a resolução
>
> O $R^2$ ajustado cobra um preço por variável. Com $n = 12$ e $k = 10$:
>
> $$
> 1 - (1 - R^2)\frac{n - 1}{n - k - 1}
> $$
>
> **A fração:** $\frac{11}{12 - 10 - 1} = \frac{11}{1} = 11$.
>
> $1 - 0,05 \cdot 11 = 1 - 0,55 = 0,45$.
>
> De 95% para 45%. Com quase tantas variáveis quanto dados, o modelo **decora** os pontos, e isso não é aprender.

## Muito difícil

**16.** Um radar é instalado nas 10 esquinas com mais acidentes do ano. No ano seguinte, eles caem 30%. O radar funcionou?

> [!resposta] Ver a resolução
>
> **Não dá para saber.** As dez foram escolhidas por terem sido as piores **daquele ano**.
>
> O número de um ano é o risco da esquina mais a sorte do ano. Quem ficou no topo tem risco alto e também teve **azar**. No ano seguinte, o azar não se repete igual, e o número cai, com ou sem radar.
>
> **Como saber:** pegue as 20 piores, sorteie 10 para receber o radar e compare. Se as sem radar caem 25% e as com radar caem 30%, o efeito é de uns 5 pontos, e não de 30.

**17.** Em uma regressão com horas de estudo e horas de sono, as duas juntas somam sempre 16. O que acontece com os coeficientes?

> [!resposta] Ver a resolução
>
> Se somam sempre 16, sono $= 16 - $ estudo. Uma coluna é função da outra.
>
> Veja com um exemplo: nota $= 10 + 2 \cdot$ estudo. Como estudo $= 16 - $ sono, a mesma previsão pode ser escrita:
>
> $$
> 10 + 2(16 - \text{sono}) = 42 - 2 \cdot \text{sono}
> $$
>
> Ou $26 + \text{estudo} - \text{sono}$. Todas dão as mesmas notas. Há **infinitas** soluções iguais, e $A^TA$ não tem inversa.
>
> “Uma hora a mais de estudo com o mesmo sono” não existe nesses dados. Tire uma das duas.

**18.** Mostre que os resíduos da melhor reta somam zero e não têm correlação com $x$.

> [!resposta] Ver a resolução
>
> A melhor reta minimiza a soma dos quadrados dos resíduos $e_i = y_i - a - bx_i$:
>
> $$
> S(a, b) = \sum (y_i - a - bx_i)^2
> $$
>
> **Derive em $a$.** A derivada de dentro é $-1$: $-2\sum e_i = 0$. Os resíduos **somam zero**.
>
> **Derive em $b$.** A de dentro é $-x_i$: $-2\sum x_ie_i = 0$.
>
> **A covariância** entre $x$ e $e$ é a média de $x_ie_i$ menos o produto das médias: $0 - \bar{x} \cdot 0 = 0$. Sem correlação.
>
> **Confira** com o exercício 6: resíduos $0,1;\ 0,7;\ -1,7;\ 0,9$. Somam 0. E $0,1 + 1,4 - 5,1 + 3,6 = 0$.
>
> O que sobrou não tem mais **reta** nenhuma dentro. Se ainda houver uma curva, mude de modelo.

**19.** Faça a regressão de salário em anos de estudo, deixando de fora a “ajuda da família”, que aumenta os dois. A inclinação sai grande ou pequena demais? Escreva a conta.

> [!resposta] Ver a resolução
>
> Escreva a verdade: $y = a + bx + cw$, com $w$ a ajuda da família. Ela aumenta o salário: $c > 0$.
>
> **Ela anda com o estudo:** $w = d + gx + {}$sobra, com $g > 0$.
>
> **Troque $w$ na primeira equação:**
>
> $$
> y = (a + cd) + (b + cg)x + \cdots
> $$
>
> A reta feita só com $x$ acha $b + cg$, e não $b$. Como $cg > 0$, sai grande **demais**.
>
> Com números: se um ano de estudo vale 100 ($b$), a ajuda vale 50 por ponto ($c$), e cada ano de estudo vem com 0,6 ponto de ajuda ($g$), a reta diz $100 + 30 = 130$.
>
> É o viés da variável omitida: o estudo leva o crédito da família.

**20.** Você aumenta um polinômio de grau 1 até 9 para 10 pontos. O erro **nos pontos** só cai. Por que o de grau 9 é o pior? Como escolher o grau?

> [!resposta] Ver a resolução
>
> **O erro nos pontos só cai** porque cada grau a mais inclui os anteriores: com mais liberdade, nunca fica pior.
>
> **Grau 9 em 10 pontos:** são 10 coeficientes para 10 pontos. Passa por todos, erro zero. Entre eles, balança loucamente: aprendeu o **ruído**.
>
> **Como escolher.** Meça o erro onde o modelo não viu a resposta.
>
> 1. Esconda um ponto. 2. Ajuste nos outros nove. 3. Preveja o escondido e anote o erro. 4. Repita com cada ponto e tire a média.
>
> Faça isso para cada grau. O erro cai no começo, chega ao mínimo e volta a subir. Fique com o grau do **mínimo**.
>
> É a validação cruzada. Prever é o teste; lembrar, não.

## Errou algum? Volte aqui

- **1, 2, 4, 6, 8, 12, 13 e 14:** [Reta de regressão](/conceitos/reta-de-regressao)
- **3 e 18:** [Resíduos](/conceitos/residuos-da-regressao)
- **5, 7, 15 e 20:** [Coeficiente de determinação (R²)](/conceitos/coeficiente-de-determinacao)
- **9 e 16:** [Regressão à média](/conceitos/regressao-a-media)
- **10, 17 e 19:** [Regressão com várias variáveis](/conceitos/regressao-com-varias-variaveis)
- **11:** [Regressão logística em fórmulas](/conceitos/regressao-logistica-em-formulas)
