> [!analogia] O bolo sem receita
>
> O bolo ficou ótimo. Foi o fermento novo, o forno, os ovos da vizinha? Mudou tudo de uma vez, e ninguém sabe. Faça **dois** bolos iguais, mude só o fermento, e sirva sem dizer qual é qual. Isto é um experimento controlado, e é a melhor invenção para não enganar a si mesmo.

## Um exercício feito do começo ao fim

Um experimento que não está na lista: **oito vasos foram sorteados em dois grupos. Com adubo, cresceram 20, 22, 24 e 26 cm; sem, 14, 16, 17 e 21. O adubo faz crescer, ou foi sorte do sorteio?** A pergunta “cresce mais?” foi fixada antes.

```conta
Refazer o sorteio de todos os jeitos
\frac{92}{4} - \frac{68}{4} = 23 - 17 = 6 | a diferença vista: 6 cm a favor do adubo
\binom{8}{4} = 70 | se o adubo não faz nada, qualquer divisão em 4 e 4 era igualmente provável
20+22+24+26 = 92 | a soma do grupo com adubo; procure divisões com soma 92 ou mais
21+22+24+26 = 93 | a única que passa: troque o 20 pelo 21
2 | contando a nossa, são duas divisões tão boas ou melhores
\frac{2}{70} \approx 2,9\% | a sorte sozinha faria isso em 3% das vezes: há bom indício a favor do adubo
```

## Fácil

**1.** Para testar um adubo, metade dos vasos recebe e metade não. Como escolher quais?

> [!resposta] Ver a resolução
>
> Por **sorteio**: numere os vasos e tire os números.
>
> Se você escolher, pode pôr o adubo nos mais bonitos sem perceber. O sorteio espalha por igual o que você sabe e o que você não sabe: sol, terra, sementes.

**2.** Como se chama o grupo que não recebe o tratamento?

> [!resposta] Ver a resolução
>
> Grupo de **controle**. Ele mostra o que aconteceria sem o tratamento.
>
> Sem ele, uma planta que cresceu pelo verão pareceria ter crescido pelo adubo.

**3.** Nem o paciente nem o médico sabem quem tomou o remédio. Que nome tem?

> [!resposta] Ver a resolução
>
> **Duplo-cego**. O paciente não sabe, e a esperança não muda a resposta. O médico não sabe, e não mede com boa vontade.

**4.** Pela lei de Benford, que primeiro algarismo é o mais comum?

> [!resposta] Ver a resolução
>
> O **1**. Pela lei, a fração é:
>
> $$
> \log_{10}\left(1 + \frac{1}{1}\right) = \log_{10} 2 \approx 0,301
> $$
>
> Cerca de 30%. O 9 fica com menos de 5%.

**5.** Uma pesquisa sobre internet foi feita **pela internet**. Quem ficou de fora?

> [!resposta] Ver a resolução
>
> Quem **não tem acesso**: só respondeu quem já estava na internet.
>
> São justamente as pessoas que mais importavam. A pesquisa pode achar que “100% usam internet”. Pergunte por telefone, ou na porta.

## Médio

**6.** Quem tem isqueiro no bolso tem mais câncer de pulmão. Qual a variável de confusão?

> [!resposta] Ver a resolução
>
> O **cigarro**. Quem fuma carrega isqueiro, e quem fuma tem mais câncer. Ele mexe nas duas coisas.
>
> Compare só fumantes, ou só quem não fuma: a ligação com o isqueiro some.

**7.** Um teste A/B: A teve 4% de 5.000, B teve 5% de 5.000. Calcule $z$.

> [!resposta] Ver a resolução
>
> **Junto**, supondo que são iguais: $\frac{200 + 250}{10000} = 4,5\%$.
>
> **Erro padrão da diferença:**
>
> $$
> \sqrt{0,045 \cdot 0,955 \cdot \frac{2}{5000}} \approx 0,00415
> $$
>
> **Escore:** $\frac{0,05 - 0,04}{0,00415} \approx 2,41$.
>
> Passa de 1,96: B parece **melhor** de verdade.

**8.** Quantas visitas por grupo para notar a mudança de 5% para 6%? (Use $n \approx \frac{16\,p(1 - p)}{\delta^2}$.)

> [!resposta] Ver a resolução
>
> **$\delta$**, a mudança a notar: $0,06 - 0,05 = 0,01$, e $\delta^2 = 0,0001$.
>
> **$p$**, a média das duas taxas: $0,055$. Então $p(1 - p) = 0,055 \cdot 0,945 \approx 0,052$.
>
> $$
> \frac{16 \cdot 0,052}{0,0001} \approx 8.300
> $$
>
> Por **grupo**. Mudança pequena em taxa pequena pede muita gente.

**9.** “As pessoas de sucesso acordam às 5h.” O que falta nessa frase?

