> [!definicao]
>
> Escolher uma distribuição é casar a **história** por trás dos dados com a história que cada distribuição conta. O formato do gráfico vem depois.

> [!analogia] A caixa de ferramentas do encanador
>
> Ele não experimenta uma chave por uma. Pergunta: é porca ou parafuso? Qual o tamanho? Está emperrado? Com três perguntas, pega a ferramenta. Aqui, a primeira pergunta é: você está **contando** ou **medindo**?

```figura
titulo: O caminho das perguntas
plano: 0 10 0 9
altura: 330
eixos: nenhum
passo: Conta ou mede?
retangulo ambar: 3 7.6 4 1.1 | conta ou mede? @ 5 8.15
passo: Conta: o que é fixo?
retangulo neutro: 3 7.6 4 1.1 | conta ou mede? @ 5 8.15
seta verde: 4 7.5 2.6 6.7 | conta @ 2.4 7.3
retangulo verde: 0.6 5.4 4 1.1 | o que é fixo? @ 2.6 5.95
texto verde: 2.6 4.4 | tentativas: binomial
texto verde: 2.6 3.4 | sucessos: geométrica
texto verde: 2.6 2.4 | tempo: Poisson
texto verde: 2.6 1.4 | sem devolver: hiperg.
passo: Mede: que história?
retangulo neutro: 3 7.6 4 1.1 | conta ou mede? @ 5 8.15
seta lilas: 6 7.5 7.4 6.7 | mede @ 7.6 7.3
retangulo lilas: 5.4 5.4 4 1.1 | que história? @ 7.4 5.95
texto lilas: 7.4 4.4 | somas: normal
texto lilas: 7.4 3.4 | espera: exponencial
texto lilas: 7.4 2.4 | produtos: log-normal
texto lilas: 7.4 1.4 | taxa: beta
```

## Se você conta

| Pergunta | Distribuição |
| --- | --- |
| uma vez: deu certo? | [Bernoulli](/conceitos/distribuicao-de-bernoulli) |
| quantos certos em $n$? | [binomial](/conceitos/distribuicao-binomial) |
| idem, sem devolver | [hipergeométrica](/conceitos/distribuicao-hipergeometrica) |
| quantas até dar certo? | [geométrica](/conceitos/distribuicao-geometrica) |
| quantas até $r$ certos? | [binomial negativa](/conceitos/distribuicao-binomial-negativa) |
| quantos por hora? | [Poisson](/conceitos/distribuicao-de-poisson) |
| várias categorias | [multinomial](/conceitos/distribuicao-multinomial) |

## Se você mede

| História | Distribuição |
| --- | --- |
| soma de muitos efeitos | [normal](/conceitos/distribuicao-normal) |
| produto de efeitos | [log-normal](/conceitos/distribuicao-log-normal) |
| espera ao acaso | [exponencial](/conceitos/distribuicao-exponencial) |
| espera por vários | [gama](/conceitos/distribuicao-gama) |
| tempo até o desgaste | [Weibull](/conceitos/distribuicao-de-weibull) |
| poucos com quase tudo | [Pareto](/conceitos/distribuicao-de-pareto) |
| uma porcentagem | [beta](/conceitos/distribuicao-beta) |
| só se sabem os limites | [uniforme](/conceitos/distribuicao-uniforme-continua) |

## Passo a passo com três enunciados

**“Um call center recebe 90 chamadas por hora. Chance de 3 em um minuto?”** Conta, com o tempo fixo: Poisson, $\lambda = 1{,}5$. $P(3) \approx 12{,}6\%$.

**“De 12 ovos, 3 estão rachados. Pego 4.”** Conta, sem devolver: hipergeométrica.

**“Vou jogar na rifa toda semana até ganhar.”** Conta tentativas até a primeira: geométrica.

```conta
O call center, até o fim
\lambda = \frac{90}{60} = 1,5 | passe a média para **um minuto**, o intervalo da pergunta
P(3) = \frac{e^{-1,5} \cdot 1,5^3}{3!} | Poisson com $k = 3$
= \frac{0,2231 \cdot 3,375}{6} \approx 0,1255 | $e^{-1,5} \approx 0,2231$ e $1,5^3 = 3,375$
```

```conta
Os ovos: chance de exatamente 1 rachado
\binom{12}{4} = \frac{12 \cdot 11 \cdot 10 \cdot 9}{24} = 495 | todos os jeitos de pegar 4
\binom{3}{1}\binom{9}{3} = 3 \cdot 84 = 252 | 1 dos 3 rachados e 3 dos 9 bons
P = \frac{252}{495} \approx 0,509 | hipergeométrica: 50,9%
```

```conta
A rifa: chance de 1 em 50 por semana
E(X) = \frac{1}{p} = \frac{1}{1/50} = 50 | geométrica: 50 semanas até ganhar, em média
P(X > 50) = \left(\frac{49}{50}\right)^{50} \approx 0,364 | e mais de um terço das pessoas espera além disso
```

## As parecidas

- **Binomial ou Poisson?** Se existe um máximo ($n$ tentativas), binomial. Se dá para acontecer “quantas vezes quiser”, Poisson.
- **Exponencial ou Weibull?** Se a peça **envelhece**, Weibull.
- **Normal ou log-normal?** Pode ser negativo? Os efeitos somam ou multiplicam?
- **Normal ou t?** O desvio é conhecido ou foi [calculado da amostra](/conceitos/distribuicao-t-de-student)?

> [!atencao] A história pode ser falsa
>
> “Gols por jogo” parece Poisson, e funciona razoavelmente. Mas um time que perde ataca mais: não há independência de verdade. Todo modelo simplifica. A pergunta útil é se o erro **importa** para o que você quer decidir.

> [!sim] Sempre compare com os dados
>
> Faça o histograma, desenhe a distribuição por cima e olhe as **pontas**. É lá que os modelos errados se entregam. O [teste qui-quadrado](/conceitos/teste-qui-quadrado) transforma esse olhar em número.

## Treine

Diga a distribuição.

**1.** Quantos dos 40 alunos vão faltar amanhã, cada um com 5% de chance?

> [!resposta] Ver a resposta
>
> Conta; o número de tentativas é fixo (40 alunos); cada um falta ou não. **Binomial**.
>
> A média: $40 \cdot 0{,}05 = 2$ faltas.

**2.** O tempo até o próximo raio cair na cidade.

> [!resposta] Ver a resposta
>
> Mede um tempo, e os raios vêm ao acaso. **Exponencial**.
>
> Com um raio a cada 30 dias, em média, a taxa é $\lambda = \frac{1}{30}$ por dia.

**3.** O número de estrelas cadentes em uma noite.

> [!resposta] Ver a resposta
>
> Conta ocorrências em um tempo fixo, sem um máximo. **Poisson**.
>
> Com média de 10 por hora, uma noite de 8 horas tem $\lambda = 80$.
