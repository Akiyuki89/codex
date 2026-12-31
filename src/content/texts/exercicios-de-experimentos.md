> [!analogia] O bolo sem receita
>
> O bolo ficou ótimo. Foi o fermento novo, o forno, os ovos da vizinha? Mudou tudo de uma vez, e ninguém sabe. Faça **dois** bolos iguais, mude só o fermento, e sirva sem dizer qual é qual. Isto é um experimento controlado, e é a melhor invenção para não enganar a si mesmo.

## Fácil

**1.** Para testar um adubo, metade dos vasos recebe e metade não. Como escolher quais?

> [!resposta] Ver a resolução
>
> Por **sorteio**.

**2.** Como se chama o grupo que não recebe o tratamento?

> [!resposta] Ver a resolução
>
> Grupo de **controle**.

**3.** Nem o paciente nem o médico sabem quem tomou o remédio. Que nome tem?

> [!resposta] Ver a resolução
>
> **Duplo-cego**.

**4.** Pela lei de Benford, que primeiro algarismo é o mais comum?

> [!resposta] Ver a resolução
>
> O **1**, em cerca de 30% dos números.

**5.** Uma pesquisa sobre internet foi feita **pela internet**. Quem ficou de fora?

> [!resposta] Ver a resolução
>
> Quem não tem acesso: justamente quem mais importava.

## Médio

**6.** Quem tem isqueiro no bolso tem mais câncer de pulmão. Qual a variável de confusão?

> [!resposta] Ver a resolução
>
> O **cigarro**.

**7.** Um teste A/B: A teve 4% de 5.000, B teve 5% de 5.000. Calcule $z$.

> [!resposta] Ver a resolução
>
> Junto: 4,5%. Erro: $\sqrt{0,045 \cdot 0,955 \cdot \frac{2}{5000}} \approx 0,00415$.
>
> $\frac{0,01}{0,00415} \approx 2,41$: passa de 1,96.

**8.** Quantas visitas por grupo para notar a mudança de 5% para 6%? (Use $n \approx \frac{16\,p(1 - p)}{\delta^2}$.)

> [!resposta] Ver a resolução
>
> $\frac{16 \cdot 0,055 \cdot 0,945}{0,0001} \approx 8.300$

**9.** “As pessoas de sucesso acordam às 5h.” O que falta nessa frase?

> [!resposta] Ver a resolução
>
> Quantas acordam às 5h e **não** têm sucesso. Só se olhou para quem venceu: viés de sobrevivência.

**10.** Alguém testa 20 cores de botão contra a atual, a 5%. Chance de pelo menos uma parecer melhor ou pior por acaso?

> [!resposta] Ver a resolução
>
> $1 - 0,95^{20} \approx 64\%$

## Difícil

**11.** Os aviões voltavam da guerra com furos nas asas e na cauda, e quase nenhum no motor. Onde pôr a blindagem?

> [!resposta] Ver a resolução
>
> No **motor**: os atingidos ali não voltaram para ser contados. O furo que falta é o que mata. (É a história de Abraham Wald.)

**12.** Um remédio é testado em 100 voluntários, e os que **tomaram todos** os comprimidos melhoraram mais. Prova que funciona?

> [!resposta] Ver a resolução
>
> Não: quem segue tudo à risca também come e dorme melhor. Até com placebo isso acontece.
>
> Compare os grupos **como foram sorteados**, tomando ou não.

**13.** Um curso compara as notas de quem se inscreveu com as de quem não quis. Diferença: 12 pontos. Um sorteio entre inscritos deu 3 pontos. De onde vieram os outros 9?

> [!resposta] Ver a resolução
>
> Da **escolha**: quem se inscreve já é mais motivado.
>
> $12 = 3$ do curso $+ 9$ de seleção.

**14.** Em 1.000 notas fiscais, 90 começam com 9. Pela lei de Benford, seriam quantas? Calcule o $z$.