> [!resposta] Ver a resolução
>
> Falta o outro lado: quantas pessoas acordam às 5h e **não** têm sucesso. Padeiros, motoristas, enfermeiros.
>
> Só se olhou para quem venceu: viés de sobrevivência. Para comparar, é preciso a taxa de sucesso de quem acorda cedo e a de quem não acorda.

**10.** Alguém testa 20 cores de botão contra a atual, a 5%. Chance de pelo menos uma parecer melhor ou pior por acaso?

> [!resposta] Ver a resolução
>
> Conte o contrário: nenhuma apita. Cada uma fica quieta com $0,95$:
>
> $$
> 1 - 0,95^{20} \approx 1 - 0,36 = 0,64
> $$
>
> **64%**. Com 20 tentativas, um “vencedor” por acaso é o esperado.

## Difícil

**11.** Os aviões voltavam da guerra com furos nas asas e na cauda, e quase nenhum no motor. Onde pôr a blindagem?

> [!resposta] Ver a resolução
>
> Pergunte que aviões **faltam** na lista. Os tiros acertavam em todo lugar. Se quase nenhum avião que voltou tem furo no motor, é porque os atingidos ali caíram.
>
> Blinde o **motor**: o furo que falta é o que mata. É a história de Abraham Wald.

**12.** Um remédio é testado em 100 voluntários, e os que **tomaram todos** os comprimidos melhoraram mais. Prova que funciona?

> [!resposta] Ver a resolução
>
> **Não prova.** Quem toma todos os comprimidos se cuida em tudo: come, dorme e vai ao médico. Essa pessoa melhoraria mais de qualquer jeito.
>
> Acontece até com placebo: quem toma o placebo direitinho também passa melhor.
>
> **O certo:** compare os grupos **como foram sorteados**, todos contra todos, tomando ou não. O sorteio só garante grupos parecidos se ninguém sai da conta.

**13.** Um curso compara as notas de quem se inscreveu com as de quem não quis. Diferença: 12 pontos. Um sorteio entre inscritos deu 3 pontos. De onde vieram os outros 9?

> [!resposta] Ver a resolução
>
> O sorteio entre inscritos compara pessoas igualmente motivadas. O que ele acha é do curso: **3 pontos**.
>
> $$
> 12 - 3 = 9
> $$
>
> Os outros 9 vêm da **escolha**: quem se inscreve já é mais motivado, e teria notas maiores sem curso nenhum.

**14.** Em 1.000 notas fiscais, 90 começam com 9. Pela lei de Benford, seriam quantas? Calcule o $z$.

> [!resposta] Ver a resolução
>
> **O esperado.** A fração que começa com 9:
>
> $$
> \log_{10}\left(1 + \frac{1}{9}\right) = \log_{10}\frac{10}{9} \approx 0,0458
> $$
>
> Em 1.000 notas, umas **46**.
>
> **O desvio:** $\sqrt{1000 \cdot 0,0458 \cdot 0,9542} \approx 6,6$.
>
> **O escore:** $\frac{90 - 46}{6,6} \approx 6,7$.
>
> Muito longe do acaso. Talvez haja um limite de 1.000 reais para aprovar sem assinatura, e notas de 950 feitas para ficar logo **abaixo** dele.
>
> É motivo para olhar as notas, e não prova de fraude: preços terminados em 9,90 ou 99 fariam parecido.

**15.** Um experimento tem 20 homens e 20 mulheres. O sorteio simples pode deixar 14 homens em um grupo. Como evitar?

> [!resposta] Ver a resolução
>
> Sorteie **dentro** de cada sexo: dos 20 homens, 10 para cada grupo; das 20 mulheres, 10 para cada. Os grupos ficam iguais nisso, por construção.
>
> É o experimento em **blocos**. Ele também diminui o erro, porque a diferença entre os sexos sai da conta.
>
> Bloqueie o que você conhece, e sorteie o resto.

## Muito difícil

**16.** Um teste A/B deveria dividir meio a meio, e vieram 5.200 e 4.800. Você continua a análise?

> [!resposta] Ver a resolução
>
> Teste a própria divisão. Em 10.000 pessoas, meio a meio: média 5.000 e desvio
>
> $$
> \sqrt{10000 \cdot \frac{1}{2} \cdot \frac{1}{2}} = 50
> $$
>
> $z = \frac{5200 - 5000}{50} = 4$. Por acaso, isso acontece 6 vezes em 100 mil.
>
> **Não continue.** A divisão está quebrada: robôs, página que não carrega, gente perdida no caminho. E quem sumiu pode não ser gente qualquer. Aí os grupos não são mais comparáveis.
>
> Ache o defeito e refaça. Nenhum resultado bonito vale.

**17.** Por que a lei de Benford dá $\log_{10}\left(1 + \frac{1}{d}\right)$? Use que ela não pode mudar se trocarmos reais por dólares.

