> [!definicao]
>
> Para marcar provas sem choque: cada **prova** é um vértice; duas provas com **aluno em comum** ganham uma aresta; cada **cor** é um horário. O menor número de horários é o [número cromático](/conceitos/numero-cromatico).

> [!analogia] A secretária e o quadro branco
>
> A secretária não quer saber quem é bom em Física. Ela só precisa de uma lista: “estas duas não podem ser juntas”. Depois, pega canetas coloridas. Quando nenhuma linha tem as pontas da mesma cor, a grade está pronta.

```figura
titulo: Seis provas, quantos horários?
plano: -0.75 6.75 -0.15 4.95
altura: igual
eixos: nenhum
passo: As linhas: há aluno nas duas.
segmento neutro: 0.45 3.69 2.55 4.11
segmento neutro: 0.39 3.36 2.61 2.04
segmento neutro: 3 3.74 3 2.26
segmento neutro: 0 3.14 0 1.06
segmento neutro: 3.45 4.11 5.55 3.69
segmento neutro: 3.39 2.04 5.61 3.36
segmento neutro: 3.43 1.63 5.57 0.77
segmento neutro: 6 3.14 6 1.06
segmento neutro: 0.43 0.77 2.57 1.63
disco neutro: 0 3.6 0.46 | M
disco neutro: 3 4.2 0.46 | F
disco neutro: 3 1.8 0.46 | Q
disco neutro: 6 3.6 0.46 | H
disco neutro: 6 0.6 0.46 | G
disco neutro: 0 0.6 0.46 | P
passo: Mat, Fís e Quím se chocam entre si: três horários, no mínimo.
segmento erro: 0.45 3.69 2.55 4.11
segmento erro: 0.39 3.36 2.61 2.04
segmento erro: 3 3.74 3 2.26
segmento neutro: 0 3.14 0 1.06
segmento neutro: 3.45 4.11 5.55 3.69
segmento neutro: 3.39 2.04 5.61 3.36
segmento neutro: 3.43 1.63 5.57 0.77
segmento neutro: 6 3.14 6 1.06
segmento neutro: 0.43 0.77 2.57 1.63
disco erro: 0 3.6 0.46 | M
disco erro: 3 4.2 0.46 | F
disco erro: 3 1.8 0.46 | Q
disco neutro: 6 3.6 0.46 | H
disco neutro: 6 0.6 0.46 | G
disco neutro: 0 0.6 0.46 | P
passo: E três bastam.
segmento neutro: 0.45 3.69 2.55 4.11
segmento neutro: 0.39 3.36 2.61 2.04
segmento neutro: 3 3.74 3 2.26
segmento neutro: 0 3.14 0 1.06
segmento neutro: 3.45 4.11 5.55 3.69
segmento neutro: 3.39 2.04 5.61 3.36
segmento neutro: 3.43 1.63 5.57 0.77
segmento neutro: 6 3.14 6 1.06
segmento neutro: 0.43 0.77 2.57 1.63
disco verde: 0 3.6 0.46 | M
disco lilas: 3 4.2 0.46 | F
disco ambar: 3 1.8 0.46 | Q
disco verde: 6 3.6 0.46 | H
disco lilas: 6 0.6 0.46 | G
disco lilas: 0 0.6 0.46 | P
```

| Horário | Provas |
| --- | --- |
| 1 (verde) | Matemática, História |
| 2 (lilás) | Física, Geografia, Português |
| 3 (âmbar) | Química |

## Passo a passo

### 1. Liste os conflitos

percorra os alunos: cada par de matérias de um mesmo aluno é uma aresta

### 2. Ache o grupo mais apertado

um [clique](/conceitos/numero-cromatico) de tamanho $k$ exige $k$ horários

### 3. Pinte

comece pelas matérias com mais conflitos, sempre com a menor cor livre

### 4. Compare

se usou $k$ cores, é o **mínimo**, e está provado

Na figura, do começo ao fim:

```conta
Conte os conflitos e pinte do maior ao menor
\text{Química}: 5 | choca com todas as outras: horário **1**
\text{Matemática}: 3 | choca com Química (1): horário **2**
\text{Física}: 3 | choca com Química (1) e Matemática (2): horário **3**
\text{História}: 3 | choca com Química (1) e Física (3): cabe no **2**
\text{Geografia}: 2 | choca com Química (1) e História (2): cabe no **3**
\text{Português}: 2 | choca com Química (1) e Matemática (2): cabe no **3**
5 + 3 + 3 + 3 + 2 + 2 = 18 = 2 \cdot 9 | confere: 9 conflitos, cada um visto dos dois lados
```

```conta
Por que não dá com menos
\chi \ge 3 | Matemática, Física e Química se chocam entre si
\chi \le 3 | a pintura acima usou três
\chi = 3 | **três horários**, com a mesma divisão da tabela
```

## Quando o conflito é de tempo

**Aulas com hora marcada, quantas salas?** Agora o vértice é uma aula com começo e fim, e a aresta é “se sobrepõem”. São os **grafos de intervalos**, e neles há um presente: o número de cores é **igual** ao maior número de aulas **ao mesmo tempo**. E o guloso, por ordem de começo, acerta sempre.

| Aula | Das | Às |
| --- | --- | --- |
| A | 8 | 10 |
| B | 9 | 11 |
| C | 10 | 12 |
| D | 9 | 12 |

```conta
O guloso, por ordem de começo
A \; (8): \; \text{sala } 1 | a primeira a chegar
B \; (9): \; \text{sala } 2 | a 1 está ocupada até as 10
D \; (9): \; \text{sala } 3 | a 1 e a 2 estão ocupadas
C \; (10): \; \text{sala } 1 | A acabou de sair
\text{às 9h30}: \; A, B, D | três aulas ao mesmo tempo: menos de **3** salas não dá
```

> [!atencao] O grafo não sabe de tudo
>
> Salas pequenas, professor que só pode à tarde, duas provas pesadas no mesmo dia: isso não é aresta. Na vida real, a coloração dá a base, e as outras regras entram por cima.

> [!sim] Uma cor pode ficar enorme
>
> Coloração mínima não equilibra: pode pôr 10 provas em um horário e 1 no outro. Se as salas são poucas, limite o tamanho de cada cor.

## Treine

**1.** Quatro matérias, todas com alunos em comum entre si. Quantos horários?

> [!resposta] Ver a resposta
>
> É um clique de 4: nenhuma pode dividir horário com outra. **4**

**2.** Nenhuma matéria com aluno em comum. Quantos?

> [!resposta] Ver a resposta
>
> Sem arestas, todas cabem juntas: **1**

**3.** Se Português e História ganham um aluno em comum, três horários ainda bastam?

> [!resposta] Ver a resposta
>
> A aresta nova liga Português (horário 2) a História (horário 1).
>
> Cores diferentes: a grade continua valendo. **Sim**.
