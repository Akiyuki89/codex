> [!analogia] O bilionário no bar
>
> Dez amigos em um bar, cada um ganha uns 3 mil. Entra um **bilionário**. A renda média do bar vai a dezenas de milhões, e ninguém ficou mais rico. A mediana nem piscou. Quando alguém disser “em média”, pergunte quem entrou no bar.

## Um exercício feito do começo ao fim

Uma lista que não está nos exercícios: **os tempos de entrega de sete pedidos, em minutos, foram 25, 30, 20, 35, 30, 90, 29. Ache a média, a mediana e a moda, e diga qual conta melhor a história.**

```conta
Três centros para os mesmos dados
25+30+20+35+30+90+29 = 259 | some tudo
\bar{x} = \frac{259}{7} = 37 | a parte de cada um, se todos demorassem igual
20, 25, 29, 30, 30, 35, 90 | para a mediana, ponha em ordem primeiro
\text{mediana} = 30 | o 4º de 7: três antes e três depois
\text{moda} = 30 | o único que se repete
\frac{259 - 90}{6} \approx 28,2 | prova: sem o pedido de 90, a média cai 9 minutos, e a mediana quase não se mexe
30 \text{ conta melhor} | seis das sete entregas demoraram menos que a média
```

## Fácil

**1.** Ache a média de 4, 8 e 9.

> [!resposta] Ver a resolução
>
> Some e divida pela quantidade:
>
> $$
> \frac{4 + 8 + 9}{3} = \frac{21}{3} = 7
> $$
>
> Confira: as sobras $-3$, $+1$ e $+2$ somam zero.

**2.** Ache a mediana de 9, 2, 5.

> [!resposta] Ver a resolução
>
> Antes de tudo, ponha em ordem: $2, 5, 9$. O do meio é o **5**.
>
> Quem pega o do meio sem ordenar acha 2, e erra.

**3.** Ache a moda de 3, 5, 5, 7, 5, 3.

> [!resposta] Ver a resolução
>
> Conte as repetições: o 3 aparece duas vezes; o 5, três; o 7, uma.
>
> Moda: **5**.

**4.** Ache a mediana de 1, 4, 6, 20.

> [!resposta] Ver a resolução
>
> Já está em ordem. São 4 números, e há dois no meio: 4 e 6. Fique no meio dos dois:
>
> $$
> \frac{4 + 6}{2} = 5
> $$
>
> O 20 poderia ser 2.000, e a mediana seria a mesma.

**5.** A média de 6 números é 8. Quanto eles somam?

> [!resposta] Ver a resolução
>
> Média é soma dividida por quantidade. Desfaça a divisão:
>
> $$
> 6 \cdot 8 = 48
> $$
>
> Não se sabe quais são os números, mas a soma, sim.

## Médio

**6.** Uma prova vale peso 2, e um trabalho, peso 3. Notas 5 e 9. Média?

> [!resposta] Ver a resolução
>
> O peso diz quantas vezes a nota conta. É como ter duas notas 5 e três notas 9:
>
> $$
> \frac{2 \cdot 5 + 3 \cdot 9}{2 + 3} = \frac{10 + 27}{5} = 7,4
> $$
>
> Divida pela soma dos **pesos**, 5, e não por 2.

**7.** Um investimento rende 21% em um ano e perde 10% no outro. Qual o rendimento médio por ano?

> [!resposta] Ver a resolução
>
> Render 21% é multiplicar por $1,21$. Perder 10% é multiplicar por $0,9$.
>
> Nos dois anos: $1,21 \cdot 0,9 = 1,089$.
>
> Procure um fator $f$ que, usado duas vezes, dê o mesmo: $f^2 = 1,089$.
>
> $$
> f = \sqrt{1,089} \approx 1,0436
> $$
>
> Rendeu **4,4%** por ano. A média comum, $\frac{21 - 10}{2} = 5,5\%$, promete demais: $1,055^2 \approx 1,113$.

**8.** Fui a 60 km/h e voltei a 90 pelo mesmo caminho. Velocidade média?

> [!resposta] Ver a resolução
>
> Velocidade média é distância total sobre **tempo** total. Suponha 180 km para cada lado.
>
> **Ida:** $\frac{180}{60} = 3$ horas. **Volta:** $\frac{180}{90} = 2$ horas.
>
> $$
> \frac{360}{3 + 2} = 72 \text{ km/h}
> $$
>
> É menos que 75, porque passei **mais tempo** devagar. A distância escolhida não importa: a fórmula geral é a média harmônica.

**9.** A média de 9 notas é 6. Que décima nota leva a média a 6,3?

> [!resposta] Ver a resolução
>
> Trabalhe com somas. As 9 notas somam $9 \cdot 6 = 54$. Para 10 notas com média 6,3, a soma é $63$.
>
> $$
> 63 - 54 = 9
> $$
>
> Precisa de um **9** para subir só 0,3: uma nota sozinha pesa pouco entre dez.

