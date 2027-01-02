> [!definicao]
>
> Em uma **batalha por turnos**, cada lado faz uma ação por vez, até a vida de alguém acabar. É o esqueleto de jogos famosos, e junta tudo o que você viu: `struct`, `enum class`, funções, referência, laço e sorteio.

> [!analogia] Bonecos de corda na bancada
>
> Dois bonecos de corda, um de frente para o outro. Você dá corda no seu, e ele anda e bate. Agora é a vez do outro. **Nunca os dois ao mesmo tempo.** Entre um golpe e outro, todo mundo olha a bancada e confere: quem ainda está de pé?

```animacao
bonecos-de-corda-cpp
```

## Separar antes de escrever

Jogos ficam confusos quando a regra e a tela se misturam. Decida antes:

| Pergunta | Resposta no código |
| --- | --- |
| O que existe? | `struct Lutador` |
| O que se pode fazer? | `enum class Acao` |
| Como cada ação muda as coisas? | `agir(...)` |
| O que aparece? | `mostrar(...)` |
| Quem decide? | `perguntar()` para você, `escolher(...)` para o inimigo |

**Um turno**

```fluxo
Mostrar | As duas barras de vida
Decidir | Você digita a ação
Agir | A regra muda os dados
Conferir | Alguém caiu? Se sim, acabou
Trocar | Vez do outro lado
```

## O jogo inteiro

Comece pela `struct Lutador`: `pilhas` são as curas que restam, e `defendendo` vale até o próximo golpe.

```cpp batalha.cpp
#include <algorithm>
#include <iostream>
#include <print>
#include <random>
#include <string>

enum class Acao { Atacar, Defender, Recarregar };

struct Lutador {
  std::string nome;
  int vida = 30;
  int forca = 6;
  int pilhas = 2;
  bool defendendo = false;
};

using Dado = std::mt19937;

int sortear(Dado& dado, int minimo, int maximo) {
  return std::uniform_int_distribution(minimo, maximo)(dado);
}

void agir(Acao acao, Lutador& quem, Lutador& outro, Dado& dado) {
  quem.defendendo = false;
  switch (acao) {
    case Acao::Atacar: {
      int dano = quem.forca + sortear(dado, -2, 2);
      const bool critico = sortear(dado, 1, 6) == 6;
      if (critico) dano *= 2;
      if (outro.defendendo) dano /= 2;
      outro.vida = std::max(0, outro.vida - dano);
      std::println("  {} ataca: {} de dano{}", quem.nome, dano, critico ? " CRÍTICO!" : "");
      break;
    }
    case Acao::Defender:
      quem.defendendo = true;
      std::println("  {} levanta o escudo", quem.nome);
      break;
    case Acao::Recarregar:
      if (quem.pilhas == 0) {
        std::println("  {} procura uma pilha e não acha", quem.nome);
      } else {
        --quem.pilhas;
        quem.vida = std::min(30, quem.vida + 10);
        std::println("  {} recarrega: vida {}", quem.nome, quem.vida);
      }
      break;
  }
}

void mostrar(const Lutador& l) {
  const int cheios = l.vida / 3;
  std::println("{:<10} [{}{}] {:>2}", l.nome, std::string(cheios, '#'), std::string(10 - cheios, '.'), l.vida);
}

Acao perguntar() {
  std::string linha;
  while (true) {
    std::print("[a]tacar, [d]efender ou [r]ecarregar? ");
    if (!std::getline(std::cin, linha)) return Acao::Defender;
    if (linha == "a") return Acao::Atacar;
    if (linha == "d") return Acao::Defender;
    if (linha == "r") return Acao::Recarregar;
  }
}

Acao escolher(const Lutador& eu, Dado& dado) {
  if (eu.vida < 10 && eu.pilhas > 0) return Acao::Recarregar;
  return sortear(dado, 1, 4) == 1 ? Acao::Defender : Acao::Atacar;
}

int main(int quantos, char* textos[]) {
  Dado dado(quantos > 1 ? std::stoul(textos[1]) : std::random_device{}());
  Lutador faisca{.nome = "Faisca"};
  Lutador rival{.nome = "Aspirador", .forca = 7, .pilhas = 1};

  while (std::cin) {
    mostrar(faisca);
    mostrar(rival);

    agir(perguntar(), faisca, rival, dado);
    if (rival.vida == 0) break;

    agir(escolher(rival, dado), rival, faisca, dado);
    if (faisca.vida == 0) break;
  }
  std::println("Venceu: {}", faisca.vida > 0 ? faisca.nome : rival.nome);
}
```

