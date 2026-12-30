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

## Usar

**Um tanque tem 50 L. Entra água a $6t$ litros por minuto. Quanto há depois de 5 minutos?**

### 1. Variação

$\int_0^5 6t\, dt = 3 \cdot 25 = 75$

### 2. Valor inicial

$50$

### 3. Some

$50 + 75 = 125$

### 4. Unidade

(L/min) · min = **litros**

## Entra e sai ao mesmo tempo

Taxa líquida = entrada menos saída.

**Público de uma feira: entram $120 - 10t$ pessoas por hora e saem $20t$, com $t$ em horas. Quantas há, no máximo?**

A taxa líquida é $120 - 30t$. Zera em $t = 4$: até ali, a feira enche. O máximo:

$$
\int_0^4 (120 - 30t)\, dt = 480 - 240 = 240 \text{ pessoas}
$$

> [!sim] O pico não é quando mais gente entra
>
> A maior entrada é no começo. O maior público é quando a entrada **empata** com a saída.

## Deslocamento e distância

| Pergunta | Conta |
| --- | --- |
| onde parou em relação ao começo? | $\int v\, dt$ |
| quanto andou ao todo? | $\int \lvert v \rvert\, dt$ |
| onde está? | $s(a) + \int v\, dt$ |

**$v(t) = t^2 - 4t + 3$, de 0 a 3.** Zeros em 1 e 3: positiva antes de 1, negativa depois.

- Deslocamento: $\left[\frac{t^3}{3} - 2t^2 + 3t\right]_0^3 = 0$.
- Distância: $\frac{4}{3} + \frac{4}{3} = \frac{8}{3}$.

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

Ela tem um defeito cruel. Se o sensor erra um pouquinho, sempre para o mesmo lado, a primeira integral transforma o erro constante em um que cresce com $t$. A segunda, em um que cresce com $\frac{t^2}{2}$. Um erro de **um milésimo** de m/s² vira 6,5 quilômetros em **uma hora**. Por isso esses sistemas precisam se corrigir de vez em quando, com o GPS, com as estrelas ou com um mapa do fundo do mar. Integrar acumula tudo, **inclusive o erro**.

## Treine

**1.** Uma vela queima a $0,5$ cm por hora. Quanto queima em 6 horas?

> [!resposta] Ver a resposta
>
> $3$ cm.

**2.** $v(t) = 6 - 2t$, de 0 a 4. Deslocamento e distância?

> [!resposta] Ver a resposta
>
> Deslocamento $24 - 16 = 8$. Muda de sentido em 3: distância $9 + 1 = 10$.

**3.** Uma conta tem R\$ 200 e recebe $30 + 4t$ reais por mês. Quanto há em 5 meses?

> [!resposta] Ver a resposta
>
> $200 + 150 + 50 = 400$ reais.
