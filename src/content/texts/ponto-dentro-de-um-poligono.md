> [!definicao]
>
> **Regra par-ímpar:** trace do ponto uma semirreta em qualquer direção e conte quantos lados ela corta. Número **ímpar**: dentro. **Par**: fora.

> [!analogia] O labirinto cercado
>
> Você acorda no meio de um terreno de cerca toda torta, sem saber se está dentro ou fora. Ande reto até o horizonte, pulando cercas e contando. Cada cerca troca dentro por fora. Se lá longe, onde com certeza é **fora**, você pulou 3, começou **dentro**.

```figura
titulo: Mova o ponto e conte
plano: -1 9.6 -0.8 6.6
altura: igual
eixos: nenhum
controle: x 0 8 2.6 0.2
controle: y 0.3 5.7 4.3 0.2
leitura: conte os cruzamentos do raio com a borda
poligono verde: 0.5 0.5 8 1 7.5 6 5 2.5 3.5 6 1.5 5
seta ambar: x y 9.5 y
ponto ambar: x y
```

## Passo a passo

**O ponto $(2, 2)$ e o polígono $(0, 0)$, $(6, 1)$, $(5, 5)$, $(3, 3)$, $(1, 5)$.** Raio para a **direita**.

### 1. Que lados atravessam a altura 2

os que têm uma ponta acima e outra abaixo: $(6,1)$-$(5,5)$ e $(1,5)$-$(0,0)$

### 2. Onde cortam

em $x = 5,75$ e em $x = 0,4$

### 3. Quais estão à direita de 2

só o primeiro

### 4. Um

ímpar: **dentro**

Só isso, para cada lado: **a ponta de cima está acima, a de baixo não**, e o corte está à direita. Um polígono de $n$ lados pede $n$ testes.

> [!nao] O raio que acerta um vértice
>
> Passa por **dois** lados de uma vez: conta 1 ou 2? A regra que resolve: um lado conta se uma ponta tem $y$ **maior** que o do ponto e a outra tem **menor ou igual**. Assim, cada vértice pertence a um só dos dois lados, e os lados horizontais nunca contam.

## Convexo é mais fácil

Sem reentrâncias, ande pela borda no sentido anti-horário: o ponto está dentro se está à **[esquerda](/conceitos/orientacao-de-tres-pontos)** de todos os lados. E dá para fazer busca binária: com mil lados, uns dez testes.

## Polígonos que se cruzam

Em uma estrela de cinco pontas desenhada sem tirar o lápis, o miolo é dentro ou fora? A regra par-ímpar diz **fora**. A outra regra, a do **número de voltas**, conta quantas vezes a borda dá a volta em torno do ponto: no miolo, 2. Diferente de zero, então **dentro**. Os programas de desenho deixam escolher.

## Com buracos

Um terreno com um lago: conte os cruzamentos com as **duas** bordas. A regra par-ímpar funciona sem mudar nada. Dentro do lago dá 2: fora ✓.

> [!sim] Onde você está?
>
> “Este endereço fica em que bairro?” “O cliente está na área de entrega?” “Em que estado clicaram?” Antes do teste caro, confira a **caixa** em volta: se o ponto está fora do retângulo que contém o polígono, acabou. Elimina quase todos.

> [!nao] Mapas grandes
>
> Em um polígono que cruza a linha onde a longitude pula de 180 para −180, no Pacífico, a conta falha. Fiji e a Sibéria sofrem com isso em muitos sites.

## Treine

**1.** O raio cruzou 4 lados. Dentro ou fora?

> [!resposta] Ver a resposta
>
> **Fora**.

**2.** $(3, 4)$ está no polígono do exemplo?

> [!resposta] Ver a resposta
>
> À direita, na altura 4: $x = 4$ e $5,25$. Dois: **fora**, na reentrância.

**3.** Muda a resposta se o raio for para cima?

> [!resposta] Ver a resposta
>
> **Não**.
