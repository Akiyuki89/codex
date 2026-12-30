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

**Quantos começam com L e terminam com O?** As pontas estão presas, e só o meio se mexe: $3! = 6$.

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

## Treine

**1.** De quantos jeitos 6 livros diferentes ficam em uma prateleira?

> [!resposta] Ver a resposta
>
> $6! = 720$.

**2.** Quantos anagramas de AMIGO terminam em A?

> [!resposta] Ver a resposta
>
> Sobram 4 letras: $4! = 24$.

**3.** Uma corrida de 5 pessoas, sem empate: quantas classificações?

> [!resposta] Ver a resposta
>
> $5! = 120$.
