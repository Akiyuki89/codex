> [!definicao]
>
> Para comparar duas **proporções** $\hat{p}_1$ e $\hat{p}_2$, junta-se tudo em uma só $\hat{p}$ (se $H_0$ vale, são iguais) e calcula-se

$$
z = \frac{\hat{p}_1 - \hat{p}_2}{\sqrt{\hat{p}(1 - \hat{p})\left(\frac{1}{n_1} + \frac{1}{n_2}\right)}}
$$

> [!analogia] Dois vendedores
>
> O Zé vendeu para 3 de 10 clientes, e a Bia, para 4 de 10. A Bia é melhor? Ninguém diria: foi **um** cliente. E se fossem 300 de 1000 contra 400 de 1000? Aí não há sorte que explique. As porcentagens são iguais nos dois casos. O que muda é o peso da prova.

```figura
titulo: 30% contra 40%: quantos clientes?
plano: -0.4 6.4 -0.06 0.62
altura: 260
eixos: nenhum
controle: n 10 500 50 10
leitura: {n} clientes cada: z = {0.1/raiz(0.35*0.65*2/n)}. O limite é 1,96
segmento neutro: 0 0 6.2 0
retangulo verde: 0.9 0 1.3 0.3 | 30% @ 1.55 0.05
retangulo lilas: 3.9 0 1.3 0.4 | 40% @ 4.55 0.05
segmento ambar: 1.55 0.3-1.96*raiz(0.21/n) 1.55 0.3+1.96*raiz(0.21/n)
segmento ambar: 4.55 0.4-1.96*raiz(0.24/n) 4.55 0.4+1.96*raiz(0.24/n)
```

## Uma proporção contra um valor

**Uma moeda deu 60 caras em 100. É honesta?**

$$
z = \frac{\hat{p} - p_0}{\sqrt{\frac{p_0(1-p_0)}{n}}} = \frac{0{,}6 - 0{,}5}{\sqrt{\frac{0{,}25}{100}}} = \frac{0{,}1}{0{,}05} = 2
$$

O valor-p é $4{,}6\%$: suspeita, mas sem alarde. (Contando pela [binomial](/conceitos/distribuicao-binomial) exata, dá 5,7%.)

## Passo a passo: duas proporções

**Página A: 120 compras em 1000 visitas. Página B: 150 em 1000.**

### 1. Proporções

12% e 15%

### 2. Juntas

$\hat{p} = \frac{270}{2000} = 0{,}135$

### 3. Erro padrão

$\sqrt{0{,}135 \cdot 0{,}865 \cdot \frac{2}{1000}} \approx 0{,}0153$

### 4. Calcule z

$\frac{0{,}03}{0{,}0153} \approx 1{,}96$

### 5. Conclua

no limite exato: $p \approx 5\%$. Colete mais

**Intervalo da diferença**, agora sem juntar: $3 \pm 3$ pontos. Vai de zero a 6.

## Condições

- Cada pessoa conta **uma** vez. Mil visitas da mesma pessoa são uma pessoa.
- Pelo menos uns **10 “sim” e 10 “não”** em cada grupo, para a [normal](/conceitos/aproximar-a-binomial-pela-normal) servir.
- Com menos que isso, use o teste exato de Fisher, que conta com [combinações](/conceitos/distribuicao-hipergeometrica).

> [!atencao] Pontos e porcentagens
>
> De 12% para 15% são **3 pontos** ou **25% a mais**. No relatório, diga os dois e as contagens.

> [!atencao] Não pare quando der certo
>
> Olhar o resultado todo dia e parar na primeira vez em que $z > 1{,}96$ faz o alarme falso saltar de 5% para mais de 20%. Fixe o $n$ antes. Veja [teste A/B](/conceitos/teste-a-b).

> [!sim] É o mesmo que o qui-quadrado
>
> Ponha os números em uma [tabela 2 × 2](/conceitos/tabela-de-contingencia) e faça o [teste qui-quadrado](/conceitos/teste-qui-quadrado): o resultado é exatamente $z^2$.

## Treine

**1.** 45 de 100 contra 30 de 100. Calcule $z$.

> [!resposta] Ver a resposta
>
> $\hat{p} = 0{,}375$, erro $0{,}0685$: $z \approx 2{,}19$.

**2.** É significativo a 5%?

> [!resposta] Ver a resposta
>
> Sim: passa de 1,96.

**3.** 2 de 15 contra 5 de 15. Pode usar esta fórmula?

> [!resposta] Ver a resposta
>
> Não: são poucos “sim”. Use o teste exato.
