> [!analogia] O eletrocardiograma da loja
>
> O gráfico de vendas parece um coração assustado. Olhe com calma. Há uma subida lenta por baixo: a **tendência**. Há um pulo todo dezembro: a **estação**. O resto é tremor: o **ruído**. Separar os três é como tirar a voz, o violão e o chiado de uma gravação velha.

## Um exercício feito do começo ao fim

Uma série que não está na lista: **uma loja vendeu 90 e 110 nos dois semestres do primeiro ano, e 108 e 132 nos do segundo. Preveja os dois semestres do terceiro ano.**

```conta
Separar tendência e estação, e juntar de novo
\frac{90 + 110}{2} = 100 | a média do ano 1 apaga a estação: entra um semestre de cada
\frac{108 + 132}{2} = 120 | a do ano 2: a tendência é de mais 20 por ano
\frac{90}{100} = 0,9 \qquad \frac{110}{100} = 1,1 | os índices: quanto cada semestre foge da média do ano
\frac{108}{120} = 0,9 \qquad \frac{132}{120} = 1,1 | no ano 2 dão iguais: a estação se repete
120 + 20 = 140 | siga a tendência até o ano 3
140 \cdot 0,9 = 126 \qquad 140 \cdot 1,1 = 154 | devolva a estação: são as duas previsões
```

## Fácil

**1.** Vendas de 100, 110, 120, 130. Seguindo a tendência, qual a próxima?

> [!resposta] Ver a resolução
>
> As diferenças são $110 - 100 = 10$, $\ 120 - 110 = 10$ e $130 - 120 = 10$. Sobe 10 por vez.
>
> $$
> 130 + 10 = 140
> $$

**2.** Ache a média móvel de 3 em 3, 6, 9, 12.

> [!resposta] Ver a resolução
>
> A janela tem 3 números e anda um por vez.
>
> Primeira: $\frac{3 + 6 + 9}{3} = 6$. Segunda: $\frac{6 + 9 + 12}{3} = 9$.
>
> De quatro dados saíram duas médias: alisar encurta a série.

**3.** Uma loja de brinquedos vende muito em dezembro, todo ano. Como se chama isso?

> [!resposta] Ver a resolução
>
> É um desenho que se repete na mesma época, com período fixo de 12 meses: **sazonalidade**.
>
> Um ciclo econômico também sobe e desce, mas sem data marcada.

**4.** Dezembro vendeu 300, e o índice da estação é 1,5. Valor sem a estação?

> [!resposta] Ver a resolução
>
> O índice 1,5 diz que dezembro vende 1,5 vez um mês comum. Desfaça a multiplicação:
>
> $$
> \frac{300}{1,5} = 200
> $$
>
> Sem a festa, foi um mês de 200.

**5.** Na suavização com $\alpha = 0,2$, o anterior era 50, e o novo dado, 60. O próximo?

> [!resposta] Ver a resolução
>
> O próximo é uma mistura: 20% do dado novo e 80% do que se achava antes.
>
> $$
> 0,2 \cdot 60 + 0,8 \cdot 50 = 12 + 40 = 52
> $$
>
> Ou: o erro foi $+10$, e a previsão anda 20% dele, 2.

## Médio

**6.** Janeiro vendeu 90 e janeiro passado, 75. Quanto cresceu no ano?

> [!resposta] Ver a resolução
>
> Compare janeiro com janeiro, para a estação não atrapalhar:
>
> $$
> \frac{90 - 75}{75} = \frac{15}{75} = 20\%
> $$

**7.** Uma série tem período de 7 dias. Que tamanho de média móvel apaga a semana?

> [!resposta] Ver a resolução
>
> A janela tem de conter exatamente um dia de cada: **7**.
>
> Com 7, sai uma segunda e entra outra segunda, e o efeito de segunda está sempre lá uma vez. Com 5, umas janelas pegariam o fim de semana e outras, não.

**8.** Tendência de $+5$ por mês, base 200, índice de dezembro 1,4. Previsão para dezembro, daqui a 6 meses?

> [!resposta] Ver a resolução
>
> **Tendência:** em 6 meses, $6 \cdot 5 = 30$ a mais: $200 + 30 = 230$.
>
> **Estação:** dezembro vale 1,4 mês comum:
>
> $$
> 230 \cdot 1,4 = 322
> $$
>
> Primeiro some a tendência, depois multiplique pelo índice.

**9.** Uma AR(1) sem constante tem $\phi = 0,8$, e o valor de hoje é 50. Preveja os próximos 2.

