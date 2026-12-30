> [!definicao]
>
> Um **intervalo de credibilidade** de 95% é uma faixa $[L, U]$ que contém 95% da distribuição [a posteriori](/conceitos/priori-verossimilhanca-e-posteriori):

$$
P(L \le \theta \le U \mid \text{dados}) = 0{,}95
$$

> [!analogia] A rede e o radar
>
> O [intervalo de confiança](/conceitos/intervalo-de-confianca) fala da **rede**: ela pega o peixe em 95% dos lançamentos. O de credibilidade fala do **peixe**: com tudo o que o radar mostrou, ele está nesta região com 95% de chance. São duas perguntas diferentes. Quem está no barco quase sempre quer a segunda.

```figura
titulo: 95% da área da posteriori
plano: -0.05 1.05 -0.5 8.8
altura: 270
eixos: x
marcas: 0.25 0
passo: A posteriori: Beta(15, 7), depois de 14 sucessos em 20.
curva verde: gama(22)/(gama(15)*gama(7))*x^14*(1-x)^6 0 1
passo: Corte 2,5% de cada ponta: de 48% a 85%.
area verde: gama(22)/(gama(15)*gama(7))*x^14*(1-x)^6 0.478 0.854
curva verde: gama(22)/(gama(15)*gama(7))*x^14*(1-x)^6 0 1
texto ambar: 0.27 2.4 | de 48% a 85%
```

## Passo a passo

**14 de 20 clientes gostaram. Qual a taxa verdadeira?**

### 1. Priori sem opinião

Beta(1, 1)

### 2. [Posteriori](/conceitos/atualizar-uma-taxa-com-a-beta)

Beta(15, 7), com média $\frac{15}{22} \approx 68\%$

### 3. Ache os percentis 2,5 e 97,5

$0{,}48$ e $0{,}85$ (pelo programa)

### 4. Diga

“há 95% de chance de a taxa estar entre 48% e 85%”

O intervalo de confiança comum dá $70\% \pm 20$: de 50% a 90%. Parecido, mas a **frase** é outra.

## Outras perguntas, a mesma curva

Com a posteriori na mão, qualquer pergunta é uma **área**:

- Chance de a taxa passar de 50%: $96\%$.
- Chance de passar de 80%: $11\%$.
- Chance de estar entre 60% e 80%: $69\%$.

Nada disso existe no mundo dos valores-p.

## Pontas iguais ou mais provável?

- **Pontas iguais:** 2,5% de fora em cada lado. Fácil.
- **Maior densidade (HDI):** o intervalo mais **curto** com 95%. Todo valor de dentro é mais provável do que qualquer um de fora.

Em curvas simétricas, são iguais. Em curvas tortas, como a taxa de um evento raro, prefira o HDI.

> [!atencao] A probabilidade é condicional
>
> “95% de chance” vale **se** o modelo e a priori estão certos. Com uma priori absurda, sai um intervalo absurdo, dito com toda a confiança.

## Lado a lado

| | Confiança | Credibilidade |
| --- | --- | --- |
| o que varia | o intervalo | o parâmetro |
| 95% de quê? | das repetições | da certeza |
| usa priori | não | sim |
| evento raro | pode sair negativo | sempre entre 0 e 1 |

> [!sim] Eles quase sempre coincidem
>
> Com priori vaga e bastante dado, os dois dão os mesmos números. A diferença aparece com **poucos dados**, perto de 0% ou de 100%, e quando já se sabia alguma coisa.

## Treine

**1.** Posteriori normal, média 40, desvio 3. Intervalo de 95%?

> [!resposta] Ver a resposta
>
> De 34,1 a 45,9.

**2.** Nessa posteriori, chance de passar de 43?

> [!resposta] Ver a resposta
>
> $z = 1$: 15,9%.

**3.** Zero defeitos em 50 peças, partindo de (1, 1). A posteriori e a sua média?

> [!resposta] Ver a resposta
>
> Beta(1, 51): $\frac{1}{52} \approx 1{,}9\%$.
