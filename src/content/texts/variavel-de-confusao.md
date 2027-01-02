> [!definicao]
>
> Uma **variável de confusão** $C$ influencia ao mesmo tempo a causa suspeita $X$ e o resultado $Y$. Ela cria entre os dois uma associação que **não é** efeito de $X$.

> [!analogia] O isqueiro no bolso
>
> Quem anda com isqueiro no bolso tem muito mais câncer de pulmão. Proibir isqueiros salvaria vidas? Não. O **cigarro** põe o isqueiro no bolso e o câncer no pulmão. O isqueiro só estava no lugar errado, na hora errada.

```figura
titulo: Separe por idade, e o efeito some
plano: 0 10 -0.6 8
altura: 280
eixos: nenhum
passo: Quem toma café tem mais pressão alta: 38% contra 22%.
segmento neutro: 0.3 0 9.7 0
retangulo ambar: 2 0 2 5.7 | 38% @ 3 6.3
retangulo neutro: 6 0 2 3.3 | 22% @ 7 3.9
texto ambar: 3 -0.4 | com café
texto neutro: 7 -0.4 | sem café
passo: Entre os jovens: 10% e 10%. Entre os velhos: 50% e 50%.
segmento neutro: 0.3 0 9.7 0
retangulo ambar: 0.8 0 1.4 1.5 | 10% @ 1.5 2.1
retangulo neutro: 2.5 0 1.4 1.5 | 10% @ 3.2 2.1
retangulo ambar: 6 0 1.4 7 | 50% @ 6.7 7.6
retangulo neutro: 7.7 0 1.4 7 | 50% @ 8.4 7.6
texto verde: 2.3 -0.4 | jovens
texto lilas: 7.5 -0.4 | velhos
```

## Passo a passo: o caso do café

| | Toma café | Não toma |
| --- | --- | --- |
| jovens | 30 | 70 |
| velhos | 70 | 30 |

Risco de pressão alta: jovens 10%, velhos 50%, **com ou sem café**.

### 1. Risco de quem toma

$\frac{30 \cdot 0{,}1 + 70 \cdot 0{,}5}{100} = 38\%$

### 2. Risco de quem não toma

$\frac{70 \cdot 0{,}1 + 30 \cdot 0{,}5}{100} = 22\%$

### 3. Risco relativo bruto

$1{,}73$: o café parece um vilão

### 4. Dentro de cada idade

$\frac{10}{10} = 1$ e $\frac{50}{50} = 1$: **nenhum** efeito

```conta
As contas do café
30 \cdot 0,1 = 3 \qquad 70 \cdot 0,5 = 35 | hipertensos entre quem toma: jovens e velhos
\frac{3 + 35}{100} = 38\% | o risco de quem toma
70 \cdot 0,1 = 7 \qquad 30 \cdot 0,5 = 15 | entre quem não toma
\frac{7 + 15}{100} = 22\% | o risco de quem não toma
\frac{38}{22} \approx 1,73 | o bruto: 73% a mais, sem o café fazer nada
```

Os velhos tomam mais café **e** têm mais pressão alta. A idade era a confusão.

## Como lidar

| Quando | Como |
| --- | --- |
| antes | **sortear** o tratamento |
| antes | só incluir gente parecida |
| depois | separar em faixas |
| depois | [regressão](/conceitos/regressao-com-varias-variaveis) com $C$ dentro |
| depois | formar pares iguais |

Só o [sorteio](/conceitos/experimento-controlado) resolve o que **não foi medido**. Os outros dependem de você ter pensado na variável e anotado.

## A conta do ajuste

Calcule o risco como se os dois grupos tivessem a **mesma** mistura de idades (metade e metade):

$$
\text{com café: } \frac{10\% + 50\%}{2} = 30\% \qquad \text{sem: } \frac{10\% + 50\%}{2} = 30\%
$$

É a [média ponderada](/conceitos/media-ponderada) com pesos iguais. Assim se comparam mortalidades de países com populações de idades diferentes.

> [!atencao] Nem tudo se ajusta
>
> **Consequência** do tratamento: a caminhada emagrece, e emagrecer baixa a pressão. Se você ajustar pelo peso, apaga parte do efeito da caminhada. **Efeito comum dos dois:** entre internados, duas doenças sem relação parecem ligadas, porque qualquer uma leva ao hospital. Ajustar por “estar internado” **cria** uma associação falsa.

```conta
Uma associação criada no hospital, com 1000 pessoas
1\,000 \cdot 0,1 \cdot 0,1 = 10 | com as doenças A e B, que são independentes
90 \qquad 90 \qquad 810 | só A, só B, nenhuma
\frac{10}{100} = 10\% \quad \text{e} \quad \frac{90}{900} = 10\% | B entre quem tem A, e entre quem não tem: igual
10 + 90 + 90 = 190 | internados: quem tem pelo menos uma
\frac{10}{100} = 10\% \quad \text{e} \quad \frac{90}{90} = 100\% | só nos internados: agora parecem ligadas
```

> [!sim] Desenhe setas
>
> Antes das contas, faça um desenho: quem causa quem? Causa comum: ajuste. No meio do caminho: não. Efeito dos dois: não. O desenho vem do que se **sabe** do assunto. Nenhum programa adivinha pelos números.

> [!nao] Quão forte teria de ser?
>
> Se o risco relativo é 9, como no cigarro com câncer de pulmão, só uma variável oculta gigantesca explicaria tudo. Se é 1,1, qualquer coisinha explica. Desconfie dos efeitos pequenos em estudos sem sorteio.

## Treine

Qual a provável confusão?

**1.** Cidades com mais igrejas têm mais crimes.

> [!resposta] Ver a resposta
>
> **O tamanho da cidade.** Com 10 vezes mais gente, há 10 vezes mais igrejas e 10 vezes mais crimes.
>
> Divida pelos habitantes: as duas taxas ficam iguais.

**2.** Quem usa protetor solar tem mais queimaduras.

> [!resposta] Ver a resposta
>
> O tempo ao sol.

**3.** Quem toma vitaminas vive mais.

> [!resposta] Ver a resposta
>
> Renda e cuidado geral com a saúde.