> [!resposta] Ver a resolução
>
> Em uma AR(1) sem constante, a previsão é $\phi$ vezes o último valor.
>
> Amanhã: $0,8 \cdot 50 = 40$. Depois: não há dado de amanhã, e então use a previsão: $0,8 \cdot 40 = 32$.
>
> Volta devagar para a média, zero. Em $k$ dias, $50 \cdot 0,8^k$.

**10.** Previsões: 100, 110. Reais: 90, 115. Ache o erro absoluto médio.

> [!resposta] Ver a resolução
>
> Erros: $\lvert 90 - 100 \rvert = 10$ e $\lvert 115 - 110 \rvert = 5$.
>
> $$
> \frac{10 + 5}{2} = 7,5
> $$
>
> Sem o valor absoluto, $-10$ e $+5$ se cancelariam em parte.

## Difícil

**11.** Ache a autocorrelação de defasagem 1 de 1, 3, 1, 3, 1, 3.

> [!resposta] Ver a resolução
>
> **Média:** 2. **Desvios:** $-1, 1, -1, 1, -1, 1$.
>
> **Vizinhos multiplicados:** são 5 pares, e cada um dá $-1$: soma $-5$.
>
> **Quadrados:** seis vezes 1: soma 6.
>
> $$
> r_1 = -\frac{5}{6} \approx -0,83
> $$
>
> Negativo: um sobe, o outro desce. Não chega a $-1$ porque há 6 dados e só 5 pares.

**12.** As vendas trimestrais são 80, 100, 90, 130. Ache os índices de cada trimestre.

> [!resposta] Ver a resolução
>
> **Média:** $\frac{80 + 100 + 90 + 130}{4} = 100$.
>
> **Divida cada trimestre por ela:** $0,8$; $\ 1,0$; $\ 0,9$; $\ 1,3$.
>
> Somam 4, que é o número de trimestres, como devem: em média, o índice é 1.
>
> Com um ano só, tendência e estação ficam misturadas. Com vários, tire antes a tendência.

**13.** Uma média móvel de 5 dias, em uma série que sobe 2 por dia, fica quantos dias **atrasada**? Quanto erra?

> [!resposta] Ver a resolução
>
> A média de 5 dias fica no **centro** da janela, que é o 3º dia: 2 dias antes do último.
>
> Veja com a série 2, 4, 6, 8, 10: a média é 6, o valor de 2 dias atrás. O de hoje é 10.
>
> $$
> 2 \text{ dias} \cdot 2 \text{ por dia} = 4
> $$
>
> Erra **4 para baixo**. Em geral, uma janela de $n$ atrasa $\frac{n - 1}{2}$.

**14.** Na suavização exponencial, que peso tem o dado de $k$ dias atrás? Com $\alpha = 0,3$, quanto pesam juntos os 5 últimos?

> [!resposta] Ver a resolução
>
> O dado de hoje entra com $\alpha$. A cada dia que passa, tudo o que já estava é multiplicado por $1 - \alpha$.
>
> Depois de $k$ dias: $\alpha(1 - \alpha)^k$.
>
> **Os 5 últimos**, com $\alpha = 0,3$: o que sobra dos mais antigos é $0,7^5 \approx 0,168$.
>
> $$
> 1 - 0,7^5 \approx 0,832
> $$
>
> Cerca de **83%**. Confira somando: $0,3 + 0,21 + 0,147 + 0,103 + 0,072 = 0,832$.

**15.** As vendas crescem e o pulo de dezembro cresce **junto**. Modelo de somar ou de multiplicar? Que truque transforma um no outro?

> [!resposta] Ver a resolução
>
> Se o pulo cresce junto com as vendas, ele é uma proporção: modelo de **multiplicar**. Dezembro é $1,5$ vez o nível, e não $+100$.
>
> No de somar, o pulo teria sempre a mesma altura.
>
> **O truque** é o logaritmo:
>
> $$
> \ln(T \cdot S) = \ln T + \ln S
> $$
>
> Passe a série para o logaritmo, trabalhe com somas e volte com a exponencial no fim.

## Muito difícil

**16.** Para uma AR(1), $x_t = \phi x_{t-1} + \varepsilon_t$ com $|\phi| < 1$, ache a variância e a autocorrelação $k$.

> [!resposta] Ver a resolução
>
> **Variância.** $x_{t-1}$ e o choque $\varepsilon_t$ são independentes, e as variâncias somam. Se a série é estável, a variância de hoje é igual à de ontem, $V$:
>
> $$
> V = \phi^2V + \sigma^2
> $$
>
> $V(1 - \phi^2) = \sigma^2$, então $V = \frac{\sigma^2}{1 - \phi^2}$.
>
> **Autocorrelação 1.** $\text{Cov}(\phi x_{t-1} + \varepsilon_t,\, x_{t-1}) = \phi V + 0$. Divida por $V$: $r_1 = \phi$.
>
> **A cada passo a mais**, mais um $\phi$: $r_k = \phi^k$. Com $\phi = 0,8$: $0,8;\ 0,64;\ 0,51$.
>
> Com $\phi = 1$, a fração divide por zero: não há variância estável. Virou passeio aleatório.

