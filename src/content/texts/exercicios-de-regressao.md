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

## Fácil

**1.** A reta é $\hat{y} = 20 + 3x$. O que ela prevê para $x = 10$?

> [!resposta] Ver a resolução
>
> $20 + 30 = 50$

**2.** Nessa reta, o que o 3 quer dizer?

> [!resposta] Ver a resolução
>
> Uma unidade a mais em $x$ vem com **3 a mais** em $y$, em média.

**3.** O valor real em $x = 10$ foi 46. Qual o resíduo?

> [!resposta] Ver a resolução
>
> $46 - 50 = -4$: ficou abaixo da reta.

**4.** A reta de regressão passa sempre por que ponto?

> [!resposta] Ver a resolução
>
> Pelo ponto das médias, $(\bar{x}, \bar{y})$.

**5.** $r = 0,9$. Quanto vale $R^2$?

> [!resposta] Ver a resolução
>
> $0,81$: a reta explica 81% da variação.

## Médio

**6.** Ache a melhor reta para os pontos do desenho, $(1, 1)$, $(2, 3)$, $(3, 2)$, $(4, 6)$.

> [!resposta] Ver a resolução
>
> Médias 2,5 e 3. Produtos: $3 + 0 - 0,5 + 4,5 = 7$. Quadrados: $2,25 + 0,25 + 0,25 + 2,25 = 5$.
>
> $b = 1,4$ e $a = 3 - 3,5 = -0,5$.
>
> $\hat{y} = -0,5 + 1,4x$. Confira no controle.

**7.** Quanto é $R^2$ nesse ajuste?

> [!resposta] Ver a resolução
>
> Total: $4 + 0 + 1 + 9 = 14$. Resíduos: $14 - 1,4 \cdot 7 = 4,2$.
>
> $1 - \frac{4,2}{14} = 0,7$

**8.** Uma reta feita com crianças de 2 a 10 anos dá altura $= 77 + 6 \cdot$ idade. O que ela prevê aos 40? Por que é absurdo?

> [!resposta] Ver a resolução
>
> 317 cm. A reta só vale **onde havia dados**: gente para de crescer.

**9.** Uma turma tirou, em média, 60, com desvio 10, nas duas provas, e $r = 0,5$. Ana tirou 80 na primeira. Previsão para a segunda?

> [!resposta] Ver a resolução
>
> Dois desvios acima viram $0,5 \cdot 2 = 1$: **70**. Não piorou: parte dos 80 foi sorte.

**10.** Preço $= 50 + 4 \cdot$ m² $- 2 \cdot$ idade. Compare um imóvel de 80 m² e 10 anos com um igual de 20 anos.

> [!resposta] Ver a resolução
>
> $50 + 320 - 20 = 350$. O de 20 anos: 20 a menos, **330**.

## Difícil

**11.** Em $\ln\frac{p}{1 - p} = -4 + 0,1x$, com $x$ a pontuação, ache $p$ para $x = 40$ e para $x = 60$.

> [!resposta] Ver a resolução
>
> $x = 40$: odds $e^0 = 1$, $p = 50\%$.
>
> $x = 60$: $e^2 \approx 7,39$, $p \approx 88\%$.

**12.** A melhor reta que passa **pela origem**, $y = bx$, para os mesmos pontos do desenho: ache $b$.

> [!resposta] Ver a resolução
>
> Minimize $\sum (y - bx)^2$: $b = \frac{\sum xy}{\sum x^2} = \frac{1 + 6 + 6 + 24}{30} = \frac{37}{30} \approx 1,23$

**13.** Regredindo $y$ em $x$, a inclinação é 0,8; regredindo $x$ em $y$, é 0,45. Quanto é $r$? Por que uma não é o inverso da outra?

> [!resposta] Ver a resolução
>
> $b_{yx} \cdot b_{xy} = r^2 = 0,36$: $r = 0,6$.
>
> Uma minimiza erros **em pé**; a outra, deitados. Só coincidem se os pontos estão em reta.

