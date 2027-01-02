> [!definicao]
>
> Um **passeio aleatório** é a soma de passos ao acaso. No caso simples, cada passo $X_i$ vale $+1$ ou $-1$, com chance $\frac{1}{2}$:

$$
S_n = X_1 + X_2 + \cdots + X_n \qquad E(S_n) = 0 \qquad \text{desvio} = \sqrt{n}
$$

> [!analogia] O bêbado e o poste
>
> Um homem bêbado sai de um poste. Cada passo é para um lado qualquer. Depois de 100 passos, onde ele está? Na **média**, no poste. Mas quase nunca *exatamente* lá: uns 10 passos para um lado ou para o outro. Se andasse firme, estaria a 100. Desfazer passos custa caro.

```figura
titulo: Três passeios e o funil da raiz
plano: -3 103 -26 26
altura: 290
marcas: 20 10
passo: Um passeio de 100 passos. Sobe e desce sem rumo.
segmento verde: 0 0 1 -1
segmento verde: 1 -1 2 -2
segmento verde: 2 -2 3 -1
segmento verde: 3 -1 4 0
segmento verde: 4 0 5 -1
segmento verde: 5 -1 6 -2
segmento verde: 6 -2 7 -1
segmento verde: 7 -1 8 0
segmento verde: 8 0 9 -1
segmento verde: 9 -1 10 -2
segmento verde: 10 -2 11 -1
segmento verde: 11 -1 12 0
segmento verde: 12 0 13 1
segmento verde: 13 1 14 0
segmento verde: 14 0 15 -1
segmento verde: 15 -1 16 -2
segmento verde: 16 -2 17 -1
segmento verde: 17 -1 18 -2
segmento verde: 18 -2 19 -3
segmento verde: 19 -3 20 -4
segmento verde: 20 -4 21 -5
segmento verde: 21 -5 22 -4
segmento verde: 22 -4 23 -5
segmento verde: 23 -5 24 -4
segmento verde: 24 -4 25 -3
segmento verde: 25 -3 26 -2
segmento verde: 26 -2 27 -1
segmento verde: 27 -1 28 0
segmento verde: 28 0 29 1
segmento verde: 29 1 30 0
segmento verde: 30 0 31 1
segmento verde: 31 1 32 0
segmento verde: 32 0 33 -1
segmento verde: 33 -1 34 -2
segmento verde: 34 -2 35 -1
segmento verde: 35 -1 36 -2
segmento verde: 36 -2 37 -1
segmento verde: 37 -1 38 0
segmento verde: 38 0 39 1
segmento verde: 39 1 40 2
segmento verde: 40 2 41 3
segmento verde: 41 3 42 4
segmento verde: 42 4 43 5
segmento verde: 43 5 44 4
segmento verde: 44 4 45 5
segmento verde: 45 5 46 4
segmento verde: 46 4 47 5
segmento verde: 47 5 48 4
segmento verde: 48 4 49 5
segmento verde: 49 5 50 4
segmento verde: 50 4 51 3
segmento verde: 51 3 52 4
segmento verde: 52 4 53 5
segmento verde: 53 5 54 4
segmento verde: 54 4 55 3
segmento verde: 55 3 56 4
segmento verde: 56 4 57 5
segmento verde: 57 5 58 4
segmento verde: 58 4 59 5
segmento verde: 59 5 60 4
segmento verde: 60 4 61 5
segmento verde: 61 5 62 4
segmento verde: 62 4 63 3
segmento verde: 63 3 64 4
segmento verde: 64 4 65 5
segmento verde: 65 5 66 6
segmento verde: 66 6 67 5
segmento verde: 67 5 68 4
segmento verde: 68 4 69 3
segmento verde: 69 3 70 4
segmento verde: 70 4 71 5
segmento verde: 71 5 72 6
segmento verde: 72 6 73 5
segmento verde: 73 5 74 4
segmento verde: 74 4 75 5
segmento verde: 75 5 76 4
segmento verde: 76 4 77 3
segmento verde: 77 3 78 2
segmento verde: 78 2 79 1
segmento verde: 79 1 80 0
segmento verde: 80 0 81 1
segmento verde: 81 1 82 2
segmento verde: 82 2 83 3
segmento verde: 83 3 84 2
segmento verde: 84 2 85 1
segmento verde: 85 1 86 2
segmento verde: 86 2 87 3
segmento verde: 87 3 88 4
segmento verde: 88 4 89 3
segmento verde: 89 3 90 4
segmento verde: 90 4 91 5
segmento verde: 91 5 92 6
segmento verde: 92 6 93 7
segmento verde: 93 7 94 6
segmento verde: 94 6 95 7
segmento verde: 95 7 96 8
segmento verde: 96 8 97 7
segmento verde: 97 7 98 8
segmento verde: 98 8 99 9
segmento verde: 99 9 100 10
passo: Outros dois, com as mesmas regras.
segmento verde: 0 0 1 -1
segmento verde: 1 -1 2 -2
segmento verde: 2 -2 3 -1
segmento verde: 3 -1 4 0
segmento verde: 4 0 5 -1
segmento verde: 5 -1 6 -2
segmento verde: 6 -2 7 -1
segmento verde: 7 -1 8 0
segmento verde: 8 0 9 -1
segmento verde: 9 -1 10 -2
segmento verde: 10 -2 11 -1
segmento verde: 11 -1 12 0
segmento verde: 12 0 13 1
segmento verde: 13 1 14 0
segmento verde: 14 0 15 -1
segmento verde: 15 -1 16 -2
segmento verde: 16 -2 17 -1
segmento verde: 17 -1 18 -2
segmento verde: 18 -2 19 -3
segmento verde: 19 -3 20 -4
segmento verde: 20 -4 21 -5
segmento verde: 21 -5 22 -4
segmento verde: 22 -4 23 -5
segmento verde: 23 -5 24 -4
segmento verde: 24 -4 25 -3
segmento verde: 25 -3 26 -2
segmento verde: 26 -2 27 -1
segmento verde: 27 -1 28 0
segmento verde: 28 0 29 1
segmento verde: 29 1 30 0
segmento verde: 30 0 31 1
segmento verde: 31 1 32 0
segmento verde: 32 0 33 -1
segmento verde: 33 -1 34 -2
segmento verde: 34 -2 35 -1
segmento verde: 35 -1 36 -2
segmento verde: 36 -2 37 -1
segmento verde: 37 -1 38 0
segmento verde: 38 0 39 1
segmento verde: 39 1 40 2
segmento verde: 40 2 41 3
segmento verde: 41 3 42 4
segmento verde: 42 4 43 5
segmento verde: 43 5 44 4
segmento verde: 44 4 45 5
segmento verde: 45 5 46 4
segmento verde: 46 4 47 5
segmento verde: 47 5 48 4
segmento verde: 48 4 49 5
segmento verde: 49 5 50 4
segmento verde: 50 4 51 3
segmento verde: 51 3 52 4
segmento verde: 52 4 53 5
segmento verde: 53 5 54 4
segmento verde: 54 4 55 3
segmento verde: 55 3 56 4
segmento verde: 56 4 57 5
segmento verde: 57 5 58 4
segmento verde: 58 4 59 5
segmento verde: 59 5 60 4
segmento verde: 60 4 61 5
segmento verde: 61 5 62 4
segmento verde: 62 4 63 3
segmento verde: 63 3 64 4
segmento verde: 64 4 65 5
segmento verde: 65 5 66 6
segmento verde: 66 6 67 5
segmento verde: 67 5 68 4
segmento verde: 68 4 69 3
segmento verde: 69 3 70 4
segmento verde: 70 4 71 5
segmento verde: 71 5 72 6
segmento verde: 72 6 73 5
segmento verde: 73 5 74 4
segmento verde: 74 4 75 5
segmento verde: 75 5 76 4
segmento verde: 76 4 77 3
segmento verde: 77 3 78 2
segmento verde: 78 2 79 1
segmento verde: 79 1 80 0
segmento verde: 80 0 81 1
segmento verde: 81 1 82 2
segmento verde: 82 2 83 3
segmento verde: 83 3 84 2
segmento verde: 84 2 85 1
segmento verde: 85 1 86 2
segmento verde: 86 2 87 3
segmento verde: 87 3 88 4
segmento verde: 88 4 89 3
segmento verde: 89 3 90 4
segmento verde: 90 4 91 5
segmento verde: 91 5 92 6
segmento verde: 92 6 93 7
segmento verde: 93 7 94 6
segmento verde: 94 6 95 7
segmento verde: 95 7 96 8
segmento verde: 96 8 97 7
segmento verde: 97 7 98 8
segmento verde: 98 8 99 9
segmento verde: 99 9 100 10
segmento lilas: 0 0 1 -1
segmento lilas: 1 -1 2 0
segmento lilas: 2 0 3 1
segmento lilas: 3 1 4 2
segmento lilas: 4 2 5 1
segmento lilas: 5 1 6 2
segmento lilas: 6 2 7 1
segmento lilas: 7 1 8 0
segmento lilas: 8 0 9 -1
segmento lilas: 9 -1 10 -2
segmento lilas: 10 -2 11 -3
segmento lilas: 11 -3 12 -2
segmento lilas: 12 -2 13 -1
segmento lilas: 13 -1 14 -2
segmento lilas: 14 -2 15 -1
segmento lilas: 15 -1 16 -2
segmento lilas: 16 -2 17 -1
segmento lilas: 17 -1 18 0
segmento lilas: 18 0 19 -1
segmento lilas: 19 -1 20 -2
segmento lilas: 20 -2 21 -3
segmento lilas: 21 -3 22 -2
segmento lilas: 22 -2 23 -3
segmento lilas: 23 -3 24 -4
segmento lilas: 24 -4 25 -5
segmento lilas: 25 -5 26 -4
segmento lilas: 26 -4 27 -5
segmento lilas: 27 -5 28 -4
segmento lilas: 28 -4 29 -5
segmento lilas: 29 -5 30 -6
segmento lilas: 30 -6 31 -7
segmento lilas: 31 -7 32 -6
segmento lilas: 32 -6 33 -5
segmento lilas: 33 -5 34 -6
segmento lilas: 34 -6 35 -7
segmento lilas: 35 -7 36 -6
segmento lilas: 36 -6 37 -5
segmento lilas: 37 -5 38 -4
segmento lilas: 38 -4 39 -3
segmento lilas: 39 -3 40 -4
segmento lilas: 40 -4 41 -5
segmento lilas: 41 -5 42 -6
segmento lilas: 42 -6 43 -7
segmento lilas: 43 -7 44 -6
segmento lilas: 44 -6 45 -7
segmento lilas: 45 -7 46 -8
segmento lilas: 46 -8 47 -9
segmento lilas: 47 -9 48 -8
segmento lilas: 48 -8 49 -9
segmento lilas: 49 -9 50 -10
segmento lilas: 50 -10 51 -11
segmento lilas: 51 -11 52 -12
segmento lilas: 52 -12 53 -13
segmento lilas: 53 -13 54 -14
segmento lilas: 54 -14 55 -13
segmento lilas: 55 -13 56 -12
segmento lilas: 56 -12 57 -11
segmento lilas: 57 -11 58 -10
segmento lilas: 58 -10 59 -9
segmento lilas: 59 -9 60 -10
segmento lilas: 60 -10 61 -11
segmento lilas: 61 -11 62 -10
segmento lilas: 62 -10 63 -9
segmento lilas: 63 -9 64 -10
segmento lilas: 64 -10 65 -11
segmento lilas: 65 -11 66 -12
segmento lilas: 66 -12 67 -11
segmento lilas: 67 -11 68 -10
segmento lilas: 68 -10 69 -11
segmento lilas: 69 -11 70 -10
segmento lilas: 70 -10 71 -9
segmento lilas: 71 -9 72 -8
segmento lilas: 72 -8 73 -9
segmento lilas: 73 -9 74 -10
segmento lilas: 74 -10 75 -11
segmento lilas: 75 -11 76 -10
segmento lilas: 76 -10 77 -11
segmento lilas: 77 -11 78 -12
segmento lilas: 78 -12 79 -11
segmento lilas: 79 -11 80 -12
segmento lilas: 80 -12 81 -11
segmento lilas: 81 -11 82 -12
segmento lilas: 82 -12 83 -11
segmento lilas: 83 -11 84 -12
segmento lilas: 84 -12 85 -13
segmento lilas: 85 -13 86 -14
segmento lilas: 86 -14 87 -13
segmento lilas: 87 -13 88 -12
segmento lilas: 88 -12 89 -13
segmento lilas: 89 -13 90 -14
segmento lilas: 90 -14 91 -13
segmento lilas: 91 -13 92 -12
segmento lilas: 92 -12 93 -11
segmento lilas: 93 -11 94 -12
segmento lilas: 94 -12 95 -11
segmento lilas: 95 -11 96 -12
segmento lilas: 96 -12 97 -13
segmento lilas: 97 -13 98 -12
segmento lilas: 98 -12 99 -13
segmento lilas: 99 -13 100 -14
segmento ambar: 0 0 1 1
segmento ambar: 1 1 2 2
segmento ambar: 2 2 3 3
segmento ambar: 3 3 4 2
segmento ambar: 4 2 5 3
segmento ambar: 5 3 6 4
segmento ambar: 6 4 7 3
segmento ambar: 7 3 8 4
segmento ambar: 8 4 9 3
segmento ambar: 9 3 10 4
segmento ambar: 10 4 11 5
segmento ambar: 11 5 12 4
segmento ambar: 12 4 13 3
segmento ambar: 13 3 14 4
segmento ambar: 14 4 15 3
segmento ambar: 15 3 16 4
segmento ambar: 16 4 17 3
segmento ambar: 17 3 18 4
segmento ambar: 18 4 19 3
segmento ambar: 19 3 20 4
segmento ambar: 20 4 21 5
segmento ambar: 21 5 22 4
segmento ambar: 22 4 23 3
segmento ambar: 23 3 24 4
segmento ambar: 24 4 25 3
segmento ambar: 25 3 26 2
segmento ambar: 26 2 27 1
segmento ambar: 27 1 28 2
segmento ambar: 28 2 29 3
segmento ambar: 29 3 30 4
segmento ambar: 30 4 31 5
segmento ambar: 31 5 32 6
segmento ambar: 32 6 33 5
segmento ambar: 33 5 34 6
segmento ambar: 34 6 35 5
segmento ambar: 35 5 36 4
segmento ambar: 36 4 37 5
segmento ambar: 37 5 38 4
segmento ambar: 38 4 39 3
segmento ambar: 39 3 40 4
segmento ambar: 40 4 41 5
segmento ambar: 41 5 42 6
segmento ambar: 42 6 43 5
segmento ambar: 43 5 44 6
segmento ambar: 44 6 45 7
segmento ambar: 45 7 46 6
segmento ambar: 46 6 47 5
segmento ambar: 47 5 48 6
segmento ambar: 48 6 49 7
segmento ambar: 49 7 50 6
segmento ambar: 50 6 51 5
segmento ambar: 51 5 52 4
segmento ambar: 52 4 53 5
segmento ambar: 53 5 54 6
segmento ambar: 54 6 55 5
segmento ambar: 55 5 56 4
segmento ambar: 56 4 57 5
segmento ambar: 57 5 58 6
segmento ambar: 58 6 59 5
segmento ambar: 59 5 60 6
segmento ambar: 60 6 61 7
segmento ambar: 61 7 62 8
segmento ambar: 62 8 63 9
segmento ambar: 63 9 64 8
segmento ambar: 64 8 65 7
segmento ambar: 65 7 66 6
segmento ambar: 66 6 67 7
segmento ambar: 67 7 68 8
segmento ambar: 68 8 69 9
segmento ambar: 69 9 70 8
segmento ambar: 70 8 71 7
segmento ambar: 71 7 72 8
segmento ambar: 72 8 73 7
segmento ambar: 73 7 74 6
segmento ambar: 74 6 75 7
segmento ambar: 75 7 76 6
segmento ambar: 76 6 77 7
segmento ambar: 77 7 78 8
segmento ambar: 78 8 79 7
segmento ambar: 79 7 80 8
segmento ambar: 80 8 81 7
segmento ambar: 81 7 82 6
segmento ambar: 82 6 83 5
segmento ambar: 83 5 84 6
segmento ambar: 84 6 85 7
segmento ambar: 85 7 86 6
segmento ambar: 86 6 87 5
segmento ambar: 87 5 88 4
segmento ambar: 88 4 89 3
segmento ambar: 89 3 90 2
segmento ambar: 90 2 91 1
segmento ambar: 91 1 92 2
segmento ambar: 92 2 93 1
segmento ambar: 93 1 94 2
segmento ambar: 94 2 95 3
segmento ambar: 95 3 96 2
segmento ambar: 96 2 97 1
segmento ambar: 97 1 98 0
segmento ambar: 98 0 99 1
segmento ambar: 99 1 100 0
passo: O funil: em 95% das vezes, o passeio está entre −2√n e +2√n.
curva neutro: 2*raiz(x) 0 100
curva neutro: 0-2*raiz(x) 0 100
segmento verde: 0 0 1 -1
segmento verde: 1 -1 2 -2
segmento verde: 2 -2 3 -1
segmento verde: 3 -1 4 0
segmento verde: 4 0 5 -1
segmento verde: 5 -1 6 -2
segmento verde: 6 -2 7 -1
segmento verde: 7 -1 8 0
segmento verde: 8 0 9 -1
segmento verde: 9 -1 10 -2
segmento verde: 10 -2 11 -1
segmento verde: 11 -1 12 0
segmento verde: 12 0 13 1
segmento verde: 13 1 14 0
segmento verde: 14 0 15 -1
segmento verde: 15 -1 16 -2
segmento verde: 16 -2 17 -1
segmento verde: 17 -1 18 -2
segmento verde: 18 -2 19 -3
segmento verde: 19 -3 20 -4
segmento verde: 20 -4 21 -5
segmento verde: 21 -5 22 -4
segmento verde: 22 -4 23 -5
segmento verde: 23 -5 24 -4
segmento verde: 24 -4 25 -3
segmento verde: 25 -3 26 -2
segmento verde: 26 -2 27 -1
segmento verde: 27 -1 28 0
segmento verde: 28 0 29 1
segmento verde: 29 1 30 0
segmento verde: 30 0 31 1
segmento verde: 31 1 32 0
segmento verde: 32 0 33 -1
segmento verde: 33 -1 34 -2
segmento verde: 34 -2 35 -1
segmento verde: 35 -1 36 -2
segmento verde: 36 -2 37 -1
segmento verde: 37 -1 38 0
segmento verde: 38 0 39 1
segmento verde: 39 1 40 2
segmento verde: 40 2 41 3
segmento verde: 41 3 42 4
segmento verde: 42 4 43 5
segmento verde: 43 5 44 4
segmento verde: 44 4 45 5
segmento verde: 45 5 46 4
segmento verde: 46 4 47 5
segmento verde: 47 5 48 4
segmento verde: 48 4 49 5
segmento verde: 49 5 50 4
segmento verde: 50 4 51 3
segmento verde: 51 3 52 4
segmento verde: 52 4 53 5
segmento verde: 53 5 54 4
segmento verde: 54 4 55 3
segmento verde: 55 3 56 4
segmento verde: 56 4 57 5
segmento verde: 57 5 58 4
segmento verde: 58 4 59 5
segmento verde: 59 5 60 4
segmento verde: 60 4 61 5
segmento verde: 61 5 62 4
segmento verde: 62 4 63 3
segmento verde: 63 3 64 4
segmento verde: 64 4 65 5
segmento verde: 65 5 66 6
segmento verde: 66 6 67 5
segmento verde: 67 5 68 4
segmento verde: 68 4 69 3
segmento verde: 69 3 70 4
segmento verde: 70 4 71 5
segmento verde: 71 5 72 6
segmento verde: 72 6 73 5
segmento verde: 73 5 74 4
segmento verde: 74 4 75 5
segmento verde: 75 5 76 4
segmento verde: 76 4 77 3
segmento verde: 77 3 78 2
segmento verde: 78 2 79 1
segmento verde: 79 1 80 0
segmento verde: 80 0 81 1
segmento verde: 81 1 82 2
segmento verde: 82 2 83 3
segmento verde: 83 3 84 2
segmento verde: 84 2 85 1
segmento verde: 85 1 86 2
segmento verde: 86 2 87 3
segmento verde: 87 3 88 4
segmento verde: 88 4 89 3
segmento verde: 89 3 90 4
segmento verde: 90 4 91 5
segmento verde: 91 5 92 6
segmento verde: 92 6 93 7
segmento verde: 93 7 94 6
segmento verde: 94 6 95 7
segmento verde: 95 7 96 8
segmento verde: 96 8 97 7
segmento verde: 97 7 98 8
segmento verde: 98 8 99 9
segmento verde: 99 9 100 10
segmento lilas: 0 0 1 -1
segmento lilas: 1 -1 2 0
segmento lilas: 2 0 3 1
segmento lilas: 3 1 4 2
segmento lilas: 4 2 5 1
segmento lilas: 5 1 6 2
segmento lilas: 6 2 7 1
segmento lilas: 7 1 8 0
segmento lilas: 8 0 9 -1
segmento lilas: 9 -1 10 -2
segmento lilas: 10 -2 11 -3
segmento lilas: 11 -3 12 -2
segmento lilas: 12 -2 13 -1
segmento lilas: 13 -1 14 -2
segmento lilas: 14 -2 15 -1
segmento lilas: 15 -1 16 -2
segmento lilas: 16 -2 17 -1
segmento lilas: 17 -1 18 0
segmento lilas: 18 0 19 -1
segmento lilas: 19 -1 20 -2
segmento lilas: 20 -2 21 -3
segmento lilas: 21 -3 22 -2
segmento lilas: 22 -2 23 -3
segmento lilas: 23 -3 24 -4
segmento lilas: 24 -4 25 -5
segmento lilas: 25 -5 26 -4
segmento lilas: 26 -4 27 -5
segmento lilas: 27 -5 28 -4
segmento lilas: 28 -4 29 -5
segmento lilas: 29 -5 30 -6
segmento lilas: 30 -6 31 -7
segmento lilas: 31 -7 32 -6
segmento lilas: 32 -6 33 -5
segmento lilas: 33 -5 34 -6
segmento lilas: 34 -6 35 -7
segmento lilas: 35 -7 36 -6
segmento lilas: 36 -6 37 -5
segmento lilas: 37 -5 38 -4
segmento lilas: 38 -4 39 -3
segmento lilas: 39 -3 40 -4
segmento lilas: 40 -4 41 -5
segmento lilas: 41 -5 42 -6
segmento lilas: 42 -6 43 -7
segmento lilas: 43 -7 44 -6
segmento lilas: 44 -6 45 -7
segmento lilas: 45 -7 46 -8
segmento lilas: 46 -8 47 -9
segmento lilas: 47 -9 48 -8
segmento lilas: 48 -8 49 -9
segmento lilas: 49 -9 50 -10
segmento lilas: 50 -10 51 -11
segmento lilas: 51 -11 52 -12
segmento lilas: 52 -12 53 -13
segmento lilas: 53 -13 54 -14
segmento lilas: 54 -14 55 -13
segmento lilas: 55 -13 56 -12
segmento lilas: 56 -12 57 -11
segmento lilas: 57 -11 58 -10
segmento lilas: 58 -10 59 -9
segmento lilas: 59 -9 60 -10
segmento lilas: 60 -10 61 -11
segmento lilas: 61 -11 62 -10
segmento lilas: 62 -10 63 -9
segmento lilas: 63 -9 64 -10
segmento lilas: 64 -10 65 -11
segmento lilas: 65 -11 66 -12
segmento lilas: 66 -12 67 -11
segmento lilas: 67 -11 68 -10
segmento lilas: 68 -10 69 -11
segmento lilas: 69 -11 70 -10
segmento lilas: 70 -10 71 -9
segmento lilas: 71 -9 72 -8
segmento lilas: 72 -8 73 -9
segmento lilas: 73 -9 74 -10
segmento lilas: 74 -10 75 -11
segmento lilas: 75 -11 76 -10
segmento lilas: 76 -10 77 -11
segmento lilas: 77 -11 78 -12
segmento lilas: 78 -12 79 -11
segmento lilas: 79 -11 80 -12
segmento lilas: 80 -12 81 -11
segmento lilas: 81 -11 82 -12
segmento lilas: 82 -12 83 -11
segmento lilas: 83 -11 84 -12
segmento lilas: 84 -12 85 -13
segmento lilas: 85 -13 86 -14
segmento lilas: 86 -14 87 -13
segmento lilas: 87 -13 88 -12
segmento lilas: 88 -12 89 -13
segmento lilas: 89 -13 90 -14
segmento lilas: 90 -14 91 -13
segmento lilas: 91 -13 92 -12
segmento lilas: 92 -12 93 -11
segmento lilas: 93 -11 94 -12
segmento lilas: 94 -12 95 -11
segmento lilas: 95 -11 96 -12
segmento lilas: 96 -12 97 -13
segmento lilas: 97 -13 98 -12
segmento lilas: 98 -12 99 -13
segmento lilas: 99 -13 100 -14
segmento ambar: 0 0 1 1
segmento ambar: 1 1 2 2
segmento ambar: 2 2 3 3
segmento ambar: 3 3 4 2
segmento ambar: 4 2 5 3
segmento ambar: 5 3 6 4
segmento ambar: 6 4 7 3
segmento ambar: 7 3 8 4
segmento ambar: 8 4 9 3
segmento ambar: 9 3 10 4
segmento ambar: 10 4 11 5
segmento ambar: 11 5 12 4
segmento ambar: 12 4 13 3
segmento ambar: 13 3 14 4
segmento ambar: 14 4 15 3
segmento ambar: 15 3 16 4
segmento ambar: 16 4 17 3
segmento ambar: 17 3 18 4
segmento ambar: 18 4 19 3
segmento ambar: 19 3 20 4
segmento ambar: 20 4 21 5
segmento ambar: 21 5 22 4
segmento ambar: 22 4 23 3
segmento ambar: 23 3 24 4
segmento ambar: 24 4 25 3
segmento ambar: 25 3 26 2
segmento ambar: 26 2 27 1
segmento ambar: 27 1 28 2
segmento ambar: 28 2 29 3
segmento ambar: 29 3 30 4
segmento ambar: 30 4 31 5
segmento ambar: 31 5 32 6
segmento ambar: 32 6 33 5
segmento ambar: 33 5 34 6
segmento ambar: 34 6 35 5
segmento ambar: 35 5 36 4
segmento ambar: 36 4 37 5
segmento ambar: 37 5 38 4
segmento ambar: 38 4 39 3
segmento ambar: 39 3 40 4
segmento ambar: 40 4 41 5
segmento ambar: 41 5 42 6
segmento ambar: 42 6 43 5
segmento ambar: 43 5 44 6
segmento ambar: 44 6 45 7
segmento ambar: 45 7 46 6
segmento ambar: 46 6 47 5
segmento ambar: 47 5 48 6
segmento ambar: 48 6 49 7
segmento ambar: 49 7 50 6
segmento ambar: 50 6 51 5
segmento ambar: 51 5 52 4
segmento ambar: 52 4 53 5
segmento ambar: 53 5 54 6
segmento ambar: 54 6 55 5
segmento ambar: 55 5 56 4
segmento ambar: 56 4 57 5
segmento ambar: 57 5 58 6
segmento ambar: 58 6 59 5
segmento ambar: 59 5 60 6
segmento ambar: 60 6 61 7
segmento ambar: 61 7 62 8
segmento ambar: 62 8 63 9
segmento ambar: 63 9 64 8
segmento ambar: 64 8 65 7
segmento ambar: 65 7 66 6
segmento ambar: 66 6 67 7
segmento ambar: 67 7 68 8
segmento ambar: 68 8 69 9
segmento ambar: 69 9 70 8
segmento ambar: 70 8 71 7
segmento ambar: 71 7 72 8
segmento ambar: 72 8 73 7
segmento ambar: 73 7 74 6
segmento ambar: 74 6 75 7
segmento ambar: 75 7 76 6
segmento ambar: 76 6 77 7
segmento ambar: 77 7 78 8
segmento ambar: 78 8 79 7
segmento ambar: 79 7 80 8
segmento ambar: 80 8 81 7
segmento ambar: 81 7 82 6
segmento ambar: 82 6 83 5
segmento ambar: 83 5 84 6
segmento ambar: 84 6 85 7
segmento ambar: 85 7 86 6
segmento ambar: 86 6 87 5
segmento ambar: 87 5 88 4
segmento ambar: 88 4 89 3
segmento ambar: 89 3 90 2
segmento ambar: 90 2 91 1
segmento ambar: 91 1 92 2
segmento ambar: 92 2 93 1
segmento ambar: 93 1 94 2
segmento ambar: 94 2 95 3
segmento ambar: 95 3 96 2
segmento ambar: 96 2 97 1
segmento ambar: 97 1 98 0
segmento ambar: 98 0 99 1
segmento ambar: 99 1 100 0
```