**10.** Salários: 2, 2, 3, 3, 3, 4, 40 (em mil). Compare média e mediana.

> [!resposta] Ver a resolução
>
> **Média:** $2 + 2 + 3 + 3 + 3 + 4 + 40 = 57$, e $\frac{57}{7} \approx 8,1$ mil.
>
> **Mediana:** já em ordem, o 4º de 7 é **3** mil.
>
> Seis das sete pessoas ganham menos da metade da “média”. Um salário só puxou a conta.
>
> Para dizer quanto ganha uma pessoa típica ali, use a mediana.

## Difícil

**11.** A média de uma turma de 20 é 7. Entram 5 alunos, com média 5. Qual a nova média?

> [!resposta] Ver a resolução
>
> Volte às somas: $20 \cdot 7 = 140$ e $5 \cdot 5 = 25$.
>
> $$
> \frac{140 + 25}{20 + 5} = \frac{165}{25} = 6,6
> $$
>
> Não é 6, o meio entre 7 e 5: o grupo de 20 pesa mais.

**12.** Cinco números inteiros têm média 6, mediana 5 e moda única 4. Dê um exemplo.

> [!resposta] Ver a resolução
>
> Monte aos poucos.
>
> **Média 6:** a soma é $5 \cdot 6 = 30$.
>
> **Mediana 5:** em ordem, o terceiro é 5.
>
> **Moda 4:** o 4 tem de se repetir, e só cabem dois números antes do 5. Então começa com 4, 4, 5.
>
> **O resto:** $30 - 13 = 17$, para dois números maiores que 5 e diferentes entre si, para não criar outra moda.
>
> $8 + 9 = 17$. Resposta: **4, 4, 5, 8, 9**. Também serve 4, 4, 5, 7, 10.

**13.** Um fundo compra R\$ 600 de uma ação por mês, com preços 10, 20 e 30. Qual o preço médio pago por ação?

> [!resposta] Ver a resolução
>
> Preço médio é dinheiro gasto sobre ações compradas.
>
> **Ações:** $\frac{600}{10} = 60$, $\ \frac{600}{20} = 30$ e $\frac{600}{30} = 20$. Total 110.
>
> **Gasto:** $3 \cdot 600 = 1800$.
>
> $$
> \frac{1800}{110} \approx 16,36
> $$
>
> É menor que 20, a média dos preços. Com dinheiro fixo, compram-se mais ações quando estão baratas.
>
> Essa é a média **harmônica** de 10, 20 e 30.

**14.** Que número $c$ faz a soma das **distâncias** a 1, 2 e 9 ser a menor? E a soma dos quadrados?

> [!resposta] Ver a resolução
>
> **Distâncias.** Teste os candidatos. Em $c = 2$: $1 + 0 + 7 = 8$. Em $c = 4$: $3 + 2 + 5 = 10$. Em $c = 1$: $0 + 1 + 8 = 9$.
>
> Por que o do meio ganha: andando 1 para a direita a partir de 2, dois números ficam 1 mais longe, e só um fica mais perto. A **mediana**, 2.
>
> **Quadrados.** $S(c) = (1 - c)^2 + (2 - c)^2 + (9 - c)^2$. Derive e iguale a zero:
>
> $$
> -2(1 + 2 + 9 - 3c) = 0
> $$
>
> $3c = 12$, e $c = 4$: a **média**.
>
> O quadrado dá muito peso ao 9, que está longe, e puxa o ponto para ele.

**15.** Todos os salários de uma empresa sobem 500 reais. E se subissem 10%? O que acontece com a média e com a mediana em cada caso?

> [!resposta] Ver a resolução
>
> **Mais 500.** A soma de $n$ salários cresce $500n$, e a média, 500. Na mediana, a ordem não muda, e quem está no meio também ganhou 500.
>
> **Mais 10%.** Tudo é multiplicado por $1,1$: a soma, a média e o valor do meio. As duas crescem 10%.
>
> Exemplo: 2, 3, 7 mil tem média 4 e mediana 3. Com 10%: 2,2, 3,3 e 7,7 mil, média 4,4 e mediana 3,3.
>
> As duas acompanham qualquer reta: $ax + b$ nos dados vira $ax + b$ no centro.

## Muito difícil

**16.** Mostre que $\sqrt{ab} \le \dfrac{a + b}{2}$ para $a, b \ge 0$. Quando dá igual?

> [!resposta] Ver a resolução
>
> Comece por algo que sempre vale: um quadrado não é negativo.
>
> $$
> \left(\sqrt{a} - \sqrt{b}\right)^2 \ge 0
> $$
>
> Abra: $a - 2\sqrt{ab} + b \ge 0$.
>
> Passe o termo do meio para o outro lado: $a + b \ge 2\sqrt{ab}$.
>
> Divida por 2:
>
> $$
> \frac{a + b}{2} \ge \sqrt{ab}
> $$
>
> **Quando é igual?** Quando o quadrado do começo é zero: $\sqrt{a} = \sqrt{b}$, isto é, $a = b$.
>
> Confira com 4 e 9: $\sqrt{36} = 6$ e $\frac{13}{2} = 6,5$.

