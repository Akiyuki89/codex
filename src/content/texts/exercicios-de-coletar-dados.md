> [!analogia] A colher da sopa
>
> Para saber se a sopa está salgada, ninguém bebe a panela: prova uma **colher**. Funciona, desde que você mexa antes. Sem mexer, a colher conta só a história da superfície. A estatística inteira cabe aí: a colher é a amostra, a panela é a população, e mexer é sortear.

## Um exercício feito do começo ao fim

Uma tabela que não está na lista: **perguntou-se a 40 pessoas quantos livros leram no ano. As respostas: 0 livro, 10 pessoas; 1 livro, 14; 2 livros, 10; 3 livros, 6. Qual a média, e que fração leu pelo menos 2?**

```conta
Da tabela de contagens até a média
10 + 14 + 10 + 6 = 40 | confira o total antes de tudo: ninguém sumiu
\tfrac{10}{40},\ \tfrac{14}{40},\ \tfrac{10}{40},\ \tfrac{6}{40} | frequências relativas: contagem sobre total
25\%,\ 35\%,\ 25\%,\ 15\% | as mesmas em porcentagem; somam 100%
0 \cdot 10 + 1 \cdot 14 + 2 \cdot 10 + 3 \cdot 6 = 52 | livros ao todo: cada valor vezes quantas pessoas o disseram
\bar{x} = \frac{52}{40} = 1,3 | livros sobre **pessoas**, e não sobre as 4 linhas da tabela
25\% + 15\% = 40\% | pelo menos 2 junta as duas últimas linhas
```

## Fácil

**1.** Um médico mede a pressão de 80 dos 3.000 funcionários de uma empresa. Qual é a população e qual é a amostra?

> [!resposta] Ver a resolução
>
> Pergunte: sobre quem se quer saber? Sobre todos os funcionários. Esses são a **população**: 3.000.
>
> E quem foi medido? Os 80. Esses são a **amostra**.

**2.** Cor dos olhos é uma variável de que tipo?

> [!resposta] Ver a resolução
>
> As respostas são palavras (castanho, azul, verde), e então é qualitativa. Não há uma ordem entre elas: nenhuma vem “antes”.
>
> Qualitativa **nominal**.

**3.** Número de gols em um jogo?

> [!resposta] Ver a resolução
>
> É número, e com ele dá para fazer conta: quantitativa. Conta-se um por um, sem meio gol.
>
> Quantitativa **discreta**.

**4.** Em 50 pessoas, 20 preferem café. Qual a frequência relativa?

> [!resposta] Ver a resolução
>
> Relativa quer dizer parte sobre total:
>
> $$
> \frac{20}{50} = \frac{40}{100} = 40\%
> $$
>
> Com ela dá para comparar com um grupo de outro tamanho.

**5.** “A média da amostra foi 7,2.” É parâmetro ou estatística?

> [!resposta] Ver a resolução
>
> O 7,2 foi calculado com os dados da amostra. Outra amostra daria outro número.
>
> É uma **estatística**. O parâmetro seria a média da população toda: fixa, e em geral desconhecida.

## Médio

**6.** Dados: 2, 3, 3, 1, 2, 3, 0, 2, 3, 1. Monte as frequências absolutas e as acumuladas.

> [!resposta] Ver a resolução
>
> Passe pela lista e faça um risco para cada valor.
>
> **Absolutas:** o 0 aparece 1 vez; o 1, duas; o 2, três; o 3, quatro. Confira: $1 + 2 + 3 + 4 = 10$.
>
> **Acumuladas:** vá somando: $1$; $\ 1 + 2 = 3$; $\ 3 + 3 = 6$; $\ 6 + 4 = 10$.
>
> A última acumulada é sempre o total.

**7.** Nessa lista, que porcentagem tem valor 2 **ou menos**?

> [!resposta] Ver a resolução
>
> “2 ou menos” é a frequência acumulada até o 2: são 6 dos 10.
>
> $$
> \frac{6}{10} = 60\%
> $$
>
> Confira pelo resto: 4 pessoas têm 3, que são 40%.

**8.** CEP é uma variável quantitativa?

> [!resposta] Ver a resolução
>
> Teste: a média de dois CEPs quer dizer alguma coisa? Um CEP ser o dobro de outro quer dizer algo? **Não.**
>
> É um número que serve de nome: qualitativa nominal. Ter algarismos não faz uma variável ser quantitativa.

