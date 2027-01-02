> [!definicao]
>
> **P-hacking** é testar muitas análises, subgrupos ou regras de parada até alguma dar $p < 0{,}05$, e apresentar essa como se fosse a única.

> [!analogia] O atirador do Texas
>
> Um homem dispara cem tiros na parede do celeiro. Depois vai até lá, procura onde os furos ficaram mais juntos e **pinta um alvo em volta**. “Vejam que pontaria!” Os furos são verdadeiros. O alvo é que chegou atrasado.

```figura
titulo: Vinte sorteios de puro acaso
plano: 0 21.5 -0.12 1.12
altura: 260
marcas: 5 0.5
passo: Vinte testes em que nada existe. Os valores-p saem espalhados.
ponto neutro: 1 0.493
ponto neutro: 2 0.537
ponto neutro: 3 0.408
ponto neutro: 4 0.714
ponto neutro: 5 0.269
ponto neutro: 6 0.245
ponto neutro: 7 0.696
ponto neutro: 8 0.255
ponto neutro: 9 0.988
ponto neutro: 10 0.727
ponto neutro: 11 0.184
ponto neutro: 12 0.021
ponto neutro: 13 0.598
ponto neutro: 14 0.134
ponto neutro: 15 0.500
ponto neutro: 16 0.600
ponto neutro: 17 0.808
ponto neutro: 18 0.388
ponto neutro: 19 0.546
ponto neutro: 20 0.815
tracejado erro: 0 0.05 21 0.05
passo: Um caiu abaixo de 0,05. É esse que vai para o relatório.
ponto neutro: 1 0.493
ponto neutro: 2 0.537
ponto neutro: 3 0.408
ponto neutro: 4 0.714
ponto neutro: 5 0.269
ponto neutro: 6 0.245
ponto neutro: 7 0.696
ponto neutro: 8 0.255
ponto neutro: 9 0.988
ponto neutro: 10 0.727
ponto neutro: 11 0.184
ponto neutro: 12 0.021
ponto neutro: 13 0.598
ponto neutro: 14 0.134
ponto neutro: 15 0.500
ponto neutro: 16 0.600
ponto neutro: 17 0.808
ponto neutro: 18 0.388
ponto neutro: 19 0.546
ponto neutro: 20 0.815
tracejado erro: 0 0.05 21 0.05
ponto erro: 12 0.021
seta erro: 12 0.3 12 0.071
```

## Um exemplo que não deu certo de propósito

**Balas causam espinhas?** Testa: $p = 0{,}4$. “E se for só uma cor?” Testam 20 cores. A verde dá $p = 0{,}03$. Manchete: “**Balas verdes** ligadas a espinhas, com 95% de confiança!”

Se nada causa nada, a chance de pelo menos uma cor “dar certo” é $1 - 0{,}95^{20} \approx 64\%$.

```conta
As vinte cores
0,95 | uma cor, sem efeito, não dar alarme falso
0,95^{20} \approx 0,36 | nenhuma das vinte dar
1 - 0,36 = 0,64 | pelo menos uma “ligada a espinhas”
20 \cdot 0,05 = 1 | e é isso que se espera: uma cor, por acaso
```

## Os jeitos de torturar

- parar de coletar quando $p$ passa do limite;
- tirar os [atípicos](/conceitos/valores-atipicos), ver, pôr de volta, ver;
- trocar a medida principal: dor não deu, então “qualidade do sono”;
- olhar só mulheres, só idosos, só idosas do Sul;
- com e sem logaritmo, com e sem ajuste;
- inventar a hipótese depois e contar como se fosse a original.

Ninguém precisa ter má-fé. Cada decisão, na hora, parece razoável.

## Passo a passo: quanto custa

**Um pesquisador honesto mede 2 resultados, com e sem ajuste por sexo, e pode parar em 20 ou em 30 pessoas.**

### 1. Conte os caminhos

$2 \cdot 2 \cdot 2 = 8$ análises possíveis

### 2. Se fossem independentes

$1 - 0{,}95^8 \approx 34\%$ de alarme falso

### 3. Na prática

são parecidas entre si, e dá uns 15% a 25%

### 4. Anunciado

$5\%$

## O estrago

Em 2015, um grupo refez 100 estudos de psicologia publicados em boas revistas. 97 tinham dado significativo. Na repetição, **36**. E os efeitos tinham, em média, metade do tamanho.

## Os remédios

**1. Pré-registro.** Escreva a pergunta, a medida, o tamanho da amostra e o teste **antes**, em um lugar público com data.

**2. Dois montes.** Explore à vontade na metade dos dados. Teste a ideia na outra metade, **uma vez só**.

**3. Conte tudo.** Mostre todas as análises, e não só a bonita. Corrija pelas [comparações](/conceitos/comparacoes-multiplas).

**4. Repita.** Um resultado que aparece de novo, com outras pessoas, vale mais do que qualquer $p$.

```conta
Quanto vale repetir
1 - 0,95^{20} \approx 0,64 | na primeira metade dos dados, algo aparece
0,05 | a chance de **esse** achado passar de novo, na outra metade, por acaso
0,64 \cdot 0,05 \approx 0,032 | o alarme falso do caminho inteiro: 3,2%
```

> [!atencao] Explorar não é pecado
>
> Quase toda boa ideia nasce de olhar os dados sem plano. O pecado é apresentar a exploração como **confirmação**. Diga: “vimos isto ao explorar, e falta confirmar”.

> [!sim] Como desconfiar
>
> O valor-p é $0{,}048$. A amostra tem tamanho esquisito (por que 37?). A conclusão vale só para um subgrupo. A medida não é a que se esperaria. Um sinal sozinho não prova nada. Três juntos, peça para ver outro estudo.

> [!nao] Fora da ciência
>
> O gestor que testa 30 cortes no relatório até achar um em que a campanha funcionou. O investidor que testa mil regras no passado e fica com a melhor. É a mesma parede, com o mesmo balde de tinta.

## Treine

**1.** 14 testes independentes sem efeito nenhum. Chance de algum $p < 0{,}05$?

> [!resposta] Ver a resposta
>
> $0{,}95^{14} \approx 0{,}488$ é a chance de nenhum.
>
> $$
> 1 - 0{,}488 = 0{,}512 \approx 51\%
> $$

**2.** Uma regra de investimento ganhou do mercado em 10 anos de dados passados, a melhor entre 500. Você investiria?

> [!resposta] Ver a resposta
>
> **Não**: a melhor de 500 regras ao acaso também ganharia.
>
> Se cada ano é cara ou coroa, ganhar 9 ou 10 anos de 10 tem chance $\frac{11}{1\,024} \approx 1{,}07\%$.
>
> $$
> 500 \cdot 0{,}0107 \approx 5
> $$
>
> Umas 5 regras inúteis teriam esse currículo.

**3.** Como testar honestamente uma ideia achada por acaso?

> [!resposta] Ver a resposta
>
> Com dados novos, uma única vez.
