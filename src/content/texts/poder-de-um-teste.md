> [!definicao]
>
> O **poder** é a probabilidade de rejeitar $H_0$ quando o efeito existe: $1 - \beta$. Para comparar duas médias com efeito $d$ (em [desvios padrão](/conceitos/tamanho-do-efeito)) e $n$ em cada grupo:

$$
\text{poder} \approx P\left(Z > 1{,}96 - d\sqrt{\tfrac{n}{2}}\right)
$$

> [!analogia] Procurar a chave no escuro
>
> A chave **está** na sala. Com a lanterna fraca, você olha dois minutos e diz “não está aqui”. A conclusão fala mais da lanterna do que da chave. O poder é a força da lanterna: a chance de achar uma coisa que está lá.

```figura
titulo: Quantos por grupo?
plano: -10 210 -0.08 1.08
altura: 260
marcas: 50 0.2
controle: d 0.2 1.2 0.5 0.1
controle: n 5 200 30 5
leitura: efeito {d}, {n} por grupo: poder de {100*normal(d*raiz(n/2)-1.96)}%
curva verde: normal(d*raiz(x/2)-1.96) 0 210
tracejado neutro: 0 0.8 210 0.8
ponto ambar: n normal(d*raiz(n/2)-1.96)
```

## O que aumenta o poder

- **Mais dados.** O jeito óbvio e caro.
- **Efeito maior.** Um elefante é mais fácil de achar que uma chave.
- **Menos ruído.** Medir melhor, ou comparar cada um [consigo mesmo](/conceitos/teste-pareado).
- **Alfa maior.** Barato e perigoso.

## Passo a passo: quantos por grupo?

**Quero 80% de chance de perceber um efeito de meio desvio ($d = 0{,}5$), com $\alpha = 5\%$.**

### 1. Os dois z

$1{,}96$ (alfa) e $0{,}84$ (poder de 80%)

### 2. A fórmula

$n = 2\left(\frac{1{,}96 + 0{,}84}{d}\right)^2$

### 3. Calcule

$2 \cdot \left(\frac{2{,}8}{0{,}5}\right)^2 = 2 \cdot 31{,}36 \approx 63$

### 4. Total

126 pessoas

```conta
De onde vem a estatística
EP = \sqrt{\frac{\sigma^2}{n} + \frac{\sigma^2}{n}} = \sigma\sqrt{\frac{2}{n}} | a diferença de duas médias, com $n$ em cada grupo
\frac{\mu_1 - \mu_2}{EP} = \frac{d\,\sigma}{\sigma\sqrt{2/n}} | com efeito de $d$ desvios
= d\sqrt{\frac{n}{2}} | o $\sigma$ cancela: é o centro da curva com efeito
\text{poder} = P\left(Z > 1,96 - d\sqrt{\tfrac{n}{2}}\right) | a chance de passar do limite
```

```conta
Isolar o $n$
1,96 - d\sqrt{\frac{n}{2}} = -0,84 | 80% da normal fica acima de $-0,84$
d\sqrt{\frac{n}{2}} = 1,96 + 0,84 = 2,8 | passe os termos
\sqrt{\frac{n}{2}} = \frac{2,8}{d} | divida por $d$
n = 2\left(\frac{2,8}{d}\right)^2 | eleve ao quadrado e multiplique por 2
= \frac{15,68}{d^2} \approx \frac{16}{d^2} | $2 \cdot 2,8^2 = 15,68$: a regra de bolso
```

**Regra de bolso:** $n \approx \frac{16}{d^2}$ por grupo.

| Efeito $d$ | Por grupo |
| --- | --- |
| 0,2 (pequeno) | 392 |
| 0,5 (médio) | 63 |
| 0,8 (grande) | 25 |

> [!atencao] Estudo fraco mente de dois jeitos
>
> Com poder de 20%, quatro em cada cinco efeitos reais passam batidos. E o que é “descoberto” sai **exagerado**: para passar no teste com poucos dados, o acaso teve de ajudar bastante. Por isso tanta descoberta incrível encolhe quando alguém repete.

> [!atencao] Poder calculado depois não serve
>
> Calcular o poder com o efeito **que você observou** só repete o valor-p com outro nome. Use o menor efeito que **importa** para a decisão, escolhido antes.

> [!sim] Escolha pelo que importa
>
> Não pergunte “que efeito eu espero?”, e sim “a partir de que efeito eu mudaria de ideia?”. Se um remédio que baixa a pressão em 2 pontos não vale o preço, não gaste para detectar 2 pontos.

> [!nao] E proporções?
>
> Para passar de 10% para 12% de conversão, o ruído é grande e o efeito, minúsculo: são quase **4 mil por grupo**. É o susto de todo primeiro [teste A/B](/conceitos/teste-a-b).

```conta
A conta da conversão
0,10 \cdot 0,90 + 0,12 \cdot 0,88 = 0,09 + 0,1056 = 0,1956 | as duas variâncias somadas
n = \frac{2,8^2 \cdot 0,1956}{(0,12 - 0,10)^2} | a mesma fórmula, com a diferença em pontos
= \frac{1,5335}{0,0004} \approx 3\,834 | por grupo: o 0,02 ao quadrado é minúsculo
```

## Treine

**1.** $\beta = 0{,}3$. O poder?

> [!resposta] Ver a resposta
>
> $$
> 1 - \beta = 1 - 0{,}3 = 0{,}7 = 70\%
> $$

**2.** Efeito de $d = 0{,}4$. Quantos por grupo?

> [!resposta] Ver a resposta
>
> $$
> \frac{16}{0{,}4^2} = \frac{16}{0{,}16} = 100
> $$
>
> Com a fórmula inteira: $2 \cdot \left(\frac{2{,}8}{0{,}4}\right)^2 = 2 \cdot 49 = 98$.

**3.** Um estudo com poder de 15% não achou nada. O que se conclui?

> [!resposta] Ver a resposta
>
> Quase nada: ele falharia em 85% das vezes, mesmo havendo efeito.