**17.** Uma série de ruído puro passa por uma média móvel de 3. Mostre que o resultado parece ter **ondas**.

> [!resposta] Ver a resolução
>
> O ruído tem variância $\sigma^2$, sem ligação entre os dias. A média de 3 é $y_t = \frac{e_{t-1} + e_t + e_{t+1}}{3}$.
>
> **Variância:** três parcelas, com $\frac{1}{9}$ cada: $\frac{3\sigma^2}{9}$.
>
> **Vizinhos:** $y_t$ e $y_{t+1}$ têm 2 dados em comum. Covariância $\frac{2\sigma^2}{9}$.
>
> $$
> r_1 = \frac{2}{3}
> $$
>
> **A dois passos**, 1 dado em comum: $r_2 = \frac{1}{3}$. **A três**, nenhum: $r_3 = 0$.
>
> O ruído original tinha $r_1 = 0$. Agora os vizinhos são parecidos, e isso desenha subidas e descidas suaves, que parecem ondas. Ninguém as pôs lá.
>
> Alisar demais **inventa** ciclos: é o efeito Slutsky.

**18.** Uma ação é um passeio aleatório. Mostre que a melhor previsão para amanhã é o preço de hoje, e ache o erro para daqui a 25 dias, com desvio diário de 2.

> [!resposta] Ver a resolução
>
> **A previsão.** $x_{t+1} = x_t + \varepsilon$, e a média de $\varepsilon$ é zero:
>
> $$
> E(x_{t+1}) = x_t + 0
> $$
>
> A melhor previsão é o preço de **hoje**. Para 25 dias à frente, também: 25 choques de média zero.
>
> **O erro.** As variâncias dos choques somam: $25 \cdot 2^2 = 100$. Desvio $\sqrt{100} = 10$.
>
> A previsão não muda, e a faixa abre com a raiz do tempo: em 95% das vezes, a até 20 do preço de hoje.
>
> Qualquer método que você inventar tem de vencer esse palpite. Muitos não vencem.

**19.** Você tem 100 dados com $r_1 = 0,5$, do tipo AR(1). O desvio de cada um é 10. O erro da média é $\frac{10}{\sqrt{100}} = 1$?

> [!resposta] Ver a resolução
>
> **Não.** A conta $\frac{10}{\sqrt{100}} = 1$ supõe dados independentes. Aqui, cada um é parecido com o anterior, e repete parte da informação.
>
> **A correção.** Na variância da média entram também as covariâncias: $1 + 2(\phi + \phi^2 + \phi^3 + \cdots)$. A soma é $\frac{\phi}{1 - \phi}$, e tudo vira:
>
> $$
> \frac{1 + \phi}{1 - \phi} = \frac{1,5}{0,5} = 3
> $$
>
> A variância da média é 3 vezes maior. O erro é $\sqrt{3} \cdot 1 \approx 1,7$.
>
> Os 100 dados valem por uns $\frac{100}{3} \approx 33$ independentes. Medir de minuto em minuto não dá 60 vezes mais informação que de hora em hora.

**20.** Uma promoção começa em julho, e as vendas de julho são 20% maiores que as de junho. Como estimar o efeito, tendo os dados de uma loja parecida **sem** promoção, que subiu 12%?

> [!resposta] Ver a resolução
>
> **O que teria acontecido sem a promoção?** A loja parecida responde: subiria uns 12%, por estação e tendência.
>
> **Por vezes:** com a promoção, multiplicou por $1,20$; sem, multiplicaria por $1,12$.
>
> $$
> \frac{1,20}{1,12} \approx 1,07
> $$
>
> A promoção rendeu cerca de **7%**, e não 20%.
>
> Com números: junho 100 mil. Sem promoção, 112 mil. Vendeu 120 mil. Os 8 mil a mais são 7% de 112.
>
> É a diferença das diferenças. Vale se as duas lojas andavam juntas antes: confira nos meses anteriores.

## Errou algum? Volte aqui

- **1, 3, 4, 6, 8, 10, 12, 15, 18 e 20:** [Séries temporais](/conceitos/series-temporais)
- **2, 5, 7, 13, 14 e 17:** [Médias móveis e suavização](/conceitos/medias-moveis-e-suavizacao)
- **9, 11, 16 e 19:** [Autocorrelação](/conceitos/autocorrelacao)
