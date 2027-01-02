> [!definicao]
>
> Um **teste A/B** é um [experimento sorteado](/conceitos/experimento-controlado) entre duas versões. Para perceber uma mudança de $\Delta$ pontos em uma taxa $p$, com $\alpha = 5\%$ e poder de 80%, são precisos, **por grupo**:

$$
n \approx \frac{16\,p(1 - p)}{\Delta^2}
$$

> [!analogia] Duas placas de sorvete
>
> Na segunda, a placa azul: 30 sorvetes. Na terça, a vermelha: 45. A vermelha é melhor? Terça fez mais calor. O jeito certo é ter as **duas ao mesmo tempo**, e cada freguês ver uma, por sorteio. Calor, feriado e chuva atingem as duas igual.

```figura
titulo: Quantas visitas por grupo?
plano: -0.15 3.15 -1500 32500
altura: 270
marcas: 1 10000
controle: d 0.3 3 1 0.1
controle: p 1 20 5 1
leitura: taxa de {p}%, para notar {d} ponto: {16*p*(100-p)/d^2} visitas por grupo
curva verde: 16*p*(100-p)/x^2 0.12 3.15
ponto ambar: d 16*p*(100-p)/d^2
```

## Passo a passo: antes

**A página converte 5%. Quero perceber se passar para 6%.**

### 1. Diferença

$\Delta = 0{,}01$

### 2. Aplique

$\frac{16 \cdot 0{,}05 \cdot 0{,}95}{0{,}0001} = 7600$ por grupo

### 3. Total

15 200 visitas

### 4. Quanto tempo?

com 1000 visitas por dia, 16 dias

### 5. Arredonde para semanas inteiras

3 semanas: cada dia da semana entra igual

```conta
De onde vem o 16
n = 2\left(\frac{1,96 + 0,84}{d}\right)^2 | a fórmula do poder, para dois grupos
d = \frac{\Delta}{\sigma} \qquad \sigma^2 = p(1 - p) | o efeito em desvios; a variância do “sim ou não”
n = \frac{2 \cdot 2,8^2 \cdot p(1-p)}{\Delta^2} | troque o $d$
2 \cdot 2,8^2 = 15,68 \approx 16 | o número da regra
\frac{16 \cdot 0,0475}{0,01^2} = \frac{0,76}{0,0001} = 7\,600 | com 5% e 1 ponto
\frac{0,76}{0,005^2} = \frac{0,76}{0,000025} = 30\,400 | meio ponto: 4 vezes mais
```

Para notar **metade** da diferença, são **4 vezes** mais visitas.

## Passo a passo: depois

**A: 380 em 7600 (5,0%). B: 456 em 7600 (6,0%).**

### 1. Diferença

$1$ ponto

### 2. Erro padrão

$\sqrt{\frac{0{,}05 \cdot 0{,}95 + 0{,}06 \cdot 0{,}94}{7600}} \approx 0{,}37$ ponto

### 3. z

$\frac{1}{0{,}37} \approx 2{,}70$, com $p \approx 0{,}7\%$

### 4. Intervalo

de 0,27 a 1,73 ponto

```conta
O erro padrão e o intervalo, abertos
0,05 \cdot 0,95 = 0,0475 \qquad 0,06 \cdot 0,94 = 0,0564 | a variância de uma visita em A e em B
\sqrt{\frac{0,0475 + 0,0564}{7\,600}} \approx \sqrt{0,00001367} \approx 0,0037 | some, divida, tire a raiz
\frac{0,01}{0,0037} \approx 2,70 | a diferença em erros padrão
1,96 \cdot 0,0037 \approx 0,0073 | a margem: 0,73 ponto
\frac{0,27}{5} \approx 5\% \qquad \frac{1,73}{5} \approx 35\% | as pontas, como fração da taxa antiga
```

B ganha, e o ganho pode ser de 5% a 35% sobre a taxa antiga. Prometa o do meio, com cautela.

## O erro de espiar

Olhar todo dia e parar quando $z > 1{,}96$ parece esperto. É como jogar dardos e desenhar o alvo quando um cai em um bom lugar. A chance de alarme falso:

| Espiadas | Alarme falso |
| --- | --- |
| 1 | 5% |
| 5 | 14% |
| 10 | 19% |
| 20 | 25% |

```conta
Por que espiar aumenta o alarme falso
1 - 0,95^5 \approx 23\% | cinco olhadas, se fossem independentes
14\% | o valor real: as olhadas usam quase os mesmos dados, e por isso é menos
\frac{14}{5} \approx 2,8 | mesmo assim, quase três vezes o risco combinado
```

Saídas: não olhar, usar um limite mais alto nas olhadas (métodos **sequenciais**) ou o jeito [bayesiano](/conceitos/atualizar-uma-taxa-com-a-beta), com regra de parada definida antes.

## Outras armadilhas

> [!atencao] Sorteie pessoas, e não cliques
>
> Se a mesma pessoa vê A de manhã e B à tarde, os grupos se misturam. E os cliques de uma pessoa não são [independentes](/conceitos/eventos-independentes).

> [!atencao] Confira a divisão
>
> Era para ser 50/50 e deu 7600 contra 7100? Não é acaso ($z \approx 4$): há um defeito no sorteio ou no registro. **Não analise** antes de consertar.

```conta
A conta da divisão
7\,600 + 7\,100 = 14\,700 | o total de visitas
\frac{14\,700}{2} = 7\,350 | o esperado em cada lado
\sqrt{14\,700 \cdot 0,5 \cdot 0,5} \approx 60,6 | o desvio da binomial
\frac{7\,600 - 7\,350}{60,6} \approx 4,1 | longe demais para ser sorte
```

> [!nao] O efeito novidade
>
> Usuários antigos clicam no botão novo por curiosidade. Em duas semanas, passa. Veja se o efeito cai com o tempo.

> [!sim] Medidas de proteção
>
> A conversão subiu, e as devoluções também. Antes de começar, liste o que **não pode** piorar: tempo de carregamento, cancelamentos, reclamações.

## E se não der significativo?

Você aprendeu que a diferença, se existe, é pequena: olhe o intervalo. De $-0{,}2$ a $+0{,}3$ ponto quer dizer “tanto faz”: fique com a mais simples. De $-2$ a $+3$ quer dizer “não sabemos”: faltaram dados. A maioria das ideias testadas não melhora nada, mesmo nas grandes empresas.

## Treine

**1.** Taxa de 20%, quero notar 2 pontos. Por grupo?

> [!resposta] Ver a resposta
>
> $p(1-p) = 0{,}2 \cdot 0{,}8 = 0{,}16$ e $\Delta = 0{,}02$.
>
> $$
> \frac{16 \cdot 0{,}16}{0{,}02^2} = \frac{2{,}56}{0{,}0004} = 6\,400
> $$

**2.** O site tem 200 visitas por dia. Dá para esse teste?

> [!resposta] Ver a resposta
>
> São dois grupos: $2 \cdot 6\,400 = 12\,800$ visitas.
>
> $$
> \frac{12\,800}{200} = 64 \text{ dias}
> $$
>
> Melhor testar mudanças maiores: com 4 pontos, $n$ cai 4 vezes, e são 16 dias.

**3.** Com 3 dias de um teste de 14, B está ganhando com $p = 0{,}03$. O que fazer?

> [!resposta] Ver a resposta
>
> Continuar até o fim combinado.
