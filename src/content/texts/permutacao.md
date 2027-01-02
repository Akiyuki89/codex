> [!definicao]
>
> **Permutação** de $n$ objetos diferentes é uma ordem que usa **todos** eles. O número de permutações é

$$
P_n = n!
$$

> [!analogia] A playlist
>
> Você tem 4 músicas e aperta “aleatório”. A primeira pode ser qualquer das 4, a segunda, qualquer das 3 que faltam, e assim até a última. São $4! = 24$ ordens. As músicas são sempre as mesmas: só muda a **ordem**.

```figura
titulo: As seis ordens de três cores
plano: 0 9 0 6.4
altura: 270
eixos: nenhum
passo: Verde na frente: 2 ordens.
retangulo verde: 0.5 5 0.9 0.8
retangulo lilas: 1.5 5 0.9 0.8
retangulo ambar: 2.5 5 0.9 0.8
retangulo verde: 5.5 5 0.9 0.8
retangulo ambar: 6.5 5 0.9 0.8
retangulo lilas: 7.5 5 0.9 0.8
passo: Lilás na frente: mais 2.
retangulo verde: 0.5 5 0.9 0.8
retangulo lilas: 1.5 5 0.9 0.8
retangulo ambar: 2.5 5 0.9 0.8
retangulo verde: 5.5 5 0.9 0.8
retangulo ambar: 6.5 5 0.9 0.8
retangulo lilas: 7.5 5 0.9 0.8
retangulo lilas: 0.5 3 0.9 0.8
retangulo verde: 1.5 3 0.9 0.8
retangulo ambar: 2.5 3 0.9 0.8
retangulo lilas: 5.5 3 0.9 0.8
retangulo ambar: 6.5 3 0.9 0.8
retangulo verde: 7.5 3 0.9 0.8
passo: Âmbar na frente: mais 2. Total 3 × 2 × 1 = 6.
retangulo verde: 0.5 5 0.9 0.8
retangulo lilas: 1.5 5 0.9 0.8
retangulo ambar: 2.5 5 0.9 0.8
retangulo verde: 5.5 5 0.9 0.8
retangulo ambar: 6.5 5 0.9 0.8
retangulo lilas: 7.5 5 0.9 0.8
retangulo lilas: 0.5 3 0.9 0.8
retangulo verde: 1.5 3 0.9 0.8
retangulo ambar: 2.5 3 0.9 0.8
retangulo lilas: 5.5 3 0.9 0.8
retangulo ambar: 6.5 3 0.9 0.8
retangulo verde: 7.5 3 0.9 0.8
retangulo ambar: 0.5 1 0.9 0.8
retangulo verde: 1.5 1 0.9 0.8
retangulo lilas: 2.5 1 0.9 0.8
retangulo ambar: 5.5 1 0.9 0.8
retangulo lilas: 6.5 1 0.9 0.8
retangulo verde: 7.5 1 0.9 0.8
```

## De onde vem o fatorial

Encha os lugares da fila um por um. A cada lugar, uma pessoa a menos espera.

```conta
Os lugares da fila
\text{primeiro lugar: } n | qualquer um dos $n$ objetos
\text{segundo lugar: } n - 1 | um já foi usado
\text{terceiro lugar: } n - 2 | dois já foram usados
\text{último lugar: } 1 | sobrou um objeto, sem escolha
P_n = n(n-1)(n-2) \cdots 1 = n! | etapas em sequência se multiplicam
```

```conta
Com as 4 músicas da playlist
4 \cdot 3 = 12 | a primeira e a segunda música
12 \cdot 2 = 24 | para a terceira, sobraram 2
24 \cdot 1 = 24 | a última é a que faltou: $4! = 24$ ordens
```

## Anagramas

**Anagrama** é embaralhar as letras de uma palavra. Não precisa fazer sentido.

**Quantos anagramas tem LIVRO?** São 5 letras diferentes:

$$
P_5 = 5! = 120
$$

**Quantos começam com vogal?**

### 1. A primeira letra

I ou O: 2 opções

### 2. As outras quatro

$4! = 24$

### 3. Multiplique

$2 \cdot 24 = 48$

```conta
Conferir pelas consoantes
3 \cdot 4! = 3 \cdot 24 = 72 | começam com L, V ou R
48 + 72 = 120 | vogais mais consoantes: o total de $5!$ se fecha
```

**Quantos começam com L e terminam com O?** As pontas estão presas, e só o meio se mexe:

```conta
L _ _ _ O
1 \cdot 3 \cdot 2 \cdot 1 \cdot 1 | o L e o O têm 1 opção cada; I, V e R ocupam o meio
= 3! = 6 | LIVRO, LIRVO, LVIRO, LVRIO, LRIVO, LRVIO
```

## Permutação, arranjo ou combinação?

| | Usa todos? | Ordem importa? |
| --- | --- | --- |
| **Permutação** | sim | sim |
| [Arranjo](/conceitos/arranjo) | só alguns | sim |
| [Combinação](/conceitos/combinacao) | só alguns | não |

> [!atencao] Olhe se há repetidos
>
> A palavra OVO tem 3 letras, mas não tem $3! = 6$ anagramas. São só 3: OVO, OOV e VOO. Trocar um O pelo outro não muda nada. Nesse caso use [permutação com repetição](/conceitos/permutacao-com-repeticao).

> [!sim] Por que força bruta não funciona
>
> Visitar 20 cidades na melhor ordem parece simples: teste todas. São $20!$, mais de 2 quintilhões. Um computador que testa um bilhão por segundo levaria uns 77 anos.

```conta
De onde saem os 77 anos
20! \approx 2,43 \cdot 10^{18} | o número de ordens das 20 cidades
\frac{2,43 \cdot 10^{18}}{10^9} = 2,43 \cdot 10^9 | um bilhão por segundo: dividindo, temos os segundos
\frac{2,43 \cdot 10^9}{86\,400} \approx 28\,200 | segundos divididos por 86 400: dias
\frac{28\,200}{365} \approx 77 | dias divididos por 365: anos
```

## Treine

**1.** De quantos jeitos 6 livros diferentes ficam em uma prateleira?

> [!resposta] Ver a resposta
>
> Todos os 6 entram, e a ordem importa: é permutação.
>
> $$
> 6! = 6 \cdot 5! = 6 \cdot 120 = 720
> $$

**2.** Quantos anagramas de AMIGO terminam em A?

> [!resposta] Ver a resposta
>
> O A fica preso no fim: 1 opção. Sobram M, I, G e O para as 4 primeiras casas.
>
> $$
> 4! = 4 \cdot 3 \cdot 2 \cdot 1 = 24
> $$

**3.** Uma corrida de 5 pessoas, sem empate: quantas classificações?

> [!resposta] Ver a resposta
>
> O 1º lugar tem 5 candidatos, o 2º tem 4, e assim até o último.
>
> $$
> 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 120
> $$