**9.** Notas de satisfação: péssimo, ruim, bom, ótimo. Que tipo é? Dá para tirar média?

> [!resposta] Ver a resolução
>
> São palavras com ordem: péssimo vem antes de ruim, que vem antes de bom. Qualitativa **ordinal**.
>
> **A média** exigiria números, como 1, 2, 3, 4. Isso finge que de péssimo a ruim há a mesma distância que de bom a ótimo, e ninguém mediu isso.
>
> A mediana só usa a ordem, e é mais honesta.

**10.** Um gráfico de setores vai mostrar 45 votos de um total de 120. Qual o ângulo da fatia?

> [!resposta] Ver a resolução
>
> A volta inteira, 360°, são os 120 votos. A fatia leva a mesma proporção:
>
> $$
> \frac{45}{120} \cdot 360° = 45 \cdot 3° = 135°
> $$
>
> Cada voto vale 3 graus.

## Difícil

**11.** Uma tabela tem as faixas $[0, 10)$, $[10, 20)$ e $[20, 40)$, com 5, 8 e 7 pessoas. Estime a média.

> [!resposta] Ver a resolução
>
> Não se sabe o valor exato de cada pessoa, só a faixa. Use o meio dela: 5, 15 e 30.
>
> $$
> \frac{5 \cdot 5 + 8 \cdot 15 + 7 \cdot 30}{20} = \frac{25 + 120 + 210}{20}
> $$
>
> $\frac{355}{20} = 17,75$.
>
> É uma estimativa: supõe que as pessoas se espalham por igual em cada faixa. O meio de 20 a 40 é 30, mesmo a faixa sendo mais larga.

**12.** Nessa tabela, estime a **mediana**.

> [!resposta] Ver a resolução
>
> São 20 pessoas, e a mediana está na metade: a 10ª.
>
> **Em que faixa?** A primeira tem 5. Com a segunda, chega a 13. A 10ª está na segunda, de 10 a 20.
>
> **Quanto andar dentro dela?** Faltam $10 - 5 = 5$ das 8 pessoas da faixa, que tem largura 10:
>
> $$
> 10 + \frac{5}{8} \cdot 10 = 10 + 6,25 = 16,25
> $$
>
> É menor que a média, 17,75: a última faixa, larga, puxa a média.

**13.** Uma academia pergunta aos alunos presentes às 6h quantas vezes treinam por semana. O que há de errado?

> [!resposta] Ver a resolução
>
> Imagine dois alunos: um treina 6 vezes por semana, e o outro, 1. Em uma manhã qualquer, o primeiro tem 6 vezes mais chance de estar lá.
>
> A amostra fica cheia dos que treinam muito, e a média sai **alta demais**. E quem só vai à noite nunca é ouvido.
>
> **Conserto:** sorteie da lista de matrículas, em que cada aluno aparece uma vez.

**14.** Em 200 respostas, 30 vieram em branco. 85 disseram “sim”. Que porcentagem você anuncia?

> [!resposta] Ver a resolução
>
> Responderam $200 - 30 = 170$ pessoas.
>
> **Dos que responderam:** $\frac{85}{170} = 50\%$. **Do total:** $\frac{85}{200} = 42,5\%$.
>
> As duas contas estão certas, e respondem a perguntas diferentes. Diga as duas, e diga que 30 não responderam.
>
> Se os 30 dissessem todos “sim”, daria $\frac{115}{200} = 57,5\%$. Se dissessem “não”, $42,5\%$. Quem cala pode ser diferente de quem fala.

**15.** Em uma turma, a média dos 12 meninos é 6 e a das 18 meninas é 7. Uma tabela diz que a média geral é 6,5. Está certo?

> [!resposta] Ver a resolução
>
> Volte às somas. Meninos: $12 \cdot 6 = 72$. Meninas: $18 \cdot 7 = 126$.
>
> $$
> \frac{72 + 126}{12 + 18} = \frac{198}{30} = 6,6
> $$
>
> **Não** está certo. O 6,5 trata os dois grupos como se fossem do mesmo tamanho.
>
> Há mais meninas, e a média fica mais perto de 7.

## Muito difícil

**16.** Pergunta-se aos alunos de uma escola “quantos irmãos há na sua família, contando você?”, e a média dá 2,6. Por que a média das **famílias** é menor?