Uma partida, com a semente 11:

```bash
g++ -std=c++23 -Wall -Wextra batalha.cpp -o batalha && ./batalha 11
```

```text saída
Faisca     [##########] 30
Aspirador  [##########] 30
[a]tacar, [d]efender ou [r]ecarregar? a
  Faisca ataca: 4 de dano
  Aspirador levanta o escudo
Faisca     [##########] 30
Aspirador  [########..] 26
[a]tacar, [d]efender ou [r]ecarregar? d
  Faisca levanta o escudo
  Aspirador ataca: 3 de dano
Faisca     [#########.] 27
Aspirador  [########..] 26
[a]tacar, [d]efender ou [r]ecarregar? a
  Faisca ataca: 14 de dano CRÍTICO!
  Aspirador ataca: 5 de dano
Faisca     [#######...] 22
Aspirador  [####......] 12
[a]tacar, [d]efender ou [r]ecarregar? r
  Faisca recarrega: vida 30
  Aspirador levanta o escudo
Faisca     [##########] 30
Aspirador  [####......] 12
[a]tacar, [d]efender ou [r]ecarregar? a
  Faisca ataca: 4 de dano CRÍTICO!
  Aspirador recarrega: vida 18
Faisca     [##########] 30
Aspirador  [######....] 18
[a]tacar, [d]efender ou [r]ecarregar? a
  Faisca ataca: 6 de dano
  Aspirador ataca: 10 de dano CRÍTICO!
Faisca     [######....] 20
Aspirador  [####......] 12
[a]tacar, [d]efender ou [r]ecarregar? a
  Faisca ataca: 8 de dano
  Aspirador ataca: 5 de dano
Faisca     [#####.....] 15
Aspirador  [#.........]  4
[a]tacar, [d]efender ou [r]ecarregar? a
  Faisca ataca: 8 de dano
Venceu: Faisca
```

## O que vale reparar

- **`agir` não sabe quem é o jogador.** Recebe `quem` e `outro`, e serve para os dois. Com duas funções, uma correção em um lado seria esquecida no outro.
- **Os dois `&`.** `quem` e `outro` são o original. Sem o `&`, o golpe acertaria uma cópia, e ninguém morreria.
- **`std::max(0, ...)`** impede vida negativa. `std::min(30, ...)` impede passar do teto.
- **O dado é passado adiante por referência.** Uma cópia repetiria os mesmos números.
- **O inimigo decide com duas linhas.** Já parece ter vontade própria.

## Agora é com você

1. Acrescente `Acao::Especial`: dano dobrado, mas só uma vez por batalha. Veja o aviso do `switch` mostrar onde falta tratar.
2. Faça uma fila de três inimigos com `std::vector<Lutador>`, cada um mais forte.
3. Dê ao inimigo uma segunda personalidade: um medroso, que se defende quando está com pouca vida.
4. Conte os turnos e mostre no fim.

> [!nao] Por que Faisca sem acento aqui
>
> O `{:<10}` completa com espaços até dez colunas. Para textos com acento, a conta das colunas depende de a biblioteca conhecer a largura de cada letra. Sem acento, o alinhamento sai certo em qualquer lugar.

> [!atencao] Ajuste os números jogando
>
> `forca`, `pilhas` e a chance de crítico decidem se o jogo é divertido. Rode com várias sementes e anote quem vence. Se um lado ganha sempre, mude **um** número e teste de novo.
