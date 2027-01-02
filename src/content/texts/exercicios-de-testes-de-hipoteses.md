> [!analogia] O tribunal
>
> O réu é inocente até prova em contrário. A promotoria mostra as provas, e o júri pergunta: “se ele fosse **inocente**, isto seria comum ou espantoso?”. Espantoso demais: culpado. Se não, sai livre, e isso não é o mesmo que provar que é santo. No teste, o réu é a hipótese nula.

## Um exercício feito do começo ao fim

Um teste que não está na lista: **a embalagem diz 200 g. Em 36 pacotes, a média foi 198 g, com desvio 5 g. Há motivo para duvidar da embalagem, com $\alpha = 5\%$?**

```conta
Do palpite à decisão
H_0: \mu = 200 | a hipótese a derrubar: a embalagem diz a verdade
\frac{5}{\sqrt{36}} \approx 0,833 | o erro padrão: quanto a média de 36 pacotes balança
z = \frac{198 - 200}{0,833} = -2,4 | a amostra caiu a 2,4 erros padrão do que se esperava
P(Z < -2,4) \approx 0,0082 | a chance de uma amostra tão baixa, se a embalagem fosse verdade
2 \cdot 0,0082 \approx 0,016 | dois lados, porque um excesso também seria estranho
0,016 < 0,05 | raro demais para ser acaso: **rejeite** $H_0$
198 \pm 1,63 | prova real: o intervalo de 95% vai de 196,4 a 199,6, e o 200 ficou fora
```

## Fácil

**1.** Uma empresa diz que o pacote tem 500 g. Você quer testar. Escreva $H_0$.

> [!resposta] Ver a resolução
>
> $H_0$ é a afirmação que está em julgamento, com um sinal de igual:
>
> $$
> H_0: \mu = 500
> $$
>
> A outra, $H_1$, é o que se suspeita: $\mu \ne 500$, ou $\mu < 500$ se só falta importa. Escolha antes de pesar.

**2.** $p = 0,02$ e $\alpha = 0,05$. O que se faz?

> [!resposta] Ver a resolução
>
> O valor-p é a chance de ver algo assim se $H_0$ fosse verdade. Deu 2%, e a linha é 5%:
>
> $0,02 < 0,05$: **rejeite** $H_0$.

**3.** Rejeitar uma nula que era verdade é que tipo de erro?

> [!resposta] Ver a resolução
>
> $H_0$ era verdade e foi rejeitada: alarme falso. É o erro do tipo **1**, e sua chance é o $\alpha$.
>
> O tipo 2 é o contrário: a nula era falsa, e o teste não percebeu.

**4.** $\bar{x} = 12$, $\mu_0 = 10$, erro padrão 0,8. Calcule $z$.

> [!resposta] Ver a resolução
>
> Distância do esperado, medida em erros padrão:
>
> $$
> z = \frac{12 - 10}{0,8} = 2,5
> $$

**5.** Para comparar a pressão das **mesmas** pessoas antes e depois, que teste usar?

> [!resposta] Ver a resolução
>
> As duas medidas são da mesma pessoa. Tire a diferença de cada uma e teste se a média das diferenças é zero: teste **pareado**.
>
> Assim some a variação entre as pessoas, e sobra só a mudança.

## Médio

**6.** Nesse $z = 2,5$, ache o valor-p dos dois lados.

> [!resposta] Ver a resolução
>
> A cauda acima de 2,5 é $0,0062$. Dos dois lados, porque $-2,5$ seria igualmente estranho:
>
> $$
> 2 \cdot 0,0062 = 0,0124
> $$
>
> Cerca de **1,2%**: abaixo de 5%.

**7.** Um dado é lançado 60 vezes e dá 5, 8, 9, 8, 10 e 20. Calcule o qui-quadrado (limite 11,07, com 5 graus).

