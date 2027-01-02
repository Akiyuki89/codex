> [!definicao]
>
> **Matemática discreta** estuda o que se **conta** e se **liga**, e não o que se mede: proposições, conjuntos, passos, redes e códigos. É a matemática por baixo da computação.

> [!analogia] Escada e rampa
>
> O cálculo é a rampa: entre dois pontos há sempre outro. A discreta é a **escada**: do degrau 3 vai-se ao 4, e não existe o 3,5. Pessoas, bits, jogadas e amizades moram na escada.

```figura
titulo: Que tipo de pergunta é?
plano: 0 10 0 6.6
altura: 270
eixos: nenhum
retangulo verde: 0.3 5.3 4.4 1.05 | é verdade?
retangulo ambar: 0.3 4.05 4.4 1.05 | é sempre verdade?
retangulo lilas: 0.3 2.8 4.4 1.05 | vem do anterior?
retangulo erro: 0.3 1.55 4.4 1.05 | quem com quem?
retangulo neutro: 0.3 0.3 4.4 1.05 | chegou inteiro?
texto verde: 7.3 5.82 | lógica
texto ambar: 7.3 4.57 | demonstração
texto lilas: 7.3 3.32 | recorrência
texto erro: 7.3 2.07 | grafo
texto neutro: 7.3 0.82 | código
```

## Lógica

- $P \to Q$ só é falsa em **V → F**.
- $P \to Q \equiv \neg Q \to \neg P$
- $\neg(P \land Q) \equiv \neg P \lor \neg Q$
- $\neg \forall x\, P(x) \equiv \exists x\, \neg P(x)$

## Provar

| Frase | Tente |
| --- | --- |
| se P, então Q | direta ou contrapositiva |
| não existe, é infinito | absurdo |
| para todo natural | indução |
| é falso | **um** contraexemplo |

## Conjuntos e relações

- $|\mathcal{P}(A)| = 2^{|A|}$ e $|A \times B| = |A||B|$
- Equivalência: reflexiva, simétrica, transitiva.
- Ordem: reflexiva, **anti**ssimétrica, transitiva.
- $\mathbb{Q}$ cabe em uma lista; $\mathbb{R}$, não.

## Recorrências

- $a_n = 2a_{n-1} + 1$, $a_0 = 0$: $2^n - 1$
- $a_n = pa_{n-1} + qa_{n-2}$: resolva $r^2 = pr + q$
- $T(n) = aT(n/b) + n^d$: compare $d$ com $\log_b a$

## Grafos e árvores

- $\sum \deg = 2m$
- Euler: 0 ou 2 vértices ímpares.
- Planar conexo: $V - A + F = 2$
- Árvore: conexa com $n - 1$ arestas.
- Fluxo máximo $=$ corte mínimo.

## Códigos

- Distância mínima $d$: detecta $d - 1$, corrige $\left\lfloor \frac{d-1}{2} \right\rfloor$.

> [!sim] Os três hábitos
>
> Teste com $n = 1, 2, 3$ antes de generalizar. Desenhe. E pergunte sempre: “isso é **para todo** ou **existe**?”.

> [!atencao] Exemplo não é prova
>
> Mil casos certos não provam um “para todo”. Um caso errado derruba.

## Treine

**1.** Um problema fala de cidades, estradas e custo para ligar todas. Qual ferramenta?

> [!resposta] Ver a resposta
>
> Cidades são vértices, estradas são arestas com peso, e a ordem é ligar todas gastando o mínimo.
>
> **Árvore geradora mínima**.

**2.** “Em todo grupo de 13 pessoas, duas fazem aniversário no mesmo mês.” Qual ferramenta?

> [!resposta] Ver a resposta
>
> 13 pessoas, 12 meses: $13 > 12$, e algum mês recebe duas.
>
> **Casa dos pombos**.

**3.** $a_n = a_{n-1} + 6a_{n-2}$. Quais as raízes?

> [!resposta] Ver a resposta
>
> $r^2 = r + 6$, ou $r^2 - r - 6 = 0$.
>
> $\Delta = 1 + 24 = 25$, e $r = \frac{1 \pm 5}{2}$: **3 e −2**