> [!resposta] Ver a resolução
>
> Uma família com 4 filhos na escola tem 4 chances de ser ouvida. Uma com 1, só uma. Sem filhos, nenhuma.
>
> Veja em um caso pequeno: uma família com 1 filho e outra com 3.
>
> **Pelas famílias:** $\frac{1 + 3}{2} = 2$.
>
> **Pelos alunos**, que são 4: um diz 1, três dizem 3.
>
> $$
> \frac{1 + 3 + 3 + 3}{4} = \frac{10}{4} = 2,5
> $$
>
> As famílias grandes foram contadas várias vezes. Quem você **sorteia** muda a resposta.

**17.** Para não envergonhar ninguém, cada pessoa joga uma moeda em segredo. Cara: responde a verdade sobre “você já colou?”. Coroa: diz “sim”. Deu 70% de “sim”. Estime quantos colaram.

> [!resposta] Ver a resolução
>
> Chame de $p$ a fração que colou. Há dois caminhos para um “sim”.
>
> **Saiu coroa** ($\frac{1}{2}$): diz “sim” sempre.
>
> **Saiu cara** ($\frac{1}{2}$): diz “sim” só se colou, com chance $p$.
>
> $$
> \frac{1}{2} + \frac{1}{2}p = 0,7
> $$
>
> Tire $\frac{1}{2}$: $\frac{1}{2}p = 0,2$. Logo $p = 0,4 = 40\%$.
>
> Confira em 100 pessoas: 50 “sim” por causa da moeda, e 40% das outras 50, que são 20. Total 70.
>
> Ninguém sabe quem colou, e o total aparece. É a resposta aleatorizada.

**18.** Um sensor marca a temperatura a cada hora, mas falha quando passa de 40 °C. A média dos dados guardados serve?

> [!resposta] Ver a resolução
>
> **Não serve.** Veja com números: as temperaturas foram 30, 35, 42 e 45. A média de verdade é $\frac{152}{4} = 38$.
>
> O sensor guardou só 30 e 35. A média guardada é $32,5$.
>
> Os dados não sumiram ao acaso: sumiram **porque** eram altos. Mais dados não consertam, porque faltariam sempre os mesmos.
>
> Preencher os buracos com a média, $32,5$, só esconderia o problema. Antes de preencher, descubra por que o dado falta.

**19.** Em um país com 200 milhões de pessoas e em uma cidade com 200 mil, sorteiam-se 1.000 de cada. Em qual a pesquisa é mais precisa?

> [!resposta] Ver a resolução
>
> O erro de uma média depende de $\frac{\sigma}{\sqrt{n}}$: entra $n$, o tamanho da amostra. O tamanho da população só aparece em um fator de correção:
>
> $$
> \sqrt{1 - \frac{n}{N}}
> $$
>
> **País:** $\sqrt{1 - \frac{1000}{200.000.000}} \approx 0,999998$.
>
> **Cidade:** $\sqrt{1 - \frac{1000}{200.000}} = \sqrt{0,995} \approx 0,9975$.
>
> Os dois são quase 1: a precisão é praticamente **igual**.
>
> Para provar a sopa, importa o tamanho da colher, e não o da panela. Só quando a colher é quase a panela é que isso muda.

**20.** Você tem dados de altura arredondados para o centímetro. Isso muda a média? E a variância?

> [!resposta] Ver a resolução
>
> O valor guardado é o verdadeiro mais um erro de arredondar, que fica entre $-\frac{1}{2}$ e $\frac{1}{2}$ cm, quase por igual.
>
> **A média do erro** é zero: arredonda tanto para cima quanto para baixo. A média **quase não muda**.
>
> **A variância do erro** é a da uniforme de largura 1: $\int_{-1/2}^{1/2} x^2\,dx = \frac{1}{12} \approx 0,083$. Ela se soma à dos dados.
>
> Com desvio de 8 cm: $64 + 0,083$. Não se nota.
>
> Com desvio de 0,5 cm: $0,25 + 0,083$, um **terço** a mais.
>
> Arredonde bem mais fino que o desvio, e não haverá problema.

## Errou algum? Volte aqui

- **1, 5, 13, 16, 17 e 19:** [População e amostra](/conceitos/populacao-e-amostra)
- **2, 3, 8 e 9:** [Tipos de variáveis](/conceitos/tipos-de-variaveis-estatisticas)
- **4, 6, 7, 10, 11 e 12:** [Tabela de frequências](/conceitos/tabela-de-frequencias)
- **14, 15, 18 e 20:** [O que é estatística](/conceitos/o-que-e-estatistica)