> [!resposta] Ver a resolução
>
> $\log_{10}\frac{10}{9} \approx 4,6\%$: 46.
>
> Desvio $\sqrt{1000 \cdot 0,046 \cdot 0,954} \approx 6,6$. $z \approx \frac{44}{6,6} \approx 6,7$.
>
> Muito suspeito, por exemplo, de notas logo **abaixo** de um limite de 1.000. É motivo para olhar, não prova de fraude.

**15.** Um experimento tem 20 homens e 20 mulheres. O sorteio simples pode deixar 14 homens em um grupo. Como evitar?

> [!resposta] Ver a resolução
>
> Sorteie **dentro** de cada sexo: 10 e 10. É o experimento em blocos.
>
> Bloqueie o que você conhece, sorteie o resto.

## Muito difícil

**16.** Um teste A/B deveria dividir meio a meio, e vieram 5.200 e 4.800. Você continua a análise?

> [!resposta] Ver a resolução
>
> Desvio de uma divisão justa: $\sqrt{10000 \cdot 0,25} = 50$. $z = \frac{200}{50} = 4$.
>
> **Não**: a divisão está quebrada (robôs, erro de carregamento…), e quem sumiu pode não ser gente qualquer. Conserte antes. Nenhum resultado bonito vale.

**17.** Por que a lei de Benford dá $\log_{10}\left(1 + \frac{1}{d}\right)$? Use que ela não pode mudar se trocarmos reais por dólares.

> [!resposta] Ver a resolução
>
> Trocar a moeda multiplica tudo: no logaritmo, **empurra**.
>
> Só uma distribuição uniforme na parte quebrada de $\log_{10} x$ não muda com empurrões.
>
> Começar com $d$ é ter essa parte entre $\log_{10} d$ e $\log_{10}(d + 1)$: a largura é $\log_{10}\frac{d + 1}{d}$.

**18.** Um pesquisador mede 5 resultados, em 2 subgrupos, com 3 jeitos de limpar os dados, e conta só o melhor. Se fossem testes independentes sem efeito nenhum, qual a chance de um “achado” a 5%? Como publicar honestamente?

> [!resposta] Ver a resolução
>
> $5 \cdot 2 \cdot 3 = 30$ caminhos: $1 - 0,95^{30} \approx 79\%$. (Como se parecem entre si, é um pouco menos.)
>
> Registre antes qual é **o** resultado principal; ou conte todos e corrija; ou confirme em dados novos.

**19.** Um programa social é dado só a quem tem renda abaixo de 1.000. Não houve sorteio. Como medir o efeito dele mesmo assim?

> [!resposta] Ver a resolução
>
> Compare quem ganha 990 com quem ganha 1.010: são quase **iguais**, e só um recebe.
>
> O pulo no gráfico do resultado, bem em 1.000, é o efeito.
>
> É a regressão descontínua. Vale para quem está perto da linha, e se ninguém mexe na renda para passar.

**20.** Para saber se estudar mais aumenta a renda, alguém usa o fato de que pessoas nascidas em certos meses são obrigadas a ficar mais tempo na escola. Nascer nesses meses dá 0,1 ano a mais de estudo e 0,9% a mais de renda. Estime o efeito de um ano. O que precisa ser verdade?

> [!resposta] Ver a resolução
>
> O mês é um **sorteio da natureza**. $\frac{0,9\%}{0,1} = 9\%$ por ano.
>
> Precisa: o mês só mexer na renda **pela** escola. Se famílias ricas têm filhos em outros meses, desanda.
>
> Chama-se variável instrumental: achar, no mundo, um sorteio que ninguém fez.

## Errou algum? Volte aqui

- **1, 2, 3, 12, 15 e 19:** [Experimento controlado](/conceitos/experimento-controlado)
- **4, 14 e 17:** [Lei de Benford](/conceitos/lei-de-benford)
- **5, 9 e 11:** [Vieses nos dados](/conceitos/vieses-nos-dados)
- **6, 13 e 20:** [Variável de confusão](/conceitos/variavel-de-confusao)
- **7, 8 e 16:** [Teste A/B em fórmulas](/conceitos/teste-a-b)
- **10 e 18:** [P-hacking](/conceitos/p-hacking)
