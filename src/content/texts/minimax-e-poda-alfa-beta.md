> [!definicao]
>
> **Minimax** é a busca para jogos de dois, por turnos, em que os dois veem tudo: velha, damas, xadrez. O computador imagina cada jogada sua **supondo que você responde do melhor jeito**. Depois escolhe a que deixa a melhor sobra. A **poda alfa-beta** faz a mesma escolha examinando menos.

> [!analogia] Eu corto, você escolhe
>
> Dois irmãos e um pedaço de bolo. A regra da casa: um **corta**, o outro **escolhe**. Quem corta pensa: "se eu fizer um pedaço grande, ele leva o grande, e eu fico com o pequeno". Então corta bem no meio. Ele não tenta ganhar o maior. Tenta deixar o **menor** o maior possível, porque sabe que o irmão vai escolher bem.

```animacao
corta-e-escolhe-cpp
```

## Na mão

Você tem duas jogadas, A e B. Depois o adversário responde. As notas são boas para você quando altas:

| Sua jogada | Respostas dele | Ele escolhe a pior para você |
| --- | --- | --- |
| A | 9 ou 2 | **2** |
| B | 5 ou 4 | **4** |

A parece tentadora por causa do 9. Mas quem escolhe ali é ele. B garante 4, e minimax joga **B**. O nome vem disso: o **máximo** dos **mínimos**.

## Um jogo da velha que não perde

```cpp velha.cpp
#include <algorithm>
#include <print>
#include <string>

int vistas = 0;                                              // posições examinadas

char vencedor(const std::string& t) {
  constexpr int L[8][3] = {{0, 1, 2}, {3, 4, 5}, {6, 7, 8}, {0, 3, 6}, {1, 4, 7}, {2, 5, 8}, {0, 4, 8}, {2, 4, 6}};
  for (auto& l : L)
    if (t[l[0]] != '.' && t[l[0]] == t[l[1]] && t[l[1]] == t[l[2]]) return t[l[0]];
  return '.';
}

// Nota para X: positiva se ele vence. Vencer antes vale mais.
int nota(std::string& t, char vez, int casas, int alfa, int beta, bool poda) {
  ++vistas;
  if (char v = vencedor(t); v != '.') return v == 'X' ? 1 + casas : -1 - casas;
  if (casas == 0) return 0;
  int melhor = vez == 'X' ? -99 : 99;
  for (char& c : t) {
    if (c != '.') continue;
    c = vez;                                                 // experimenta
    int n = nota(t, vez == 'X' ? 'O' : 'X', casas - 1, alfa, beta, poda);
    c = '.';                                                 // desfaz
    if (vez == 'X') melhor = std::max(melhor, n), alfa = std::max(alfa, n);
    else melhor = std::min(melhor, n), beta = std::min(beta, n);
    if (poda && beta <= alfa) break;                         // o outro nunca deixaria chegar aqui
  }
  return melhor;
}

int jogada(std::string t, char eu, bool poda) {
  int escolha = -1, melhor = eu == 'X' ? -99 : 99;
  const int casas = int(std::ranges::count(t, '.'));
  for (int i = 0; i < 9; ++i) {
    if (t[i] != '.') continue;
    t[i] = eu;
    int n = nota(t, eu == 'X' ? 'O' : 'X', casas - 1, -99, 99, poda);
    t[i] = '.';
    if (eu == 'X' ? n > melhor : n < melhor) melhor = n, escolha = i;
  }
  return escolha;
}

int main() {
  for (bool poda : {false, true}) {
    vistas = 0;
    int j = jogada(".........", 'X', poda);
    std::println("{} poda: joga na casa {}, {} posições", poda ? "com" : "sem", j, vistas);
  }
  std::string t = "XX..O....";                               // O precisa fechar a casa 2
  std::println("X ameaça em cima; O joga na casa {}", jogada(t, 'O', true));

  t = ".........";
  char vez = 'X';
  while (vencedor(t) == '.' && t.contains('.')) t[jogada(t, vez, true)] = vez, vez = vez == 'X' ? 'O' : 'X';
  std::println("os dois jogando bem:\n{}\n{}\n{}\nvencedor: {}", t.substr(0, 3), t.substr(3, 3), t.substr(6),
               vencedor(t) == '.' ? "ninguém" : std::string(1, vencedor(t)));
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra velha.cpp -o velha && ./velha
```

```text saída
sem poda: joga na casa 0, 549945 posições
com poda: joga na casa 0, 34202 posições
X ameaça em cima; O joga na casa 2
os dois jogando bem:
XXO
OOX
XOX
vencedor: ninguém
```

As casas vão de 0 a 8, da esquerda para a direita e de cima para baixo. A função se chama **a si mesma**, trocando de jogador a cada andar. É [recursão](/conceitos/recursao-e-a-pilha-de-chamadas-em-cpp): experimenta, pergunta, desfaz.

## Por que dá para pular ramos

Volte à tabela e suponha que B já foi examinada: garante 4. Agora você olha A, e a primeira resposta encontrada vale 2. **Pode parar.** O adversário tem à mão um 2, e qualquer outra resposta só deixaria A pior ou igual. A nunca vai ganhar de B.

- **Alfa**: o melhor que X já garantiu.
- **Beta**: o melhor que O já garantiu.
- Quando os dois se cruzam, o ramo é inútil.

A resposta é a mesma, e a quantidade de trabalho despenca, como mostram os números acima. O corte funciona melhor quando as jogadas **boas** vêm primeiro: no xadrez, olhe capturas antes de movimentos calmos.

## Jogos grandes: parar e avaliar

Na velha dá para ir até o fim. No xadrez, não: existem mais partidas possíveis do que se consegue contar. A saída é ir até uma **profundidade** e dar uma nota à posição sem jogar o resto. Essa **função de avaliação** soma coisas como peças, espaço e segurança do rei.

| Truque | Ganho |
| --- | --- |
| Aprofundar aos poucos: 1, 2, 3 jogadas | Sempre há uma resposta quando o tempo acaba, e a ordem melhora |
| Tabela de posições já vistas | Não repete conta quando dois caminhos chegam ao mesmo lugar |
| Não parar no meio de uma troca de peças | Evita achar que ganhou a dama um lance antes de perder a sua |

Se é difícil escrever uma boa avaliação, existe outro caminho: [Monte Carlo](/conceitos/busca-monte-carlo-em-arvore), que joga partidas até o fim em vez de dar nota.

## Um adversário que dá para vencer

Um computador que nunca perde cansa. Três jeitos de afrouxar sem parecer bobo: diminuir a profundidade, sortear entre as duas melhores jogadas ou errar com uma chance pequena. Jogar pior de propósito o tempo todo fica evidente.

> [!nao] A teoria dos jogos de turno
>
> O desenho da árvore, com todas as posições, está em [Árvores de jogo](/conceitos/arvores-de-jogo).

> [!atencao] Minimax com sorte ou cartas escondidas
>
> Ele exige que os dois vejam tudo e que não haja dado. Em pôquer ou gamão, a conta precisa de médias, e a busca fica muito maior. Não force.
