> [!definicao]
>
> Um **teste de hipóteses** decide entre a **hipótese nula** $H_0$ (nada de especial, só acaso) e a **alternativa** $H_1$ (há um efeito). Rejeita-se $H_0$ quando os dados seriam muito improváveis se ela fosse verdade.

> [!analogia] O tribunal
>
> O réu é **inocente** até prova em contrário: é a $H_0$. A promotoria traz as provas: são os dados. O juiz pergunta: “se ele fosse inocente, quão estranhas seriam essas provas?”. Estranhas demais: culpado. Se não: **absolvido por falta de provas**, o que não é o mesmo que “provado inocente”.

```figura
titulo: Até onde o acaso costuma ir
plano: -4.2 4.2 -0.045 0.46
altura: 260
eixos: x
marcas: 1 0
controle: z 0 4 2.4 0.1
leitura: resultado a {z} erros padrão do esperado. O limite de 5% é 1,96
area erro: 0.3989*exp(-x^2/2) 1.96 4.2
area erro: 0.3989*exp(-x^2/2) -4.2 -1.96
curva neutro: 0.3989*exp(-x^2/2)
segmento ambar: z 0 z 0.36
ponto ambar: z 0
texto erro: 3.2 0.1 | 2,5%
texto erro: -3.2 0.1 | 2,5%
```

## A receita

### 1. Escreva as hipóteses

$H_0$: a média é 500 g. $H_1$: a média não é 500 g

### 2. Escolha o nível antes de olhar

$\alpha = 5\%$, o risco de alarme falso que você aceita

### 3. Calcule a distância, em erros padrão

$\text{estatística} = \frac{\text{observado} - \text{esperado}}{\text{erro padrão}}$

### 4. Compare com o limite

$1{,}96$ para 5%, dos dois lados

### 5. Conclua em português

com o tamanho do efeito, e não só “significativo”

## Passo a passo

**A embalagem diz 500 g. Em 64 pacotes, a média foi 497, com desvio 10. É acaso?**

$$
z = \frac{497 - 500}{10/\sqrt{64}} = \frac{-3}{1{,}25} = -2{,}4
$$

```conta
A conta, passo a passo
EP = \frac{10}{\sqrt{64}} = \frac{10}{8} = 1,25 | quanto a média de 64 pacotes balança
497 - 500 = -3 | o que foi visto menos o que se esperava
z = \frac{-3}{1,25} = -2,4 | a diferença, contada em erros padrão
P(Z < -2,4) \approx 0,0082 | a área de uma ponta
2 \cdot 0,0082 = 0,0164 | as duas pontas: 1,6%
```

Passou de $-1{,}96$. Se a máquina estivesse certa, um desvio desses, ou maior, aconteceria só em 1,6% das vezes. **Rejeita-se** $H_0$: a máquina está pondo menos.

## Um lado ou dois?

- **Bilateral** ($H_1$: diferente): o limite de 5% se divide, 2,5% em cada ponta. É o padrão.
- **Unilateral** ($H_1$: maior): os 5% ficam de um lado só, com limite $1{,}645$. Só vale se o outro lado **não interessa** e a escolha foi feita **antes** dos dados.

> [!atencao] Não se “aceita” a H₀
>
> Com 4 pacotes, a mesma média de 497 daria $z = -0{,}6$: não rejeita. Isso não prova que a máquina está certa. Só que **quatro pacotes não bastam** para ver uma diferença de 3 g.

```conta
As duas contas com 4 pacotes
EP = \frac{10}{\sqrt{4}} = 5 | com poucos dados, a média balança muito
z = \frac{497 - 500}{5} = -0,6 | a mesma diferença virou pouca coisa
497 \pm 1,96 \cdot 5 \to 487,2 \text{ a } 506,8 | cabe o 500, e cabe também 490
```

```conta
Por que teste e intervalo concordam
\text{rejeita} \iff \left\lvert\frac{\bar{x} - \mu_0}{EP}\right\rvert > 1,96 | a regra do teste
\iff \lvert\bar{x} - \mu_0\rvert > 1,96 \cdot EP | multiplique pelo erro padrão
\iff \mu_0 \ \text{ fora de } \ \bar{x} \pm 1,96 \cdot EP | estar longe da média é estar fora do intervalo
```

> [!sim] O mesmo que o intervalo
>
> O intervalo de 95% é $497 \pm 2{,}45$: de 494,6 a 499,5. O 500 está **fora**. Teste e [intervalo](/conceitos/intervalo-de-confianca) sempre concordam, e o intervalo ainda diz o **tamanho** da diferença. Prefira mostrá-lo.

> [!nao] Significativo não é importante
>
> Com um milhão de pacotes, uma diferença de 0,05 g é “estatisticamente significativa”. Ninguém se importa. Olhe o [tamanho do efeito](/conceitos/tamanho-do-efeito).

```conta
Um milhão de pacotes
EP = \frac{10}{\sqrt{1\,000\,000}} = 0,01 | a média quase não balança
z = \frac{0,05}{0,01} = 5 | uma diferença de 0,05 g já está a 5 erros padrão
\frac{0,05}{500} = 0,01\% | e é um décimo de milésimo do pacote
```

## Treine

**1.** Um remédio reduz a febre? Escreva $H_0$.

> [!resposta] Ver a resposta
>
> O remédio não muda a febre: o efeito é zero.

**2.** Média esperada 100, observada 104, erro padrão 1,6. Rejeita a 5%?

> [!resposta] Ver a resposta
>
> $$
> z = \frac{104 - 100}{1{,}6} = \frac{4}{1{,}6} = 2{,}5
> $$
>
> $2{,}5 > 1{,}96$: **sim**, rejeita.

**3.** $z = 1{,}2$. O que se escreve na conclusão?

> [!resposta] Ver a resposta
>
> $1{,}2 < 1{,}96$: não rejeita.
>
> Escreva que os dados **não mostram diferença clara**, e não que ela não existe. O intervalo inclui o zero e também valores de até $1{,}2 + 1{,}96 \approx 3{,}2$ erros padrão.
