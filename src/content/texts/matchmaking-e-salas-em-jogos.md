> [!definicao]
>
> **Matchmaking** é o serviço que pega quem quer jogar e forma partidas. Ele olha o nível, a região e há quanto tempo cada um espera. A **sala** (em inglês, *lobby*) é o lugar onde o grupo formado se encontra antes de a partida começar.

> [!analogia] As duplas do torneio de dominó
>
> No torneio do bairro, dona Cida monta as mesas. Ela tenta pôr **iniciante com iniciante**. Mas chega alguém quando só restam dois veteranos. Se ela esperar o par perfeito, a pessoa vai embora. Então ela espera **um pouco** e, a cada minuto, aceita um par menos parecido. Melhor uma mesa razoável agora do que a mesa ideal amanhã.

```animacao
torneio-de-domino-cpp
```

## Uma fila que vai cedendo

Cada pessoa tem um número de nível. No começo só aceitamos uma diferença de 50. A cada segundo na fila, a tolerância cresce 10:

```cpp fila.cpp
#include <cmath>
#include <optional>
#include <print>
#include <string>
#include <vector>

struct Pessoa { std::string nome; int nivel; int entrou; std::string regiao; };

int tolerancia(const Pessoa& p, int agora) { return 50 + 10 * (agora - p.entrou); }

bool combinam(const Pessoa& a, const Pessoa& b, int agora) {
  if (a.regiao != b.regiao) return false;                           // ping ruim para os dois
  const int diferenca = std::abs(a.nivel - b.nivel);
  return diferenca <= tolerancia(a, agora) && diferenca <= tolerancia(b, agora);
}

int main() {
  const std::vector<Pessoa> chegadas{{"Ana", 1500, 0, "sul"},   {"Beto", 1900, 1, "sul"},
                                     {"Caio", 1540, 3, "sul"},  {"Duda", 1200, 4, "norte"},
                                     {"Edu", 1720, 8, "sul"},   {"Fabi", 1230, 9, "norte"}};
  std::vector<Pessoa> fila;
  for (int agora = 0; agora <= 30; ++agora) {
    for (const Pessoa& p : chegadas) if (p.entrou == agora) fila.push_back(p);

    for (std::size_t i = 0; i < fila.size(); ++i) {                 // do mais antigo para o mais novo
      std::optional<std::size_t> melhor;
      for (std::size_t j = i + 1; j < fila.size(); ++j)
        if (combinam(fila[i], fila[j], agora) &&
            (!melhor || std::abs(fila[j].nivel - fila[i].nivel) < std::abs(fila[*melhor].nivel - fila[i].nivel)))
          melhor = j;
      if (!melhor) continue;
      const Pessoa a = fila[i], b = fila[*melhor];
      std::println("{:>2} s: {} ({}) x {} ({}), esperaram {} s e {} s", agora, a.nome, a.nivel, b.nome, b.nivel,
                   agora - a.entrou, agora - b.entrou);
      fila.erase(fila.begin() + long(*melhor));
      fila.erase(fila.begin() + long(i));
      --i;                                                          // a fila andou
    }
  }
  std::println("sobraram {}", fila.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra fila.cpp -o fila && ./fila
```

```text saída
 3 s: Ana (1500) x Caio (1540), esperaram 3 s e 0 s
 9 s: Duda (1200) x Fabi (1230), esperaram 5 s e 0 s
21 s: Beto (1900) x Edu (1720), esperaram 20 s e 13 s
sobraram 0
```

Ana e Caio combinaram na hora. Beto e Edu têm 180 de diferença. Edu chegou aos 8 segundos, e a tolerância **dele** precisou crescer até 180, o que levou 13. Os dois lados têm de aceitar: o mais antigo cede, mas não arrasta quem acabou de entrar.

## O número de nível

O modelo mais conhecido é o **Elo**, criado para o xadrez. Primeiro se calcula a chance de A vencer B pela diferença de nível. Depois do jogo, o número muda conforme a **surpresa**:

- chance de A = 1 ÷ (1 + 10^((nível de B − nível de A) ÷ 400))
- novo nível = nível + 32 × (resultado − chance), com resultado 1, ½ ou 0

Com A em 1.500 e B em 1.700: a chance é 1 ÷ (1 + 10^0,5) = 1 ÷ 4,16 = **0,24**. Se A vence, ganha 32 × 0,76 = **24 pontos**. Se perde, o que já se esperava, sai com 32 × 0,24 = **8 pontos** a menos.

| Cuidado | O que fazer |
| --- | --- |
| Novato sem histórico | Mudar mais depressa nas primeiras partidas |
| Equipes | Comparar a média e evitar um muito forte com um muito fraco |
| Grupo de amigos | Procurar outro grupo, ou somar um pequeno bônus |
| Quem larga no meio | Conta como derrota, com tempo de espera se virar hábito |

Existem modelos que também guardam a **incerteza** do nível, como Glicko e TrueSkill. O Glicko é aberto. O TrueSkill é da Microsoft: confira a licença e as patentes antes de usar.

## Salas com código

Para jogar com amigos, um código curto resolve. Quem cria a sala recebe algo como `K7QM`, e os outros digitam. Duas escolhas ajudam:

- tire do alfabeto as letras que confundem: `0` e `O`, `1`, `I` e `L`;
- limite as tentativas por minuto e faça o código vencer, para ninguém entrar em salas alheias por sorteio.

**Do menu à partida**

```fluxo
Entrar na fila | Por HTTPS, com a conta do jogador
Esperar | A tela mostra o tempo e um botão de desistir
Par formado | O serviço pede um servidor de partida
Receber o bilhete | Endereço do servidor e uma senha de uso único
Conectar | O servidor só aceita quem traz um bilhete válido
```

O matchmaking e o servidor da partida são programas diferentes. O primeiro é um serviço comum, de web. O segundo é o [servidor dedicado](/conceitos/servidores-dedicados-na-nuvem), que nasce e morre com a partida.

> [!nao] Serviços prontos
>
> A Steam oferece salas pela interface `ISteamMatchmaking`. O projeto Open Match, de código aberto, cuida da parte de fila em servidores próprios. Para um jogo pequeno, a sala com código costuma dar conta por muito tempo.

> [!atencao] Fila dividida demais
>
> Cada modo, região e idioma separados divide a mesma gente em filas menores. Com mil pessoas on-line e vinte filas, são cinquenta em cada, e ninguém acha partida. Comece com uma fila só e divida quando sobrar gente.