## Por que raiz de n

São passos independentes, e então as [variâncias somam](/conceitos/propriedades-da-variancia).

```conta
De um passo a $n$ passos
E(X_i) = 1 \cdot \frac{1}{2} + (-1) \cdot \frac{1}{2} = 0 | um passo, em média, não sai do lugar
\text{Var}(X_i) = 1^2 \cdot \frac{1}{2} + (-1)^2 \cdot \frac{1}{2} - 0^2 = 1 | média dos quadrados menos quadrado da média
\text{Var}(S_n) = 1 + 1 + \cdots + 1 = n | independentes: some $n$ vezes
\sigma = \sqrt{n} | a distância típica
```

```conta
Conferir com 2 passos
+2, \quad 0, \quad 0, \quad -2 | os quatro caminhos: ++, +−, −+, −−
\frac{4 + 0 + 0 + 4}{4} = 2 | a média dos quadrados das posições: é a variância
\sqrt{2} \approx 1,41 | o desvio, com $n = 2$
```

| Passos | Distância típica |
| --- | --- |
| 100 | 10 |
| 10 000 | 100 |
| 1 000 000 | 1 000 |

Para ir 10 vezes mais longe, são precisos **100 vezes** mais passos.

## Onde ele está, exatamente

**Chance de estar no ponto de partida depois de 10 passos?** Precisa de 5 para cada lado:

```conta
Voltar ao zero em 10 passos
2^{10} = 1\,024 | caminhos possíveis, todos com a mesma chance
\binom{10}{5} = \frac{10 \cdot 9 \cdot 8 \cdot 7 \cdot 6}{120} = 252 | escolha quais 5 passos são para a direita
\frac{252}{1\,024} \approx 0,246 | 24,6%
```

É a [binomial](/conceitos/distribuicao-binomial). Depois de um número **ímpar** de passos, a chance é zero: a paridade não deixa.

## Ele volta para casa?

O matemático George Pólya provou em 1921:

- em **uma** dimensão (uma rua): volta, com certeza;
- em **duas** (uma cidade): volta, com certeza;
- em **três** (o espaço): só com **34%** de chance.

“Um homem bêbado acaba achando o caminho de casa, mas um pássaro bêbado pode se perder para sempre.” E mesmo quando a volta é certa, o tempo **médio** até ela é infinito.

> [!atencao] Padrões que não existem
>
> Olhe a figura: parecem tendências, picos, “suportes”. Tudo é moeda. Preços de curto prazo se parecem tanto com um passeio que muitos analistas enxergam desenhos onde só há acaso.

> [!nao] Com vento a favor
>
> Se a chance de $+1$ é $p \ne \frac{1}{2}$, a média anda: $E(S_n) = n(2p - 1)$.

