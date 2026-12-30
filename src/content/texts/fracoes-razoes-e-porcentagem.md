> [!definicao]
>
> **Fração** é um pedaço de um todo. **Razão** compara duas quantidades. **Porcentagem** é uma fração em que o todo foi cortado em **100** partes iguais.

> [!analogia] A barra de chocolate
>
> O número de **baixo** diz em quantos pedaços iguais a barra foi cortada. O de **cima** diz quantos você pegou. Cortar em mais pedaços não aumenta o chocolate: metade é metade, seja um pedaço de dois ou quatro de oito.

```figura
titulo: O mesmo chocolate, cortado de outro jeito
plano: 0 12 0 5
altura: 180
eixos: nenhum
passo: Um de dois pedaços: 1/2.
retangulo verde: 1 1.6 5 1.8 | 1/2
retangulo neutro: 6 1.6 5 1.8
passo: Dois de quatro: 2/4. A parte verde não mudou.
retangulo verde: 1 1.6 2.5 1.8 | 1/4
retangulo verde: 3.5 1.6 2.5 1.8 | 1/4
retangulo neutro: 6 1.6 2.5 1.8
retangulo neutro: 8.5 1.6 2.5 1.8
passo: Quatro de oito: 4/8. Continua sendo metade.
retangulo verde: 1 1.6 1.25 1.8 | 1/8
retangulo verde: 2.25 1.6 1.25 1.8 | 1/8
retangulo verde: 3.5 1.6 1.25 1.8 | 1/8
retangulo verde: 4.75 1.6 1.25 1.8 | 1/8
retangulo neutro: 6 1.6 1.25 1.8
retangulo neutro: 7.25 1.6 1.25 1.8
retangulo neutro: 8.5 1.6 1.25 1.8
retangulo neutro: 9.75 1.6 1.25 1.8
```

## As partes da fração

$$
\frac{\verde{3}}{\lilas{4}}
$$

- **$\verde{3}$, em cima:** o **numerador**, quantos pedaços você pegou.
- **$\lilas{4}$, embaixo:** o **denominador**, em quantos a barra foi cortada.

A fração também é uma **conta de dividir** esperando para ser feita: $\frac{3}{4} = 3 \div 4 = 0,75$.

Multiplicar ou dividir em cima e embaixo pelo **mesmo** número não muda nada. É assim que se simplifica:

$$
\frac{18}{24} = \frac{18 \div 6}{24 \div 6} = \frac{3}{4}
$$

> [!atencao] Zero embaixo não existe
>
> $\frac{5}{0}$ perguntaria: que número, vezes zero, dá 5? Nenhum. Por isso a divisão por zero **não é definida**, e não “dá infinito”.

## As quatro contas

### Somar e subtrair

Só dá para somar pedaços do **mesmo tamanho**. Meia pizza mais um terço não são “dois quintos”. Corte tudo em sextos:

$$
\frac{1}{2} + \frac{1}{3} = \frac{3}{6} + \frac{2}{6} = \frac{5}{6}
$$

### Multiplicar

Direto: em cima com em cima, embaixo com embaixo. Metade de três quartos é:

$$
\frac{1}{2} \cdot \frac{3}{4} = \frac{3}{8}
$$

### Dividir

Repita a primeira e multiplique pela segunda **de cabeça para baixo**:

$$
\frac{3}{4} \div \frac{1}{8} = \frac{3}{4} \cdot \frac{8}{1} = 6
$$

Faz sentido: em três quartos de barra cabem **seis** pedacinhos de um oitavo.

### Comparar

Multiplique cruzado. Entre $\frac{3}{7}$ e $\frac{2}{5}$, compare $3 \cdot 5 = 15$ com $2 \cdot 7 = 14$. A primeira é maior.

## Razão: comparar duas coisas

Um suco usa **2** partes de polpa para **5** de água. A razão é $2 : 5$, ou $\frac{2}{5}$. Cuidado com o todo: são $2 + 5 = 7$ partes, então a polpa é $\frac{2}{7}$ **do suco**, e não $\frac{2}{5}$.

Quando duas razões são iguais, temos uma **proporção**, e o produto cruzado bate:

$$
\frac{a}{b} = \frac{c}{d} \quad\Leftrightarrow\quad a \cdot d = b \cdot c
$$

Essa igualdade é o motor da [regra de três](/conceitos/regra-de-tres).

## Porcentagem

**Por cento** quer dizer “de cada cem”:

$$
35\% = \frac{35}{100} = 0,35
$$

O “**de**” vira **vezes**. Quanto é 35% de R\$ 80?

$$
0,35 \cdot 80 = 28
$$

### Aumentar e descontar com uma conta só

Quem recebe 20% de aumento fica com os 100% que tinha **mais** 20%, ou seja, 120%:

$$
\text{novo} = \text{antigo} \cdot (1 + \verde{0,20}) = \text{antigo} \cdot 1,20
$$

Com desconto de 20%, sobram 80%:

$$
\text{novo} = \text{antigo} \cdot (1 - \erro{0,20}) = \text{antigo} \cdot 0,80
$$

Esse número que multiplica se chama **fator**. Mudanças seguidas **multiplicam** os fatores.

> [!nao] Subir 10% e descer 10% não empata
>
> Um produto de R\$ 100 sobe 10% e vai a R\$ 110. Depois cai 10%, mas 10% **de 110** são R\$ 11. Termina em R\$ 99.
>
> $$
> 100 \cdot 1,10 \cdot 0,90 = 99
> $$

```figura
titulo: Mexa no aumento e no desconto de um preço de R$ 100
plano: 0 10 0 260
altura: 220
eixos: nenhum
controle: subiu 0 100 10 5
controle: caiu 0 100 10 5
leitura: 100 × {1+subiu/100} × {1-caiu/100} = {100*(1+subiu/100)*(1-caiu/100)}
retangulo neutro: 1 20 2 100 | 100
retangulo verde: 4 20 2 100*(1+subiu/100) | {100*(1+subiu/100)}
retangulo lilas: 7 20 2 100*(1+subiu/100)*(1-caiu/100) | {100*(1+subiu/100)*(1-caiu/100)}
```

### Voltar atrás

Depois de um desconto de 20%, a blusa custa R\$ 60. Quanto custava? Não some 20%. **Divida** pelo fator:

$$
\text{antigo} = \frac{60}{0,80} = 75
$$

## Indo mais fundo: ponto percentual

Os juros foram de 10% para 12%. Eles subiram **2 pontos percentuais**, que é a diferença simples. E subiram **20 por cento**, porque 2 é um quinto de 10:

$$
\frac{12 - 10}{10} = 0,20 = 20\%
$$

As duas frases estão certas, e uma parece dez vezes maior que a outra. Notícia que mistura as duas merece uma segunda leitura.

## Treine

**1.** Calcule $\frac{2}{3} - \frac{1}{4}$.

> [!resposta] Ver a resposta
>
> Em doze avos: $\frac{8}{12} - \frac{3}{12} = \frac{5}{12}$.

**2.** Uma TV de R\$ 2.000 tem desconto de 15% e, no caixa, mais 10%. Qual é o preço final? O desconto total é de 25%?

> [!resposta] Ver a resposta
>
> $2000 \cdot 0,85 \cdot 0,90 = 1530$. O fator total é $0,765$, então o desconto foi de **23,5%**, e não 25%.

**3.** Um salário subiu 25% e foi para R\$ 3.000. Quanto era?

> [!resposta] Ver a resposta
>
> $3000 \div 1,25 = 2400$.
