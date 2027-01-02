> [!definicao]
>
> **Fórmula de Cayley (1889):** com $n$ vértices **nomeados**, existem exatamente $n^{n-2}$ árvores diferentes.

> [!analogia] O número de telefone da árvore
>
> Prüfer teve uma ideia: dar a cada árvore um **número de telefone**, com $n - 2$ algarismos, cada um de 1 a $n$. Duas árvores nunca têm o mesmo número, e todo número atende. Contar árvores virou contar telefones.

```figura
titulo: Tirando a menor folha
plano: -0.75 7.75 0.05 3.75
altura: igual
eixos: nenhum
passo: As folhas são 1, 4, 5 e 6.
segmento neutro: 0.42 3 1.98 3
segmento neutro: 2.4 2.58 2.4 1.22
segmento neutro: 2.82 3 4.38 3
segmento neutro: 4.8 2.58 4.8 1.22
segmento neutro: 5.22 3 6.58 3
disco verde: 0 3 0.42 | 1
disco neutro: 2.4 3 0.42 | 2
disco neutro: 4.8 3 0.42 | 3
disco verde: 2.4 0.8 0.42 | 4
disco verde: 4.8 0.8 0.42 | 5
disco verde: 7 3 0.42 | 6
passo: Sai a 1; anote a vizinha: 2.
segmento erro: 0.42 3 1.98 3
segmento neutro: 2.4 2.58 2.4 1.22
segmento neutro: 2.82 3 4.38 3
segmento neutro: 4.8 2.58 4.8 1.22
segmento neutro: 5.22 3 6.58 3
disco erro: 0 3 0.42 | 1
disco ambar: 2.4 3 0.42 | 2
disco neutro: 4.8 3 0.42 | 3
disco verde: 2.4 0.8 0.42 | 4
disco verde: 4.8 0.8 0.42 | 5
disco verde: 7 3 0.42 | 6
passo: Sai a 4; anote 2.
segmento erro: 2.4 2.58 2.4 1.22
segmento neutro: 2.82 3 4.38 3
segmento neutro: 4.8 2.58 4.8 1.22
segmento neutro: 5.22 3 6.58 3
disco ambar: 2.4 3 0.42 | 2
disco neutro: 4.8 3 0.42 | 3
disco erro: 2.4 0.8 0.42 | 4
disco verde: 4.8 0.8 0.42 | 5
disco verde: 7 3 0.42 | 6
passo: A 2 virou folha e é a menor. Sai; anote 3.
segmento erro: 2.82 3 4.38 3
segmento neutro: 4.8 2.58 4.8 1.22
segmento neutro: 5.22 3 6.58 3
disco erro: 2.4 3 0.42 | 2
disco ambar: 4.8 3 0.42 | 3
disco verde: 4.8 0.8 0.42 | 5
disco verde: 7 3 0.42 | 6
passo: Sai a 5; anote 3. Sobraram dois: pare.
segmento erro: 4.8 2.58 4.8 1.22
segmento neutro: 5.22 3 6.58 3
disco ambar: 4.8 3 0.42 | 3
disco erro: 4.8 0.8 0.42 | 5
disco verde: 7 3 0.42 | 6
```

```conta
A ida, passo a passo
\{1, 4, 5, 6\}: \; \text{sai } 1 | a menor folha; a vizinha é 2. Anote **2**
\{4, 5, 6\}: \; \text{sai } 4 | a vizinha é 2. Anote **2**
\{2, 5, 6\}: \; \text{sai } 2 | o 2 ficou só com o 3: virou folha. Anote **3**
\{5, 6\}: \; \text{sai } 5 | a vizinha é 3. Anote **3**
3 - 6 | sobraram dois: pare
```

O código é **2, 2, 3, 3**.

## O código de Prüfer

### 1. Ache a folha de menor nome

apague-a

### 2. Anote o vizinho dela

não o nome da folha: o do **vizinho**

### 3. Repita até sobrarem dois

a lista tem $n - 2$ números

## A volta

Do código 2, 2, 3, 3 com $n = 6$:

- Quem não aparece no código é folha: 1, 4, 5, 6. O menor é 1: ligue **1–2**. Risque o 1 e o primeiro 2.
- Restam 2, 3, 3. O menor livre que não aparece é 4: **4–2**.
- Restam 3, 3. Agora 2 não aparece mais: **2–3**.
- Resta 3. O menor é 5: **5–3**.
- Sobraram 3 e 6: **3–6**.

A mesma árvore. Ida e volta funcionam, então é uma [bijeção](/conceitos/contar-com-bijecoes). Cada uma das $n - 2$ posições tem $n$ opções:

$$
n \cdot n \cdots n = n^{n-2} \quad \blacksquare
$$

Confira no menor caso com escolha, $n = 3$: o código tem $3 - 2 = 1$ número.

```conta
As três árvores com 3 nomes
\text{código } 1: \; 2 - 1 - 3 | o 1 no meio
\text{código } 2: \; 1 - 2 - 3 | o 2 no meio
\text{código } 3: \; 1 - 3 - 2 | o 3 no meio
3^{3-2} = 3^1 = 3 | **três** códigos, três árvores
```

## Os números

| $n$ | 2 | 3 | 4 | 5 | 6 | 10 |
| --- | --- | --- | --- | --- | --- | --- |
| Árvores | 1 | 3 | 16 | 125 | 1.296 | $10^8$ |

```conta
As 16 com 4 nomes
\frac{4!}{2} = 12 | filas: 24 ordens, e cada fila lida dos dois lados é a mesma
4 | estrelas: uma para cada centro
12 + 4 = 16 = 4^{4-2} | as duas contagens **batem**
```

## O que o código revela

Cada vértice aparece no código **uma vez a menos que o seu grau**. O 2 tem grau 3 e aparece 2 vezes. As folhas não aparecem.

Então dá para contar árvores com graus escolhidos: é contar listas com repetições escolhidas.

> [!atencao] Nomeadas
>
> A fórmula conta árvores com os nomes. **Sem** nomes, com 4 vértices são só **2** formas (fila e estrela), e não há fórmula simples.

> [!sim] É contar árvores geradoras
>
> $n^{n-2}$ é também o número de [árvores geradoras](/conceitos/arvore-geradora) de $K_n$: escolher uma árvore com $n$ nomes é escolher arestas do grafo completo.

## Treine

**1.** Quantas árvores com 7 vértices nomeados?

> [!resposta] Ver a resposta
>
> $7^{7-2} = 7^5$
>
> $7^2 = 49$, $7^3 = 343$, $7^4 = 2.401$, $7^5 =$ **16.807**

**2.** Qual árvore tem código 5, 5, 5?

> [!resposta] Ver a resposta
>
> O código tem 3 números, então $n = 3 + 2 = 5$.
>
> O 5 aparece 3 vezes: grau $3 + 1 = 4$, ligado a todos. É a **estrela** com centro 5.

**3.** Em um caminho, o que se nota no código?

> [!resposta] Ver a resposta
>
> Cada um aparece grau menos 1 vezes: $2 - 1 = 1$ no meio, $1 - 1 = 0$ nas pontas.
>
> **Nenhum número se repete**.