```conta
A média com vento
E(X_i) = 1 \cdot p + (-1)(1 - p) | um passo: $+1$ com chance $p$, $-1$ com $1 - p$
= p - 1 + p = 2p - 1 | abra o parêntese
E(S_n) = n(2p - 1) | some $n$ passos
p = 0,55:\quad E(S_{10\,000}) = 10\,000 \cdot 0,1 = 1\,000 | o vento, contra um desvio de uns 100
```

Como $n$ cresce mais depressa que $\sqrt{n}$, no longo prazo o **vento vence o acaso**. É por isso que a pequena vantagem do [cassino](/conceitos/ruina-do-apostador) basta.

> [!sim] Onde ele aparece
>
> O perfume que se espalha na sala, a molécula na água, o animal procurando comida, o visitante clicando em links (a ideia do [PageRank](/conceitos/pagerank-como-autovetor)).

## Treine

**1.** Depois de 400 passos, qual a distância típica?

> [!resposta] Ver a resposta
>
> $$
> \sqrt{400} = 20
> $$

**2.** Chance de voltar à origem no 4º passo?

> [!resposta] Ver a resposta
>
> Precisa de 2 passos para cada lado: $\binom{4}{2} = 6$ caminhos, em $2^4 = 16$.
>
> $$
> \frac{6}{16} = 0{,}375 = 37{,}5\%
> $$

**3.** Com $p = 0{,}55$ e 10 000 passos, média e desvio?

> [!resposta] Ver a resposta
>
> Um passo tem média $2 \cdot 0{,}55 - 1 = 0{,}1$ e variância $1 - 0{,}1^2 = 0{,}99$.
>
> Média: $10\,000 \cdot 0{,}1 = 1\,000$.
>
> $$
> \sigma = \sqrt{10\,000 \cdot 0{,}99} = \sqrt{9\,900} \approx 99{,}5
> $$