> [!resposta] Ver a resolução
>
> **Esperado**, em um dado honesto: $\frac{60}{6} = 10$ em cada face.
>
> **Desvios:** $-5, -2, -1, -2, 0, 10$. **Quadrados:** $25, 4, 1, 4, 0, 100$. Cada um é dividido por 10.
>
> $$
> \frac{25 + 4 + 1 + 4 + 0 + 100}{10} = \frac{134}{10} = 13,4
> $$
>
> São $6 - 1 = 5$ graus, com limite 11,07. Passou: o dado parece **viciado**. Quase todo o valor veio da última face.

**8.** Diferenças (depois menos antes): 3, 1, 4, 2, 0. Calcule $t$.

> [!resposta] Ver a resolução
>
> **Média:** $\frac{3 + 1 + 4 + 2 + 0}{5} = 2$.
>
> **Desvios ao quadrado:** $1, 1, 4, 0, 4$, soma 10. $s^2 = \frac{10}{4} = 2,5$, e $s \approx 1,58$.
>
> **Erro padrão:** $\frac{1,58}{\sqrt{5}} \approx 0,707$.
>
> $$
> t = \frac{2}{0,707} \approx 2,83
> $$
>
> O limite com $5 - 1 = 4$ graus é 2,78: **rejeita**, por pouco. Uma pessoa a menos poderia mudar o resultado.

**9.** Um teste tem poder 80% e $\alpha = 5\%$. De 100 estudos de efeitos **reais**, quantos vão falhar em achar?

> [!resposta] Ver a resolução
>
> Poder é a chance de achar um efeito que existe. O resto é o erro do tipo 2:
>
> $$
> \beta = 1 - 0,80 = 0,20
> $$
>
> De 100 estudos de efeitos reais, uns **20** não acham nada. “Não achou” não é “não existe”.

**10.** Site A: 50 compras em 1.000. Site B: 70 em 1.000. Calcule $z$.

> [!resposta] Ver a resolução
>
> Supondo que os sites são iguais, junte os dados: $\frac{50 + 70}{2000} = 0,06$.
>
> **Erro padrão da diferença:**
>
> $$
> \sqrt{0,06 \cdot 0,94 \cdot \left(\frac{1}{1000} + \frac{1}{1000}\right)} \approx 0,0106
> $$
>
> **Diferença:** $0,07 - 0,05 = 0,02$.
>
> $z = \frac{0,02}{0,0106} \approx 1,88$. Não chega a 1,96: por pouco, **não** rejeita.
>
> Não prova que são iguais. Com mais visitas, a dúvida se resolve.

## Difícil

**11.** Uma moeda deu 9 caras em 10. Ache o valor-p exato, dos dois lados.

> [!resposta] Ver a resolução
>
> Há $2^{10} = 1024$ sequências. “Tão estranho quanto 9 caras, ou mais” inclui 9 e 10 caras, e também 1 e 0.
>
> **10 caras:** 1 sequência. **9 caras:** $\binom{10}{9} = 10$. Do outro lado, o mesmo.
>
> $$
> \frac{2(1 + 10)}{1024} = \frac{22}{1024} \approx 2,1\%
> $$
>
> Abaixo de 5%: a moeda é suspeita.

**12.** Três grupos de 3 dados: (1, 2, 3), (2, 3, 4), (6, 7, 8). Calcule $F$.

> [!resposta] Ver a resolução
>
> **Médias:** 2, 3 e 7. **Geral:** $\frac{2 + 3 + 7}{3} = 4$.
>
> **Entre os grupos:** distâncias à geral $-2, -1, 3$, cada uma valendo por 3 dados: $3(4 + 1 + 9) = 42$. Graus: $3 - 1 = 2$. Média: $\frac{42}{2} = 21$.
>
> **Dentro:** em cada grupo, $1 + 0 + 1 = 2$; total 6. Graus: $9 - 3 = 6$. Média: $\frac{6}{6} = 1$.
>
> $$
> F = \frac{21}{1} = 21
> $$
>
> Os grupos diferem entre si 21 vezes mais do que o acaso de dentro explicaria. O limite é 5,14: **enorme**.

**13.** Um estudo com 1 milhão de pessoas acha uma diferença de altura de 0,05 cm, com $p = 0,0001$. Ela importa?

