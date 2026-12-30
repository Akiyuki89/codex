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

Passou de $-1{,}96$. Se a máquina estivesse certa, um desvio desses, ou maior, aconteceria só em 1,6% das vezes. **Rejeita-se** $H_0$: a máquina está pondo menos.

## Um lado ou dois?

- **Bilateral** ($H_1$: diferente): o limite de 5% se divide, 2,5% em cada ponta. É o padrão.
- **Unilateral** ($H_1$: maior): os 5% ficam de um lado só, com limite $1{,}645$. Só vale se o outro lado **não interessa** e a escolha foi feita **antes** dos dados.

> [!atencao] Não se “aceita” a H₀
>
> Com 4 pacotes, a mesma média de 497 daria $z = -0{,}6$: não rejeita. Isso não prova que a máquina está certa. Só que **quatro pacotes não bastam** para ver uma diferença de 3 g.

> [!sim] O mesmo que o intervalo
>
> O intervalo de 95% é $497 \pm 2{,}45$: de 494,6 a 499,5. O 500 está **fora**. Teste e [intervalo](/conceitos/intervalo-de-confianca) sempre concordam, e o intervalo ainda diz o **tamanho** da diferença. Prefira mostrá-lo.

> [!nao] Significativo não é importante
>
> Com um milhão de pacotes, uma diferença de 0,05 g é “estatisticamente significativa”. Ninguém se importa. Olhe o [tamanho do efeito](/conceitos/tamanho-do-efeito).

## Treine

**1.** Um remédio reduz a febre? Escreva $H_0$.

> [!resposta] Ver a resposta
>
> O remédio não muda a febre: o efeito é zero.

**2.** Média esperada 100, observada 104, erro padrão 1,6. Rejeita a 5%?

> [!resposta] Ver a resposta
>
> $z = 2{,}5$: sim.

**3.** $z = 1{,}2$. O que se escreve na conclusão?

> [!resposta] Ver a resposta
>
> Que os dados não mostram diferença clara, e não que ela não existe.
