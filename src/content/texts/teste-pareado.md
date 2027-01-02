> [!definicao]
>
> No **teste pareado**, cada indivíduo dá duas medidas. Trabalha-se com as **diferenças** $d_i = x_i - y_i$:

$$
t = \frac{\bar{d}}{s_d/\sqrt{n}} \qquad \text{com } n - 1 \text{ graus, e } n \text{ é o número de pares}
$$

> [!analogia] O tênis de corrida
>
> Quer saber se o tênis novo faz correr mais rápido. Dar o novo a um grupo e o velho a outro? Uns são atletas, outros são avós: a diferença entre **pessoas** engole o efeito do tênis. Muito melhor: cada um corre **com os dois**. O avô é comparado com o avô.

```figura
titulo: Cada linha é uma pessoa
plano: -0.3 5.3 57 97
altura: 290
eixos: nenhum
passo: Dois montes: quase não se vê diferença.
ponto verde: 1 92
ponto verde: 1 78
ponto verde: 1 85
ponto verde: 1 70
ponto verde: 1 88
ponto verde: 1 75
ponto lilas: 4 87
ponto lilas: 4 76
ponto lilas: 4 81
ponto lilas: 4 71
ponto lilas: 4 82
ponto lilas: 4 73
texto verde: 1 59 | antes
texto lilas: 4 59 | depois
passo: Ligando os pares: quase todos descem.
segmento ambar: 1 92 4 87
segmento ambar: 1 78 4 76
segmento ambar: 1 85 4 81
segmento erro: 1 70 4 71
segmento ambar: 1 88 4 82
segmento ambar: 1 75 4 73
ponto verde: 1 92
ponto verde: 1 78
ponto verde: 1 85
ponto verde: 1 70
ponto verde: 1 88
ponto verde: 1 75
ponto lilas: 4 87
ponto lilas: 4 76
ponto lilas: 4 81
ponto lilas: 4 71
ponto lilas: 4 82
ponto lilas: 4 73
texto verde: 1 59 | antes
texto lilas: 4 59 | depois
```

## Passo a passo

**Pressão de 6 pessoas, antes e depois de um mês de caminhada:**

| Antes | Depois | $d$ |
| --- | --- | --- |
| 92 | 87 | $-5$ |
| 78 | 76 | $-2$ |
| 85 | 81 | $-4$ |
| 70 | 71 | $+1$ |
| 88 | 82 | $-6$ |
| 75 | 73 | $-2$ |

### 1. Média das diferenças

$\frac{-18}{6} = -3$

### 2. Desvio das diferenças

$s_d \approx 2{,}53$

### 3. Erro padrão

$\frac{2{,}53}{\sqrt{6}} \approx 1{,}03$

### 4. Calcule t

$\frac{-3}{1{,}03} \approx -2{,}90$

### 5. Limite com 5 graus

$2{,}57$: rejeita. A pressão caiu

```conta
O desvio das diferenças, aberto
-5 - 2 - 4 + 1 - 6 - 2 = -18 | a soma
-2, \ 1, \ -1, \ 4, \ -3, \ 1 | cada diferença menos a média, que é $-3$
4 + 1 + 1 + 16 + 9 + 1 = 32 | ao quadrado, e some
s_d = \sqrt{\frac{32}{5}} = \sqrt{6,4} \approx 2,53 | divida por $6 - 1$
-3 \pm 2,57 \cdot 1,03 \to -5,7 \text{ a } -0,3 | o intervalo da queda: não inclui o zero
```

## E se eu ignorasse os pares?

Pelo [teste de dois grupos](/conceitos/comparar-duas-medias): médias 81,3 e 78,3, desvios de 8,4 e 6,1. O erro padrão sobe para 4,2, e $t = 0{,}71$. **Nada** aparece.

```conta
Para onde foi a bagunça
s_1^2 \approx 70,3 \qquad s_2^2 \approx 36,7 | as variâncias de antes e de depois
\text{Cov} \approx 50,3 | quem tinha pressão alta antes continuou alto depois
\text{Var}(d) = 70,3 + 36,7 - 2 \cdot 50,3 = 6,4 | a parte comum a cada pessoa cancela na subtração
\sqrt{\frac{70,3 + 36,7}{6}} \approx 4,2 \quad \text{contra} \quad \sqrt{\frac{6,4}{6}} \approx 1,03 | os dois erros padrão
```

Os dados são os mesmos. Mudou só respeitar **quem é quem**.

## Quando os dados são pares

- antes e depois, na mesma pessoa;
- dois olhos, duas mãos, dois pneus do mesmo carro;
- gêmeos, ou pessoas combinadas por idade e peso;
- dois métodos medindo o **mesmo** objeto.

> [!atencao] Antes e depois ainda não prova causa
>
> A pressão pode ter caído porque era verão, ou por [regressão à média](/conceitos/regressao-a-media): quem foi escolhido por ter pressão alta tende a cair sozinho. O ideal é um **grupo de controle**, também medido duas vezes.

> [!nao] Sorteie a ordem
>
> Se todos correm primeiro com o tênis velho, correm com o novo já cansados. Metade deve começar por um, e metade pelo outro.

> [!sim] Quem precisa ser normal
>
> São as **diferenças**, e não as medidas. As pressões podem ter o formato que quiserem.

## Treine

**1.** Diferenças: 4, 0, 2, 6. Média e graus?

> [!resposta] Ver a resposta
>
> Média: $\frac{4 + 0 + 2 + 6}{4} = 3$. Graus: $4 - 1 = 3$.
>
> E o $t$: quadrados $1 + 9 + 1 + 9 = 20$, $s_d = \sqrt{\frac{20}{3}} \approx 2{,}58$, erro $\frac{2{,}58}{2} = 1{,}29$.
>
> $$
> t = \frac{3}{1{,}29} \approx 2{,}32
> $$

**2.** Vinte casais: altura dele e dela. Quantos dados tem o teste?

> [!resposta] Ver a resposta
>
> **20 diferenças**, uma por casal, com $20 - 1 = 19$ graus. São 40 alturas, mas só 20 informações independentes.

**3.** Dois fertilizantes, cada um em 10 vasos diferentes. Pareado?

> [!resposta] Ver a resposta
>
> Não: os vasos não formam pares.
