> [!definicao]
>
> Vamos montar um **jogo da velha** para duas pessoas, no terminal. Ele junta matriz, `for`, `while`, `if` e leitura do teclado em um programa de verdade.

> [!analogia] Desenhar na areia
>
> Dois amigos na praia riscam um `#` na areia. Um faz X, o outro faz O. Ninguém precisa de manual, mas repare quanta **regra** existe: não pode riscar em cima do outro, cada um na sua vez, acaba quando alguém fecha três ou quando não há mais lugar. O computador não sabe **nenhuma** delas. Vamos contar uma por uma.

```animacao
desenhar-na-areia-java
```

## O plano

**Uma rodada**

```fluxo
Desenhar o tabuleiro
Perguntar a linha e a coluna
A casa existe e está vazia?
Marcar
Alguém venceu? Empatou?
Trocar de jogador
```

## Passo 1: o tabuleiro

```java Passo1.java
void main() {
    char[][] casa = new char[3][3];
    for (char[] linha : casa) Arrays.fill(linha, '.');
    casa[1][1] = 'X';
    desenhar(casa);
}

void desenhar(char[][] casa) {
    IO.println("  1 2 3");
    for (int l = 0; l < 3; l++) {
        IO.print((l + 1) + " ");
        for (int c = 0; c < 3; c++) IO.print(casa[l][c] + " ");
        IO.println();
    }
}
```

Rodando com `java Passo1.java`:

```text saída
  1 2 3
1 . . . 
2 . X . 
3 . . . 
```

`desenhar` é um **método**: um pedaço de código com nome, que chamamos quando precisamos. O próximo módulo é só sobre eles.

Para as pessoas, linhas e colunas vão de 1 a 3. Dentro do programa, de 0 a 2. Por isso o `l + 1` ao mostrar.

## Passo 2: quem venceu?

```java
boolean venceu(char[][] casa, char j) {
    for (int i = 0; i < 3; i++) {
        if (casa[i][0] == j && casa[i][1] == j && casa[i][2] == j) return true;
        if (casa[0][i] == j && casa[1][i] == j && casa[2][i] == j) return true;
    }
    return casa[0][0] == j && casa[1][1] == j && casa[2][2] == j
        || casa[0][2] == j && casa[1][1] == j && casa[2][0] == j;
}
```

O laço confere, a cada volta, uma **linha** e uma **coluna**. Depois vêm as duas **diagonais**. Total: oito jeitos.

## O jogo completo

```java Velha.java
void main() {
    char[][] casa = new char[3][3];
    for (char[] linha : casa) Arrays.fill(linha, '.');
    char jogador = 'X';
    int jogadas = 0;

    while (true) {
        desenhar(casa);
        String digitado = IO.readln("Vez do " + jogador + ", linha e coluna: ");

        if (!digitado.matches("[1-3] [1-3]")) {
            IO.println("Digite assim: 2 3");
            continue;
        }
        int l = digitado.charAt(0) - '1';
        int c = digitado.charAt(2) - '1';
        if (casa[l][c] != '.') {
            IO.println("Já tem gente aí!");
            continue;
        }

        casa[l][c] = jogador;
        jogadas++;

        if (venceu(casa, jogador)) {
            desenhar(casa);
            IO.println("O " + jogador + " venceu!");
            break;
        }
        if (jogadas == 9) {
            desenhar(casa);
            IO.println("Deu velha!");
            break;
        }
        jogador = jogador == 'X' ? 'O' : 'X';
    }
}

void desenhar(char[][] casa) {
    IO.println("  1 2 3");
    for (int l = 0; l < 3; l++) {
        IO.print((l + 1) + " ");
        for (int c = 0; c < 3; c++) IO.print(casa[l][c] + " ");
        IO.println();
    }
}

boolean venceu(char[][] casa, char j) {
    for (int i = 0; i < 3; i++) {
        if (casa[i][0] == j && casa[i][1] == j && casa[i][2] == j) return true;
        if (casa[0][i] == j && casa[1][i] == j && casa[2][i] == j) return true;
    }
    return casa[0][0] == j && casa[1][1] == j && casa[2][2] == j
        || casa[0][2] == j && casa[1][1] == j && casa[2][0] == j;
}
```

O final de uma partida que joguei:

```text conversa
Vez do X, linha e coluna: 3 1
  1 2 3
1 O O X 
2 . X . 
3 X . . 
O X venceu!
```

## As partes espertas

| Trecho | O que faz |
| --- | --- |
| `while (true)` | Repete até um `break` |
| `matches("[1-3] [1-3]")` | Aceita só “de 1 a 3, espaço, de 1 a 3” |
| `charAt(0) - '1'` | Transforma a letra `'2'` no número 1. Letras têm números em sequência |
| `continue` | Jogada inválida: pergunta de novo, sem trocar a vez |

## Teste como um chato

Rode e tente: letra no lugar de número, casa ocupada, vencer pela diagonal, empatar. Um empate, se quiser: `1 1`, `1 2`, `1 3`, `2 2`, `2 1`, `2 3`, `3 2`, `3 1`, `3 3`.

```text saída
Vez do X, linha e coluna: 3 3
  1 2 3
1 X O X 
2 X O O 
3 O X X 
Deu velha!
```

## Desafios

1. Pergunte o nome de cada pessoa e use no lugar de X e O
2. No fim, ofereça outra partida e conte o placar
3. Faça o computador jogar em uma casa vazia qualquer, com `new Random().nextInt(3)`

- [ ] Rodei cada passo antes de ir ao próximo
- [ ] O jogo não cai com nenhuma entrada maluca
- [ ] Sei explicar por que a vez não troca na jogada inválida

> [!nao] Copiar e colar sem mexer
>
> Rodou? Agora **mude** algo: o tamanho, as letras, a mensagem. É quando você altera que descobre o que entendeu.

> [!atencao] Funciona só para três
>
> O número 3 aparece por todo lado. Se amanhã o tabuleiro for 4 por 4, são oito consertos. Uma constante `TAMANHO` ajuda. Esse incômodo é o começo do bom projeto.
