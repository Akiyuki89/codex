> [!definicao]
>
> Por trás de tarefas que parecem não ter nada em comum está **uma** operação: multiplicar uma **matriz** por um **vetor**. Este tópico mostra quatro exemplos, sem pedir que você já saiba fazer a conta.

> [!analogia] A mesma massa
>
> Pizza, pão e esfirra têm caras e gostos diferentes. Na cozinha, é a mesma farinha, água e fermento. Quem aprende a fazer a massa abre qualquer uma das três lojas. Matriz vezes vetor é a massa.

```figura
titulo: Um desenho vira outro com quatro números
plano: -5 5 -3.4 3.6
altura: igual
controle: g 0 360 30 5
controle: e 0.4 1.8 1.2 0.1
leitura: girar {g}°, tamanho {e}
poligono neutro: 0 0 1 0 1 1.6 0.5 2.4 0 1.6
poligono verde: 0 0 e*cos(g*pi/180) e*sen(g*pi/180) e*(cos(g*pi/180)-1.6*sen(g*pi/180)) e*(sen(g*pi/180)+1.6*cos(g*pi/180)) e*(0.5*cos(g*pi/180)-2.4*sen(g*pi/180)) e*(0.5*sen(g*pi/180)+2.4*cos(g*pi/180)) -1.6*e*sen(g*pi/180) 1.6*e*cos(g*pi/180)
```

## 1. Jogos e desenhos

Um personagem são milhares de pontos. Para ele virar a cabeça, **cada ponto** da cabeça é multiplicado pela mesma matriz de [rotação](/conceitos/rotacao-com-matrizes). Andar, crescer e aparecer em [perspectiva](/conceitos/projecao-em-perspectiva) são outras matrizes.

A placa de vídeo existe para isso: repetir essa conta bilhões de vezes por segundo.

## 2. Buscar o parecido

Cada texto vira uma lista de números que resume o **assunto**. “Como trocar pneu” e “furou a roda do carro” têm palavras diferentes e listas parecidas: as setas apontam quase para o **mesmo lado**. A busca calcula o [cosseno](/conceitos/similaridade-do-cosseno) entre a sua pergunta e cada texto, e mostra os maiores.

| Setas | Cosseno | Assuntos |
| --- | --- | --- |
| mesma direção | perto de 1 | parecidos |
| ângulo reto | 0 | nada a ver |

Veja a conta com três textos, cada um resumido em dois números: quanto fala de **carro** e quanto fala de **comida**.

```conta
Comparar a pergunta com dois textos
\vec{p} = (4, 3) \quad \vec{t} = (8, 6) \quad \vec{r} = (-3, 4) | a pergunta, um texto sobre pneu e um de receita
\cos = \frac{\vec{p} \cdot \vec{t}}{\lVert \vec{p} \rVert\,\lVert \vec{t} \rVert} | produto escalar dividido pelos tamanhos
\vec{p} \cdot \vec{t} = 4 \cdot 8 + 3 \cdot 6 = 50 | multiplique posição com posição e some
\lVert \vec{p} \rVert = \sqrt{16 + 9} = 5 | tamanho da pergunta
\lVert \vec{t} \rVert = \sqrt{64 + 36} = 10 | tamanho do texto
\cos = \frac{50}{5 \cdot 10} = 1 | o maior valor possível: mesmo assunto
\vec{p} \cdot \vec{r} = 4 \cdot (-3) + 3 \cdot 4 = 0 | com a receita dá zero: ângulo reto, nada a ver
```

Uma ideia mais antiga também é de álgebra linear: descobrir as páginas **mais importantes** pelos links, como um [autovetor](/conceitos/pagerank-como-autovetor).

## 3. Imagens

Uma foto em tons de cinza **já é** uma matriz: cada número é o brilho de um ponto. Clarear é multiplicar por um número. Borrar é trocar cada ponto pela média dos vizinhos. E dá para guardar a foto com muito menos números, jogando fora o que o olho não nota: é a [compressão com SVD](/conceitos/comprimir-imagem-com-svd).

## 4. Inteligência artificial

Uma camada de rede neural faz duas coisas:

1. multiplica a entrada por uma **matriz** e soma um vetor;
2. passa o resultado por uma **dobra**, como “se for negativo, vira zero”.

