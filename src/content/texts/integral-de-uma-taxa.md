> [!definicao]
>
> Se você conhece a **taxa** com que uma quantidade muda, a integral da taxa é a **variação total**:

$$
\int_a^b F'(t)\, dt = F(b) - F(a) \qquad\Rightarrow\qquad F(b) = F(a) + \int_a^b F'(t)\, dt
$$

> [!analogia] O hidrômetro quebrado
>
> O marcador da caixa d'água quebrou, mas você anotou a **vazão** da torneira o dia todo. Dá para saber quanto entrou? Dá: vazão vezes tempo, somando cada trecho. Só não dá para saber quanto há **na caixa**, porque ninguém disse quanto havia no começo. É para isso que existe o “valor inicial”.

```figura
titulo: Embaixo da vazão está a água que entrou
plano: -0.4 8.4 -5.8 5.8
altura: 290
controle: t 0.25 8 3 0.25
leitura: em {t} h: vazão {3*cos(0.6*t)} L/h   acumulado {5*sen(0.6*t)} L
curva verde: 3*cos(0.6*x) 0 8
area verde: 3*cos(0.6*x) 0 t
curva lilas: 5*sen(0.6*x) 0 8
ponto ambar: t 3*cos(0.6*t)
ponto lilas: t 5*sen(0.6*t)
```

Enquanto a vazão, em verde, é positiva, o acumulado, em lilás, sobe. Quando ela fica negativa, a água está **saindo**, e ele desce.

## De onde vem

```conta
Somar mudancinhas
\Delta F \approx F'(t) \cdot \Delta t | em um tempinho, a mudança é a rapidez vezes o tempo
\Delta F_1 + \Delta F_2 + \ldots = F(b) - F(a) | somar todas as mudanças dá a mudança total
\int_a^b F'(t)\, dt = F(b) - F(a) | tempinhos minúsculos: a soma vira integral
F(b) = F(a) + \int_a^b F'(t)\, dt | passe o valor inicial para o outro lado
```

## Usar

**Um tanque tem 50 L. Entra água a $6t$ litros por minuto. Quanto há depois de 5 minutos?**

```conta
A conta inteira
\int_0^5 6t\, dt = \left[3t^2\right]_0^5 | antiderive: $6 \cdot \frac{t^2}{2} = 3t^2$
= 3 \cdot 25 - 0 = 75\ \text{L} | o que entrou; (L/min) vezes min dá litros
50 + 75 = 125\ \text{L} | some o que já havia
```

Confira minuto a minuto, com a vazão do meio de cada um: $3 + 9 + 15 + 21 + 27 = 75$.

## Entra e sai ao mesmo tempo

Taxa líquida = entrada menos saída.

**Público de uma feira: entram $120 - 10t$ pessoas por hora e saem $20t$, com $t$ em horas. Quantas há, no máximo?**

```conta
Quando enche mais, e quanto
(120 - 10t) - 20t = 120 - 30t | entrada menos saída: a taxa líquida
120 - 30t = 0 \Rightarrow t = 4 | até as 4 horas a feira enche; depois, esvazia
\int_0^4 (120 - 30t)\, dt = \left[120t - 15t^2\right]_0^4 | some o saldo de cada instante até o pico
= 480 - 240 = 240\ \text{pessoas} | $15 \cdot 16 = 240$
```

Confira dos dois lados do pico: em $t = 3$ há $360 - 135 = 225$ pessoas, e em $t = 5$, $600 - 375 = 225$. As duas são menores que 240.

> [!sim] O pico não é quando mais gente entra
>
> A maior entrada é no começo. O maior público é quando a entrada **empata** com a saída.

## Deslocamento e distância

| Pergunta | Conta |
| --- | --- |
| onde parou em relação ao começo? | $\int v\, dt$ |
| quanto andou ao todo? | $\int \lvert v \rvert\, dt$ |
| onde está? | $s(a) + \int v\, dt$ |

**$v(t) = t^2 - 4t + 3$, de 0 a 3.**

