> [!definicao]
>
> A **probabilidade** de um evento é um número de 0 a 1 que mede a chance de ele acontecer. Quando todos os casos têm a mesma chance:

$$
P(A) = \frac{\text{casos favoráveis}}{\text{casos possíveis}}
$$

> [!analogia] O saco de balas
>
> Há 10 balas no saco: 3 de morango e 7 de uva. Você enfia a mão sem olhar. Das 10 balas que podiam sair, 3 são as que você quer. A chance é $\frac{3}{10}$, ou 30%. Ninguém sabe o que vai sair **desta** vez. Mas, se cem pessoas repetirem, umas 30 tiram morango.

```figura
titulo: A régua da probabilidade
plano: -0.06 1.06 -1.1 2
altura: 210
eixos: nenhum
controle: k 0 10 3 1
leitura: {k} de morango em 10 balas: P = {k/10}, ou {10*k}%
segmento neutro: 0 0 1 0
segmento neutro: 0 -0.12 0 0.12
segmento neutro: 0.5 -0.12 0.5 0.12
segmento neutro: 1 -0.12 1 0.12
texto neutro: 0.07 -0.6 | impossível
texto neutro: 0.5 -0.6 | tanto faz
texto neutro: 0.96 -0.6 | certo
segmento verde: 0 0 k/10 0
ponto ambar: k/10 0
texto ambar: 0.5 1.3 | quanto mais à direita, mais provável
```

## Três jeitos de escrever

| Fração | Decimal | Porcentagem |
| --- | --- | --- |
| $\frac{1}{2}$ | $0{,}5$ | 50% |
| $\frac{1}{4}$ | $0{,}25$ | 25% |
| $\frac{1}{6}$ | $0{,}167$ | 16,7% |

São o mesmo número. Nas contas, use fração ou decimal. Para contar a alguém, use porcentagem.

## Passo a passo

**Um dado comum. Qual a chance de sair número maior que 4?**

### 1. Os possíveis

1, 2, 3, 4, 5, 6: são 6

### 2. Os favoráveis

5 e 6: são 2

### 3. Divida

$\frac{2}{6} = \frac{1}{3} \approx 33{,}3\%$

## De onde sai a probabilidade

Há três fontes, e as três obedecem às mesmas regras:

- **Simetria:** o dado tem 6 lados iguais, então cada um vale $\frac{1}{6}$. É a clássica, a da fórmula acima.
- **Frequência:** de 10 000 peças, 120 saíram com defeito. Estimamos $1{,}2\%$.
- **Grau de confiança:** “há 70% de chance de chuva”. Mede o quanto se acredita, com a informação que se tem.

A ligação entre as duas primeiras é a [lei dos grandes números](/conceitos/lei-dos-grandes-numeros): repetindo muito, a frequência chega perto da probabilidade.

> [!atencao] “Ou acontece ou não, então é 50%”
>
> Ganhar na Mega-Sena também tem só dois resultados: ganhar ou não. Mas a chance é de 1 em 50 milhões. A divisão “favoráveis por possíveis” só vale se os casos tiverem **a mesma chance**.

> [!nao] Não é uma promessa
>
> Chance de $\frac{1}{6}$ não garante um 6 a cada seis jogadas. Em seis lançamentos, não sai nenhum 6 em 33,5% das vezes.

## Raro vezes muito vira comum

Um pedido a um servidor é lento em 1% das vezes. Uma página faz 100 pedidos. A chance de **pelo menos um** ser lento é

$$
1 - 0{,}99^{100} \approx 63\%
$$

O raro, repetido, quase sempre aparece. Veja [a conta do pelo menos um](/conceitos/probabilidade-de-pelo-menos-um).

## Treine

**1.** Em uma rifa de 200 números, você comprou 5. Qual a chance?

> [!resposta] Ver a resposta
>
> $\frac{5}{200} = 2{,}5\%$.

**2.** Tirar uma vogal ao sortear uma letra da palavra BANANA.

> [!resposta] Ver a resposta
>
> $\frac{3}{6} = 50\%$: conte as três letras A.

**3.** Pode existir probabilidade de $1{,}2$?

> [!resposta] Ver a resposta
>
> Não. O máximo é 1. Se a conta passou disso, algum caso foi contado duas vezes.