**17.** Uma empresa abre uma filial, e o salário médio de **cada** cargo sobe, mas o da empresa toda cai. Como?

> [!resposta] Ver a resolução
>
> A média geral depende de duas coisas: do salário de cada cargo e de **quantos** há em cada cargo.
>
> **Antes:** 1 gerente a 10 mil e 1 auxiliar a 2 mil. Média $\frac{12}{2} = 6$ mil.
>
> **Depois:** 1 gerente a 11 mil e 4 auxiliares a 2,2 mil:
>
> $$
> \frac{11 + 4 \cdot 2,2}{5} = \frac{19,8}{5} \approx 4
> $$
>
> Cada cargo ganhou 10% de aumento, e a média geral caiu um terço.
>
> Mudou a **mistura**: agora há muito mais gente no cargo que ganha menos. Compare sempre cargo com cargo.

**18.** Mostre que a média e a mediana nunca se afastam mais de **um desvio padrão**.

> [!resposta] Ver a resolução
>
> Chame a média de $\mu$ e a mediana de $m$. São três passos.
>
> **Um.** A distância entre elas é $\lvert E(X - m) \rvert$. Somar com sinais cancela coisas; somar distâncias, não:
>
> $$
> \lvert \mu - m \rvert \le E\lvert X - m \rvert
> $$
>
> **Dois.** A mediana é o ponto de menor distância média (exercício 14). Então trocar $m$ por $\mu$ só aumenta: $E\lvert X - m \rvert \le E\lvert X - \mu \rvert$.
>
> **Três.** A média das distâncias não passa da raiz da média dos quadrados, porque uma variância não é negativa: $E\lvert X - \mu \rvert \le \sqrt{E(X - \mu)^2} = \sigma$.
>
> Encadeie os três:
>
> $$
> \lvert \mu - m \rvert \le \sigma
> $$
>
> Teste com 0, 0, 9: média 3, mediana 0, desvio $\approx 4,2$. Vale para **qualquer** conjunto de dados.

**19.** De 100 dados você sabe só a média, 50, e que nenhum é negativo. No máximo quantos passam de 200? E a mediana, até quanto pode ir?

> [!resposta] Ver a resolução
>
> A soma dos 100 dados é $100 \cdot 50 = 5000$.
>
> **Quantos passam de 200.** Se $k$ passam, só eles somam mais de $200k$, e o resto não é negativo. Então $200k < 5000$, e $k < 25$: no máximo **24**.
>
> **A mediana.** Para subi-la, zere a metade de baixo e divida tudo na de cima. A mediana é a média entre o 50º e o 51º.
>
> Com 50 zeros e 50 valores iguais a 100: $\frac{0 + 100}{2} = 50$.
>
> Com 49 zeros e 51 valores iguais, o 50º e o 51º são os dois altos:
>
> $$
> \frac{5000}{51} \approx 98
> $$
>
> Até cerca de **98**: menos do dobro da média. É Markov de novo.

**20.** Como achar a mediana de um milhão de números sem guardá-los, só com sorteio e uma passada? Diga a ideia e o erro.

> [!resposta] Ver a resolução
>
> **A ideia.** Guarde uma amostra ao acaso de 10 mil números durante a passada, e tome a mediana dela.
>
> **O erro.** Não pergunte pelo valor, e sim pela **posição** na fila do milhão. Cada número sorteado está na metade de baixo com chance $\frac{1}{2}$. A proporção deles na amostra tem desvio:
>
> $$
> \sqrt{\frac{\frac{1}{2} \cdot \frac{1}{2}}{10000}} = \frac{0,5}{100} = 0,5\%
> $$
>
> Dois desvios dão 1%. Em 95% das vezes, a mediana da amostra fica entre os percentis **49 e 51** do total.
>
> A média dispensa esse truque: some tudo e guarde um número. A mediana precisa da **ordem**, e por isso é mais cara.

## Errou algum? Volte aqui

- **1, 5, 9, 11 e 15:** [Média](/conceitos/media-aritmetica)
- **2, 4, 14, 18, 19 e 20:** [Mediana](/conceitos/mediana)
- **3 e 12:** [Moda](/conceitos/moda-estatistica)
- **6 e 17:** [Média ponderada](/conceitos/media-ponderada)
- **7, 8, 13 e 16:** [Médias geométrica e harmônica](/conceitos/medias-geometrica-e-harmonica)
- **10:** [Média, mediana ou moda: qual usar](/conceitos/media-mediana-ou-moda)