**14.** Os dados seguem $y = Ae^{kx}$. Como ajustar com uma reta? Faça com $(0, 2)$, $(1, 6)$, $(2, 18)$.

> [!resposta] Ver a resolução
>
> $\ln y = \ln A + kx$: ajuste a reta em $\ln y$.
>
> Aqui a cada passo triplica: $k = \ln 3 \approx 1,1$ e $A = 2$. Ajuste exato.

**15.** Um modelo com 10 variáveis em 12 dados tem $R^2 = 0,95$. Ache o ajustado.

> [!resposta] Ver a resolução
>
> $1 - (1 - 0,95)\frac{12 - 1}{12 - 10 - 1} = 1 - 0,05 \cdot 11 = 0,45$.
>
> Com quase tantas variáveis quanto dados, a reta **decora**.

## Muito difícil

**16.** Um radar é instalado nas 10 esquinas com mais acidentes do ano. No ano seguinte, eles caem 30%. O radar funcionou?

> [!resposta] Ver a resolução
>
> Não dá para saber. As piores de um ano tiveram, em parte, **azar**; melhorariam mesmo sem radar.
>
> Compare com esquinas igualmente ruins, sem radar, escolhidas por sorteio.

**17.** Em uma regressão com horas de estudo e horas de sono, as duas juntas somam sempre 16. O que acontece com os coeficientes?

> [!resposta] Ver a resolução
>
> Sono $= 16 - $ estudo: uma é função da outra. $A^TA$ não tem inversa: há **infinitas** soluções iguais.
>
> “Uma hora a mais de estudo com o mesmo sono” não existe nesses dados. Tire uma das duas.

**18.** Mostre que os resíduos da melhor reta somam zero e não têm correlação com $x$.

> [!resposta] Ver a resolução
>
> Minimize $S = \sum (y - a - bx)^2$.
>
> $\frac{\partial S}{\partial a} = -2\sum e_i = 0$: somam zero.
>
> $\frac{\partial S}{\partial b} = -2\sum x_ie_i = 0$: com a soma zero, covariância zero.
>
> O que sobrou não tem mais **reta** nenhuma dentro.

**19.** Faça a regressão de salário em anos de estudo, deixando de fora a “ajuda da família”, que aumenta os dois. A inclinação sai grande ou pequena demais? Escreva a conta.

> [!resposta] Ver a resolução
>
> Verdade: $y = a + bx + cw$, e $w$ anda com $x$: $w = d + gx + \cdots$.
>
> A reta só com $x$ acha $b + cg$. Com $c > 0$ e $g > 0$: grande **demais**.
>
> É o viés da variável omitida. O estudo leva o crédito da família.

**20.** Você aumenta um polinômio de grau 1 até 9 para 10 pontos. O erro **nos pontos** só cai. Por que o de grau 9 é o pior? Como escolher o grau?

> [!resposta] Ver a resolução
>
> Com 10 pontos, o grau 9 passa por todos: erro zero, e balança loucamente entre eles. Aprendeu o **ruído**.
>
> Esconda um ponto de cada vez, ajuste nos outros nove e meça o erro no escondido.
>
> Escolha o grau com o menor erro médio nos escondidos. É a validação cruzada.

## Errou algum? Volte aqui

- **1, 2, 4, 6, 8, 12, 13 e 14:** [Reta de regressão](/conceitos/reta-de-regressao)
- **3 e 18:** [Resíduos](/conceitos/residuos-da-regressao)
- **5, 7, 15 e 20:** [Coeficiente de determinação (R²)](/conceitos/coeficiente-de-determinacao)
- **9 e 16:** [Regressão à média](/conceitos/regressao-a-media)
- **10, 17 e 19:** [Regressão com várias variáveis](/conceitos/regressao-com-varias-variaveis)
- **11:** [Regressão logística em fórmulas](/conceitos/regressao-logistica-em-formulas)