> [!resposta] Ver a resolução
>
> O valor-p mede **surpresa**, e não tamanho. Com um milhão de pessoas, o erro padrão é minúsculo, e qualquer nada aparece.
>
> Meça o tamanho, em desvios:
>
> $$
> d = \frac{0,05}{8} \approx 0,006
> $$
>
> Meio milímetro. Existe, e **não importa** para ninguém. Diga sempre o tamanho do efeito junto com o $p$.

**14.** Quantas pessoas por grupo para notar $d = 0,5$ com poder 80%? (Use $n \approx \frac{16}{d^2}$.) E para notar $d = 0,1$?

> [!resposta] Ver a resolução
>
> **Para $d = 0,5$:** $\frac{16}{0,5^2} = \frac{16}{0,25} = 64$ por grupo.
>
> **Para $d = 0,1$:** $\frac{16}{0,01} = 1600$.
>
> $$
> \frac{1600}{64} = 25
> $$
>
> Efeito 5 vezes menor pede $5^2 = 25$ vezes mais gente.
>
> De onde vem o 16: $2(1,96 + 0,84)^2 \approx 15,7$. O 1,96 é dos 5%, e o 0,84, do poder de 80%.

**15.** O mesmo dado permite testar “maior que” (um lado) ou “diferente de” (dois lados). Alguém viu que deu para cima e então escolheu um lado. Qual o erro real, se dizia 5%?

> [!resposta] Ver a resolução
>
> Suponha que não há efeito nenhum.
>
> **Deu para cima** e ele escolheu “maior que”: apita se cair nos 5% do alto.
>
> **Deu para baixo**, ele teria escolhido “menor que”: apitaria nos 5% de baixo.
>
> $$
> 5\% + 5\% = 10\%
> $$
>
> O erro real é **10%**, o dobro do anunciado. O lado se escolhe **antes** de olhar.

## Muito difícil

**16.** De 1.000 ideias testadas, 10% são verdadeiras. Com $\alpha = 5\%$ e poder 80%, que fração dos resultados “significativos” é **falsa**? E se o poder for 20%?

> [!resposta] Ver a resolução
>
> Conte as 1.000 ideias.
>
> **Verdadeiras:** 100. Com poder 80%, o teste acha 80. **Falsas:** 900. Apitam 5%: 45.
>
> “Significativos”: $80 + 45 = 125$.
>
> $$
> \frac{45}{125} = 36\%
> $$
>
> **Com poder 20%:** acham-se 20 verdadeiras, e as 45 falsas continuam: $\frac{45}{65} \approx 69\%$.
>
> “$p < 0,05$” não quer dizer “5% de chance de estar errado”. Depende de quantas ideias boas havia e do poder. É a conta do teste de doença rara.

**17.** Mostre que, se a nula é verdadeira (e a estatística é contínua), o valor-p é **uniforme** entre 0 e 1.

> [!resposta] Ver a resolução
>
> Tome um teste que apita para valores grandes de $T$. O valor-p é a cauda acima do que se viu: $p = 1 - F(T)$.
>
> **A chance de $p$ ser no máximo $u$:** $1 - F(T) \le u$ é o mesmo que $F(T) \ge 1 - u$.
>
> $F(T)$ é uniforme de 0 a 1, porque $P(F(T) \le a) = P(T \le F^{-1}(a)) = a$. Então:
>
> $$
> P(p \le u) = 1 - (1 - u) = u
> $$
>
> Essa é a acumulada da **uniforme**.
>
> Por isso, sem efeito nenhum, 5% dos testes dão $p < 0,05$, 1% dão $p < 0,01$, e $0,9$ é tão comum quanto $0,5$.
>
> Um $p$ alto não é prova de que a nula vale. Ele só não é surpresa.

**18.** Valores-p de 5 testes: 0,003; 0,012; 0,021; 0,04; 0,3. Com $\alpha = 5\%$, quais passam por Bonferroni? E por Benjamini e Hochberg?

