> [!analogia] O eletrocardiograma da loja
>
> O gráfico de vendas parece um coração assustado. Olhe com calma. Há uma subida lenta por baixo: a **tendência**. Há um pulo todo dezembro: a **estação**. O resto é tremor: o **ruído**. Separar os três é como tirar a voz, o violão e o chiado de uma gravação velha.

## Fácil

**1.** Vendas de 100, 110, 120, 130. Seguindo a tendência, qual a próxima?

> [!resposta] Ver a resolução
>
> Sobe 10 por vez: **140**.

**2.** Ache a média móvel de 3 em 3, 6, 9, 12.

> [!resposta] Ver a resolução
>
> $\frac{18}{3} = 6$ e $\frac{27}{3} = 9$

**3.** Uma loja de brinquedos vende muito em dezembro, todo ano. Como se chama isso?

> [!resposta] Ver a resolução
>
> **Sazonalidade**.

**4.** Dezembro vendeu 300, e o índice da estação é 1,5. Valor sem a estação?

> [!resposta] Ver a resolução
>
> $\frac{300}{1,5} = 200$

**5.** Na suavização com $\alpha = 0,2$, o anterior era 50, e o novo dado, 60. O próximo?

> [!resposta] Ver a resolução
>
> $0,2 \cdot 60 + 0,8 \cdot 50 = 52$

## Médio

**6.** Janeiro vendeu 90 e janeiro passado, 75. Quanto cresceu no ano?

> [!resposta] Ver a resolução
>
> $\frac{90 - 75}{75} = 20\%$

**7.** Uma série tem período de 7 dias. Que tamanho de média móvel apaga a semana?

> [!resposta] Ver a resolução
>
> **7**: cada janela pega exatamente um dia de cada.

**8.** Tendência de $+5$ por mês, base 200, índice de dezembro 1,4. Previsão para dezembro, daqui a 6 meses?

> [!resposta] Ver a resolução
>
> $(200 + 30) \cdot 1,4 = 322$

**9.** Uma AR(1) sem constante tem $\phi = 0,8$, e o valor de hoje é 50. Preveja os próximos 2.

> [!resposta] Ver a resolução
>
> $0,8 \cdot 50 = 40$ e $0,8 \cdot 40 = 32$: volta devagar para a média, zero.

**10.** Previsões: 100, 110. Reais: 90, 115. Ache o erro absoluto médio.

> [!resposta] Ver a resolução
>
> $\frac{10 + 5}{2} = 7,5$

## Difícil

**11.** Ache a autocorrelação de defasagem 1 de 1, 3, 1, 3, 1, 3.

> [!resposta] Ver a resolução
>
> Média 2; desvios $-1, 1, -1, 1, -1, 1$.
>
> Produtos vizinhos: cinco vezes $-1$. Quadrados: 6.
>
> $-\frac{5}{6}$: um sobe, o outro desce.

**12.** As vendas trimestrais são 80, 100, 90, 130. Ache os índices de cada trimestre.

> [!resposta] Ver a resolução
>
> Média 100: $0,8$; $1,0$; $0,9$; $1,3$. Somam 4, como devem.

**13.** Uma média móvel de 5 dias, em uma série que sobe 2 por dia, fica quantos dias **atrasada**? Quanto erra?

> [!resposta] Ver a resolução
>
> A média está no centro da janela, 2 dias atrás.
>
> Erra $2 \cdot 2 = 4$ para baixo.

**14.** Na suavização exponencial, que peso tem o dado de $k$ dias atrás? Com $\alpha = 0,3$, quanto pesam juntos os 5 últimos?

> [!resposta] Ver a resolução
>
> $\alpha(1 - \alpha)^k$.
>
> $1 - 0,7^5 \approx 83\%$. O passado vai se apagando aos poucos.

**15.** As vendas crescem e o pulo de dezembro cresce **junto**. Modelo de somar ou de multiplicar? Que truque transforma um no outro?

> [!resposta] Ver a resolução
>
> De **multiplicar**: dezembro é $1,5$ vez, e não $+100$.
>
> O logaritmo: $\ln(T \cdot S) = \ln T + \ln S$.

## Muito difícil

**16.** Para uma AR(1), $x_t = \phi x_{t-1} + \varepsilon_t$ com $|\phi| < 1$, ache a variância e a autocorrelação $k$.

> [!resposta] Ver a resolução
>
> Variância estável: $V = \phi^2V + \sigma^2$, então $V = \frac{\sigma^2}{1 - \phi^2}$.
>
> $\text{Cov}(x_t, x_{t-1}) = \phi V$, e a cada passo mais um $\phi$: $r_k = \phi^k$.
>
> Com $\phi = 1$, a variância não para de crescer: virou passeio aleatório.

**17.** Uma série de ruído puro passa por uma média móvel de 3. Mostre que o resultado parece ter **ondas**.

> [!resposta] Ver a resolução
>
> $y_t$ e $y_{t+1}$ dividem 2 dos 3 dados: covariância $\frac{2\sigma^2}{9}$, variância $\frac{3\sigma^2}{9}$.
>
> $r_1 = \frac{2}{3}$, $r_2 = \frac{1}{3}$, $r_3 = 0$.
>
> Vizinhos parecidos desenham ondas que não existiam. Alisar demais **inventa** ciclos (efeito Slutsky).

**18.** Uma ação é um passeio aleatório. Mostre que a melhor previsão para amanhã é o preço de hoje, e ache o erro para daqui a 25 dias, com desvio diário de 2.

> [!resposta] Ver a resolução
>
> $x_{t+1} = x_t + \varepsilon$, com média do erro zero: previsão $x_t$.
>
> Em 25 dias: $\sqrt{25} \cdot 2 = 10$. A previsão não muda, e a faixa abre com a raiz do tempo.
>
> Qualquer método que você inventar tem de vencer esse palpite bobo.

**19.** Você tem 100 dados com $r_1 = 0,5$, do tipo AR(1). O desvio de cada um é 10. O erro da média é $\frac{10}{\sqrt{100}} = 1$?

> [!resposta] Ver a resolução
>
> **Não**: vizinhos parecidos repetem informação.
>
> A variância da média é multiplicada por cerca de $\frac{1 + \phi}{1 - \phi} = 3$.
>
> Erro $\approx \sqrt{3} \approx 1,7$. Os 100 dados valem por uns **33** independentes.

**20.** Uma promoção começa em julho, e as vendas de julho são 20% maiores que as de junho. Como estimar o efeito, tendo os dados de uma loja parecida **sem** promoção, que subiu 12%?

> [!resposta] Ver a resolução
>
> Sem promoção, a loja teria subido uns 12%, por estação e tendência.
>
> Efeito: $\frac{1,20}{1,12} \approx 1,07$: cerca de **7%**.
>
> É a diferença das diferenças. Vale se as duas lojas andavam juntas antes: confira nos meses anteriores.

## Errou algum? Volte aqui

- **1, 3, 4, 6, 8, 10, 12, 15, 18 e 20:** [Séries temporais](/conceitos/series-temporais)
- **2, 5, 7, 13, 14 e 17:** [Médias móveis e suavização](/conceitos/medias-moveis-e-suavizacao)
- **9, 11, 16 e 19:** [Autocorrelação](/conceitos/autocorrelacao)