E repete. Os números das matrizes são o que ela **aprendeu**. Um modelo de linguagem tem bilhões deles.

> [!nao] Por que a dobra?
>
> Sem ela, cem camadas valeriam uma só: matriz vezes matriz é [outra matriz](/conceitos/compor-e-desfazer-transformacoes). É a dobra que deixa a rede aprender coisas que não são lineares.

Com uma entrada só, dá para ver isso em números. Cada camada multiplica por um peso:

```conta
Duas camadas sem dobra viram uma
2 \cdot (-3) = -6 | primeira camada, de peso 2, com entrada $-3$
5 \cdot (-6) = -30 | segunda camada, de peso 5
10 \cdot (-3) = -30 | uma camada só, de peso $5 \cdot 2 = 10$, dá o mesmo
```

```conta
Com a dobra no meio, não viram
2 \cdot (-3) = -6 | a mesma primeira camada
-6 \to 0 | a dobra: negativo vira zero
5 \cdot 0 = 0 | a segunda camada recebe zero, e não $-6$
5 \cdot (2 \cdot 3) = 30 | com entrada 3 nada é dobrado, e sai 30
0 \neq -30 | se fosse linear, a entrada $-3$ daria o oposto de 30; deu zero
```

## Uma conta de verdade, bem pequena

**Uma lanchonete vende dois combos.** O combo A leva 1 lanche e 2 sucos; o B, 2 lanches e 1 suco. Vendeu 30 do A e 20 do B. Quanto saiu da cozinha?

- lanches: $1 \cdot 30 + 2 \cdot 20 = 70$;
- sucos: $2 \cdot 30 + 1 \cdot 20 = 80$.

Isso **foi** uma matriz vezes um vetor:

$$
\begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix} \begin{pmatrix} 30 \\ 20 \end{pmatrix} = \begin{pmatrix} 70 \\ 80 \end{pmatrix}
$$

E a pergunta ao contrário, “saíram 70 lanches e 80 sucos, quantos combos de cada?”, é um [sistema linear](/conceitos/o-que-e-um-sistema-linear):

```conta
Voltar dos lanches para os combos
a + 2b = 70 | lanches: 1 em cada combo A, 2 em cada B
2a + b = 80 | sucos: 2 em cada A, 1 em cada B
b = 80 - 2a | isole $b$ na segunda
a + 2(80 - 2a) = 70 | troque $b$ na primeira
a + 160 - 4a = 70 | o 2 multiplica os dois de dentro
-3a = -90 | passe o 160 para a direita: $70 - 160 = -90$
a = 30 | divida por $-3$: menos com menos dá mais
b = 80 - 60 = 20 | volte à terceira linha: 30 combos A e 20 B
```

> [!sim] Procure a tabela
>
> Diante de um problema novo, pergunte: há **entradas** em uma lista, **saídas** em outra, e uma tabela que diz quanto cada entrada contribui para cada saída? Se sim, é álgebra linear.

## Mais lugares

- **Engenharia:** as forças em cada barra de uma ponte.
- **Economia:** quanto aço uma fábrica de carros pede, e quanto carvão o aço pede.
- **GPS:** achar você a partir de quatro satélites.
- **Estatística:** a [reta que melhor passa](/conceitos/ajustar-uma-reta-aos-dados) por mil pontos tortos.

## Treine

**1.** Na lanchonete, vendendo 10 de cada combo, quanto sai?

> [!resposta] Ver a resposta
>
> Lanches: $1 \cdot 10 + 2 \cdot 10 = 30$.
>
> Sucos: $2 \cdot 10 + 1 \cdot 10 = 30$.
>
> Saem **30 lanches e 30 sucos**.

**2.** Uma foto cinza de $200 \times 300$ é uma matriz com quantos números?

> [!resposta] Ver a resposta
>
> Um número para cada ponto: $200 \cdot 300 = 60.000$.

**3.** Duas setas de textos fazem 90°. O que isso sugere?

> [!resposta] Ver a resposta
>
> O cosseno de 90° é zero, porque o produto escalar das setas dá zero.
>
> Cosseno zero sugere que os assuntos **não têm relação**.