> [!resposta] Ver a resolução
>
> **Bonferroni.** Divida o $\alpha$ pelo número de testes: $\frac{0,05}{5} = 0,01$. Só **0,003** passa.
>
> **Benjamini e Hochberg.** Em ordem, o $i$-ésimo tem limite $\frac{i}{5} \cdot 0,05$: $0,01;\ 0,02;\ 0,03;\ 0,04;\ 0,05$.
>
> Compare: $0,003 \le 0,01$ sim; $0,012 \le 0,02$ sim; $0,021 \le 0,03$ sim; $0,04 \le 0,04$ sim; $0,3 \le 0,05$ não.
>
> Ache o **último** que passa, o 4º, e aceite todos até ele: **quatro**.
>
> Bonferroni evita que haja um alarme falso sequer, e perde achados. O outro aceita que uns 5% dos achados sejam falsos, e acha mais. Para triagem, o segundo; para decidir de vez, o primeiro.

**19.** Dois grupos de 3: (1, 2, 4) e (5, 7, 9). Faça um teste de **permutação**: misture os rótulos. Qual o menor valor-p possível, dos dois lados?

> [!resposta] Ver a resolução
>
> **A ideia.** Se os grupos fossem iguais, os rótulos não diriam nada. Embaralhe-os de todos os jeitos e veja onde cai a divisão observada.
>
> **Quantas divisões:** escolher 3 dos 6 para o primeiro grupo: $\binom{6}{3} = 20$.
>
> **Quão extrema é a nossa:** o primeiro grupo tem os três menores. Não há divisão mais extrema. A trocada, com os três maiores primeiro, é igual do outro lado.
>
> $$
> \frac{2}{20} = 0,1
> $$
>
> O menor valor-p possível é **10%**. Com 3 e 3, nunca se chega a 5%, por mais claro que pareça.
>
> Com 4 e 4: $\binom{8}{4} = 70$, e $\frac{2}{70} \approx 2,9\%$. Aí já dá.

**20.** Alguém espia os dados a cada 100 pessoas e para quando $p < 0,05$. Com 2 olhadas ($n = 100$ e $200$) e nenhuma diferença real, mostre que o alarme falso passa de 5%.

> [!resposta] Ver a resolução
>
> **As duas olhadas são parecidas, mas não iguais.** A segunda usa os 100 dados da primeira e mais 100 novos. A correlação entre os $z$ é $\sqrt{\frac{100}{200}} \approx 0,71$.
>
> **Os extremos.** Se fossem a mesma, o alarme falso seria 5%. Se fossem independentes:
>
> $$
> 1 - 0,95^2 = 9,75\%
> $$
>
> Com correlação $0,71$, fica no meio. A conta exata dá cerca de **8,3%**.
>
> **Por que passa de 5%:** a primeira olhada já gasta 5% sozinha. A segunda só pode **acrescentar** casos: os que não apitaram em 100 e apitam em 200.
>
> Com 10 olhadas, chega perto de 19%. Quem espia sem parar acaba “achando” com certeza.
>
> **Conserto:** fixe o tamanho antes, ou use limites mais duros para cada olhada (com duas, cerca de 2,18 no lugar de 1,96).

## Errou algum? Volte aqui

- **1, 4, 17 e 20:** [Teste de hipóteses](/conceitos/teste-de-hipoteses)
- **2, 6, 11 e 15:** [Valor-p](/conceitos/valor-p)
- **3 e 16:** [Erros tipo I e tipo II](/conceitos/erros-tipo-1-e-tipo-2)
- **5:** [Qual teste usar](/conceitos/qual-teste-usar)
- **7:** [Teste qui-quadrado](/conceitos/teste-qui-quadrado)
- **8:** [Teste pareado](/conceitos/teste-pareado)
- **9 e 14:** [Poder de um teste](/conceitos/poder-de-um-teste)
- **10:** [Teste para proporções](/conceitos/teste-para-proporcoes)
- **12:** [ANOVA](/conceitos/anova)
- **13:** [Tamanho do efeito](/conceitos/tamanho-do-efeito)
- **18:** [Comparações múltiplas](/conceitos/comparacoes-multiplas)
- **19:** [Testes não paramétricos](/conceitos/testes-nao-parametricos)
