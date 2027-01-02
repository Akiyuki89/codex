> [!definicao]
>
> Ao fazer $m$ testes independentes no nível $\alpha$, a chance de **pelo menos um** alarme falso é

$$
1 - (1 - \alpha)^m
$$

> [!analogia] O bolão da empresa
>
> Se **você** acerta os 13 pontos, ficam todos de boca aberta. Se **alguém** entre 10 mil funcionários acerta, é o esperado. Um $p = 0{,}04$ sozinho é interessante. O **melhor** de 50 testes ter $p = 0{,}04$ é banal: alguém tinha de ganhar.

```figura
titulo: Muitas tentativas, alarme quase certo
plano: -2.5 62.5 -0.08 1.08
altura: 260
marcas: 10 0.25
controle: m 1 60 20 1
leitura: {m} testes: {100*(1-0.95^m)}% de chance de algum alarme falso. Com Bonferroni: {100*(1-(1-0.05/m)^m)}%
curva erro: 1-0.95^x 0 62.5
curva verde: 1-(1-0.05/x)^x 1 62.5
ponto ambar: m 1-0.95^m
ponto verde: m 1-(1-0.05/m)^m
```

## O tamanho do problema

| Testes | Algum alarme falso |
| --- | --- |
| 1 | 5% |
| 5 | 23% |
| 10 | 40% |
| 20 | 64% |
| 100 | 99,4% |

```conta
De onde vem a fórmula
1 - \alpha = 0,95 | a chance de **um** teste não dar alarme falso
0,95^{20} \approx 0,358 | nenhum alarme em 20 testes independentes: multiplique
1 - 0,358 = 0,642 | pelo menos um: 64%
20 \cdot 0,05 = 1 | e, em média, um alarme falso a cada 20 testes
```

## Bonferroni: simples e severo

Divida o nível: use $\frac{\alpha}{m}$ em cada teste.

**Valores-p de 5 testes: 0,004; 0,011; 0,03; 0,20; 0,60.** O limite vira $\frac{0{,}05}{5} = 0{,}01$. Só o primeiro passa.

**Por que funciona:** a chance de uma [união](/conceitos/probabilidade-da-uniao) é no máximo a soma das chances: $5 \cdot 0{,}01 = 0{,}05$. Vale até com testes dependentes.

```conta
A garantia de Bonferroni
P(A_1 \text{ ou } \cdots \text{ ou } A_m) \le P(A_1) + \cdots + P(A_m) | $A_i$ é o alarme falso do teste $i$
= m \cdot \frac{\alpha}{m} | cada um foi feito no nível $\frac{\alpha}{m}$
= \alpha | o risco total continua em 5%
1 - 0,99^5 \approx 0,049 | com 5 testes independentes a 1%: confere
```

**O defeito:** com 10 mil testes, exige $p < 0{,}000005$, e quase tudo o que é real se perde.

**Holm** é igual de seguro e nunca pior: ordene os p, compare o menor com $\frac{\alpha}{m}$, o segundo com $\frac{\alpha}{m-1}$, e pare no primeiro que falhar. Aqui: $0{,}004 < 0{,}01$ ✓ e $0{,}011 < 0{,}0125$ ✓ e $0{,}03 > 0{,}0167$, para. **Dois** passam.

## Falsas descobertas: para muitos testes

Em vez de proibir **qualquer** erro, aceite que até 5% das suas **descobertas** sejam falsas. É o método de Benjamini-Hochberg:

### 1. Ordene os valores-p

$0{,}004;\; 0{,}011;\; 0{,}03;\; 0{,}20;\; 0{,}60$

### 2. O limite do k-ésimo é $\frac{k}{m}\alpha$

$0{,}01;\; 0{,}02;\; 0{,}03;\; 0{,}04;\; 0{,}05$

### 3. Ache o maior k que passa

$0{,}03 \le 0{,}03$: $k = 3$

### 4. Aceite todos até ele

**três** descobertas

```conta
Os três métodos nos mesmos cinco valores
\text{Bonferroni: } \ 0,004 \le 0,01; \quad 0,011 > 0,01 | limite fixo: 1 passa
\text{Holm: } \ 0,011 \le 0,0125; \quad 0,03 > 0,0167 | limites $\frac{0,05}{5}, \frac{0,05}{4}, \frac{0,05}{3}$: 2 passam
\text{BH: } \ 0,03 \le \frac{3}{5} \cdot 0,05 = 0,03 | limites que sobem com a posição: 3 passam
3 \cdot 0,05 = 0,15 | alarmes falsos esperados, no máximo, entre as 3 descobertas
```

## Qual escolher

| Situação | Método |
| --- | --- |
| poucos testes, erro caro | Holm |
| milhares, para explorar | Benjamini-Hochberg |
| todos os pares após [ANOVA](/conceitos/anova) | Tukey |

> [!atencao] Os testes escondidos
>
> Olhou por idade, por sexo, por região, com e sem os atípicos, e contou só o que deu certo? Você fez **20** testes. É o [p-hacking](/conceitos/p-hacking), muitas vezes sem má intenção.

> [!sim] O salmão morto
>
> Em 2009, pesquisadores puseram um salmão **morto** em um aparelho de ressonância e mostraram fotos a ele. Sem correção, apareceu “atividade cerebral” em alguns dos milhares de pontinhos testados. Com correção, nada.

> [!nao] Preciso corrigir sempre?
>
> Se a pergunta principal foi decidida **antes**, ela fica com os 5% inteiros. As outras são exploração: mostre como tal, e confirme com dados novos.

## Treine

**1.** 12 testes a 5%. Limite de Bonferroni?

> [!resposta] Ver a resposta
>
> $$
> \frac{0{,}05}{12} \approx 0{,}0042
> $$

**2.** Todos os pares entre 6 grupos: quantos testes?

> [!resposta] Ver a resposta
>
> $$
> \binom{6}{2} = \frac{6 \cdot 5}{2} = 15
> $$

**3.** Com $m = 15$, chance de algum alarme falso sem correção?

> [!resposta] Ver a resposta
>
> $0{,}95^{15} \approx 0{,}463$ é a chance de nenhum.
>
> $$
> 1 - 0{,}463 = 0{,}537 \approx 54\%
> $$