> [!resposta] Ver a resolução
>
> **O que muda ao trocar a moeda.** Todos os valores são multiplicados pelo mesmo número. No logaritmo, multiplicar vira somar: a distribuição de $\log_{10} x$ é **empurrada**.
>
> **O primeiro algarismo** só depende da parte quebrada do logaritmo. Exemplo: $\log_{10} 200 \approx 2,301$ e $\log_{10} 20 \approx 1,301$ têm a mesma parte quebrada, e os dois começam com 2.
>
> **O que não muda com empurrões?** Ande em uma roda de 0 a 1. Só a distribuição **uniforme** fica igual depois de girada por qualquer ângulo.
>
> **A largura de cada algarismo.** Começar com $d$ é ter a parte quebrada entre $\log_{10} d$ e $\log_{10}(d + 1)$. Como é uniforme, a chance é a largura:
>
> $$
> \log_{10}(d + 1) - \log_{10} d = \log_{10}\left(1 + \frac{1}{d}\right)
> $$
>
> Confira: as nove larguras somam $\log_{10} 10 - \log_{10} 1 = 1$.

**18.** Um pesquisador mede 5 resultados, em 2 subgrupos, com 3 jeitos de limpar os dados, e conta só o melhor. Se fossem testes independentes sem efeito nenhum, qual a chance de um “achado” a 5%? Como publicar honestamente?

> [!resposta] Ver a resolução
>
> **Os caminhos:** 5 resultados, em 2 subgrupos, com 3 limpezas: $5 \cdot 2 \cdot 3 = 30$.
>
> **A chance de pelo menos um apitar:**
>
> $$
> 1 - 0,95^{30} \approx 1 - 0,21 = 0,79
> $$
>
> **79%** de “achar” algo onde não há nada. Como os caminhos se parecem entre si, o valor real é menor, e ainda é muito mais que 5%.
>
> **Honestamente:** registre antes qual é **o** resultado principal e como vai limpar. Ou conte os 30 e corrija, com o limite em $\frac{0,05}{30}$. Ou trate o achado como pista e confirme em dados **novos**.

**19.** Um programa social é dado só a quem tem renda abaixo de 1.000. Não houve sorteio. Como medir o efeito dele mesmo assim?

> [!resposta] Ver a resolução
>
> Comparar quem recebe com quem não recebe mistura o programa com a renda. Mas olhe bem perto da linha.
>
> **Quem ganha 990 e quem ganha 1.010 são quase iguais.** A diferença de 20 reais é quase um sorteio. E só um deles recebe.
>
> **No gráfico,** ponha a renda no eixo de baixo e o resultado (por exemplo, a frequência na escola) no outro. Sem programa, a curva seria lisa. O **pulo** bem em 1.000 é o efeito.
>
> Exemplo: logo abaixo, 92% de frequência; logo acima, 86%. Efeito de uns 6 pontos.
>
> É a regressão descontínua. Vale só para quem está **perto** da linha. E só se ninguém mexe na renda declarada para passar: confira se não há gente demais amontoada em 999.

**20.** Para saber se estudar mais aumenta a renda, alguém usa o fato de que pessoas nascidas em certos meses são obrigadas a ficar mais tempo na escola. Nascer nesses meses dá 0,1 ano a mais de estudo e 0,9% a mais de renda. Estime o efeito de um ano. O que precisa ser verdade?

> [!resposta] Ver a resolução
>
> **A ideia.** O mês em que se nasce é um **sorteio da natureza**: não depende de esforço nem de talento.
>
> **O caminho:** mês → mais escola → mais renda. O mês deu $0,1$ ano a mais de estudo, e no fim $0,9\%$ a mais de renda.
>
> Se $0,1$ ano rende $0,9\%$, um ano inteiro rende:
>
> $$
> \frac{0,9\%}{0,1} = 9\%
> $$
>
> **O que precisa ser verdade.** O mês só pode mexer na renda **pela** escola. Se famílias ricas têm filhos em outros meses, ou se o mês muda a saúde, a conta atribui à escola o que não é dela.
>
> E o mês tem de mexer bastante no estudo: dividir por um número perto de zero aumenta qualquer erro.
>
> Chama-se variável instrumental: achar, no mundo, um sorteio que ninguém fez.

## Errou algum? Volte aqui

- **1, 2, 3, 12, 15 e 19:** [Experimento controlado](/conceitos/experimento-controlado)
- **4, 14 e 17:** [Lei de Benford](/conceitos/lei-de-benford)
- **5, 9 e 11:** [Vieses nos dados](/conceitos/vieses-nos-dados)
- **6, 13 e 20:** [Variável de confusão](/conceitos/variavel-de-confusao)
- **7, 8 e 16:** [Teste A/B em fórmulas](/conceitos/teste-a-b)
- **10 e 18:** [P-hacking](/conceitos/p-hacking)
