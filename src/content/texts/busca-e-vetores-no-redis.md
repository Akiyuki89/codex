> [!definicao]
>
> **Vetor** é uma lista de números que funciona como **coordenadas**. Se cada pizza vira um ponto em um mapa de sabores, as parecidas ficam **perto**. Um **conjunto de vetores** (*vector set*) é o tipo do Redis que guarda esses pontos e responde: "**quem está perto deste?**".

> [!analogia] O mapa dos sabores
>
> O Beto desenha um mapa: para a direita, mais **salgado**; para cima, mais **picante**. A calabresa fica no alto à direita; a de banana com canela, lá embaixo à esquerda. O cliente pede "algo no estilo da calabresa". O Beto põe o dedo nela e vê **o que está em volta**: pepperoni. Ninguém comparou nomes: comparou **posição**.

```animacao
mapa-dos-sabores-redis
```

## Guardar pontos

Aqui inventamos três números por pizza: **salgado**, **picante** e **doce**, de 0 a 1. O `3` diz quantos números vêm:

```text conversa
> VADD sabores VALUES 3 0.9 0.8 0.1 "calabresa"
(integer) 1
> VADD sabores VALUES 3 0.9 0.9 0.1 "pepperoni"
(integer) 1
> VADD sabores VALUES 3 0.8 0.1 0.2 "mussarela"
(integer) 1
> VADD sabores VALUES 3 0.1 0.1 0.9 "banana"
(integer) 1
> VCARD sabores
(integer) 4
> VDIM sabores
(integer) 3
> VSIM sabores ELE "calabresa" WITHSCORES
1) "calabresa"
2) "1"
3) "pepperoni"
4) "0.999128133058548"
5) "mussarela"
6) "0.9086896777153015"
7) "banana"
8) "0.6171553730964661"
```

`ELE` quer dizer "a partir deste item". A nota vai de **0 a 1**: quanto mais perto de 1, mais parecido. A própria calabresa vem primeiro, com nota perto de 1.

## Procurar a partir de um pedido

O cliente quer "salgada e um pouco picante". Isso também vira três números:

```text conversa
> VSIM sabores VALUES 3 0.9 0.4 0.1 COUNT 2 WITHSCORES
1) "calabresa"
2) "0.9755364656448364"
3) "mussarela"
4) "0.9742692410945892"
```

## De onde vêm os números de verdade

Na vida real, ninguém inventa três números. Um **modelo de IA** lê o texto e devolve centenas deles, o *embedding*. Textos com **sentido** parecido recebem vetores próximos, mesmo com palavras diferentes: "quero algo ardido" cai perto de "pizza apimentada".

**Busca por sentido**

```fluxo
Texto | "quero algo ardido"
Modelo de IA | Vira 768 números, por exemplo
Redis | VSIM acha os mais próximos
Resposta | "calabresa picante", "pepperoni"
```

Regra de ouro: guarde e pergunte **com o mesmo modelo**. Vetores de modelos diferentes não se comparam.

## Filtrar junto

Cada item pode ter características em JSON, e o filtro entra na busca:

```text conversa
> VSIM sabores ELE "calabresa" FILTER ".preco < 45"
1) "calabresa"
2) "mussarela"
> VSIM sabores ELE "calabresa" FILTER "not .carne"
1) "mussarela"
> VGETATTR sabores "pepperoni"
"{\"preco\":55,\"carne\":true}"
```

## Dois caminhos no Redis

| | Conjunto de vetores | Índice da busca (`FT.`) |
| --- | --- | --- |
| Comandos | `VADD`, `VSIM` | `FT.CREATE`, `FT.SEARCH`, `FT.HYBRID` |
| Jeito de usar | Parece um sorted set | Parece um banco com índice |
| Busca por palavra junto | Não | Sim |
| Bom para | "Parecidos com este" | Buscar em hashes e JSON com vários filtros |

## Quanto ocupa

Um vetor de 768 números, com 4 bytes cada, passa de **3 KB**. Um milhão deles são 3 GB. De fábrica, o `VADD` guarda cada número em **1 byte** (`Q8`), quase quatro vezes menos, com perda pequena. `NOQUANT` guarda tudo; `BIN` usa 1 bit por número.

> [!nao] Aproximado de propósito
>
> O Redis não compara com todos os pontos: segue atalhos em uma estrutura chamada HNSW. É muito rápido e, de vez em quando, deixa passar um vizinho. `VSIM … TRUTH` compara com todos, para você medir a diferença.

> [!atencao] Parecido não é correto
>
> "Não quero cebola" e "quero cebola" podem ficar perto, porque falam do mesmo assunto. Use vetores para **sugerir**. Para regras, como alergia, filtre por um campo exato.