```conta
Onde muda de sentido
t^2 - 4t + 3 = (t - 1)(t - 3) | fatore: soma 4, produto 3
v(0) = 3 > 0 \qquad v(2) = 4 - 8 + 3 = -1 < 0 | vai para a frente até $t = 1$, e volta de 1 a 3
S(t) = \frac{t^3}{3} - 2t^2 + 3t | a antiderivada da velocidade
```

```conta
Deslocamento e distância
S(0) = 0 \qquad S(1) = \frac{1}{3} - 2 + 3 = \frac{4}{3} | quanto avançou no primeiro trecho
S(3) = 9 - 18 + 9 = 0 | no fim, está onde começou
\text{deslocamento} = S(3) - S(0) = 0 | fim menos começo
\text{ida} = \frac{4}{3} \qquad \text{volta} = S(3) - S(1) = -\frac{4}{3} | um trecho de cada vez
\text{distância} = \frac{4}{3} + \frac{4}{3} = \frac{8}{3} \approx 2,67\ \text{m} | some sem o sinal
```

Voltou ao ponto de partida, depois de andar 2,67 metros.

## O mesmo desenho, muitos assuntos

| Taxa | Integral |
| --- | --- |
| velocidade | deslocamento |
| aceleração | mudança de velocidade |
| potência | energia |
| custo marginal | aumento do custo |
| novos casos por dia | casos no período |
| corrente elétrica | carga |

> [!nao] Confundir taxa com quantidade
>
> “A taxa caiu” não é “diminuiu”. Se os novos casos caíram de 900 para 700 por dia, o total ainda **subiu 700** hoje.

> [!nao] Esquecer o valor inicial
>
> A integral dá a **mudança**. Para o valor, some de onde partiu.

## Indo mais fundo: navegar sem ver nada

Um submarino não recebe GPS. Como sabe onde está? Ele carrega sensores de **aceleração**. Integrando uma vez, tem a velocidade. Integrando outra, a posição. É a **navegação inercial**, que levou as naves Apollo à Lua e está, em miniatura, no seu celular.

Ela tem um defeito cruel. Se o sensor erra um pouquinho, sempre para o mesmo lado, a primeira integral transforma o erro constante em um que cresce com $t$. A segunda, em um que cresce com $\frac{t^2}{2}$. Um erro de **um milésimo** de m/s² vira 6,5 quilômetros em **uma hora**.

```conta
O erro, integrado duas vezes
\int_0^t 0,001\, dt = 0,001t | o erro na velocidade cresce a cada segundo
\int_0^t 0,001t\, dt = 0,0005t^2 | o erro na posição cresce com o quadrado
t = 3.600\ \text{s} \Rightarrow 0,0005 \cdot 12.960.000 = 6.480\ \text{m} | uma hora: 6,5 km
```

Por isso esses sistemas precisam se corrigir de vez em quando, com o GPS, com as estrelas ou com um mapa do fundo do mar. Integrar acumula tudo, **inclusive o erro**.

## Treine

**1.** Uma vela queima a $0,5$ cm por hora. Quanto queima em 6 horas?

> [!resposta] Ver a resposta
>
> A taxa é constante: $\int_0^6 0,5\, dt = 0,5 \cdot 6$ = **3 cm**.

**2.** $v(t) = 6 - 2t$, de 0 a 4. Deslocamento e distância?

> [!resposta] Ver a resposta
>
> Antiderivada: $6t - t^2$. Deslocamento: $(24 - 16) - 0$ = **8**.
>
> A velocidade zera em $t = 3$: antes vai, depois volta.
>
> Ida, de 0 a 3: $18 - 9 = 9$. Volta, de 3 a 4: $8 - 9 = -1$.
>
> Distância: $9 + 1$ = **10**.

**3.** Uma conta tem R\$ 200 e recebe $30 + 4t$ reais por mês. Quanto há em 5 meses?

> [!resposta] Ver a resposta
>
> Entrou: $\int_0^5 (30 + 4t)\, dt = \left[30t + 2t^2\right]_0^5 = 150 + 50 = 200$ reais.
>
> Some o que já havia: $200 + 200$ = **R\$ 400**.
