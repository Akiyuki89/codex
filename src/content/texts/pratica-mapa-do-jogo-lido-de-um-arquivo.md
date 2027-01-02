> [!definicao]
>
> Nesta prática, a fase do jogo sai do código e vai para um **arquivo de texto**. O programa lê, confere, e deixa Faísca andar, juntar baterias e sair. É o primeiro jogo da trilha em que dá para criar fases novas **sem compilar nada**.

> [!analogia] O papel quadriculado
>
> Antes de bordar, a avó desenha em **papel quadriculado**: um X é ponto vermelho, uma bolinha é ponto azul. A toalha segue o papel. Para outro desenho, troca-se o papel, e as mãos da avó fazem os mesmos gestos. E antes de gastar linha ela **confere**: todas as fileiras têm o mesmo número de quadradinhos?

```animacao
papel-quadriculado-cpp
```

## A fase

```text porao.txt
##########
#F..#...B#
#.#.#.##.#
#.#...#..#
#B#.#...S#
##########
```

`#` é parede e `.` é chão. `F` é onde Faísca começa, `B` é bateria, e `S` é a saída, que só abre com todas as baterias.

## Carregar e conferir

```cpp fase.h
#pragma once
#include <expected>
#include <filesystem>
#include <format>
#include <fstream>
#include <string>
#include <string_view>
#include <vector>

struct Casa {
  int linha = 0, coluna = 0;
  bool operator==(const Casa&) const = default;
};

enum class Resultado { andou, bateu_na_parede, pegou_bateria, saida_fechada, venceu };

class Fase {
public:
  static std::expected<Fase, std::string> carregar(const std::filesystem::path& arquivo) {
    std::ifstream entrada(arquivo);
    if (!entrada) return std::unexpected("não abri " + arquivo.string());
    Fase f;
    int robos = 0, saidas = 0;
    std::string linha;
    while (std::getline(entrada, linha)) {
      if (!linha.empty() && linha.back() == '\r') linha.pop_back();  // arquivo feito no Windows
      int l = f.linhas_;
      if (l == 0) f.colunas_ = static_cast<int>(linha.size());
      if (std::ssize(linha) != f.colunas_) {
        return std::unexpected(std::format("linha {}: tem {} casas, esperava {}", l + 1, linha.size(), f.colunas_));
      }
      for (int c = 0; c < f.colunas_; ++c) {
        char& casa = linha[c];
        if (!std::string_view("#.FBS").contains(casa)) {
          return std::unexpected(std::format("linha {}, coluna {}: não conheço '{}'", l + 1, c + 1, casa));
        }
        if (casa == 'B') ++f.faltam_;
        if (casa == 'S') ++saidas;
        if (casa == 'F') { ++robos; f.robo_ = {l, c}; casa = '.'; }
      }
      f.casas_ += linha;
      ++f.linhas_;
    }
    if (robos != 1) return std::unexpected(std::format("precisa de um F, achei {}", robos));
    if (saidas == 0) return std::unexpected("falta a saída, S");
    return f;
  }

  Resultado mover(int dl, int dc) {
    Casa alvo{robo_.linha + dl, robo_.coluna + dc};
    char o_que_ha = ler(alvo);
    if (o_que_ha == '#') return Resultado::bateu_na_parede;
    if (o_que_ha == 'S' && faltam_ > 0) return Resultado::saida_fechada;
    robo_ = alvo;
    if (o_que_ha == 'S') return Resultado::venceu;
    if (o_que_ha == 'B') {
      casas_[alvo.linha * colunas_ + alvo.coluna] = '.';
      --faltam_;
      return Resultado::pegou_bateria;
    }
    return Resultado::andou;
  }

  std::string desenho() const {
    std::string tela;
    for (int l = 0; l < linhas_; ++l) {
      for (int c = 0; c < colunas_; ++c) tela += Casa{l, c} == robo_ ? 'F' : ler({l, c});
      tela += '\n';
    }
    return tela;
  }
  int faltam() const { return faltam_; }

private:
  char ler(Casa c) const {
    bool dentro = c.linha >= 0 && c.linha < linhas_ && c.coluna >= 0 && c.coluna < colunas_;
    return dentro ? casas_[c.linha * colunas_ + c.coluna] : '#';
  }

  std::string casas_;
  int linhas_ = 0, colunas_ = 0, faltam_ = 0;
  Casa robo_;
};
```

- O mapa é **uma fita só**, com a conta de [linha vezes colunas](/conceitos/mdspan-grades-e-matrizes-em-cpp).
- O `F` vira chão, e a posição vai para `robo_`. O robô anda por cima do mapa, e não dentro dele.
- `ler` responde "parede" para qualquer casa de fora. Um mapa sem muro em volta não derruba o programa.
- Cada recusa diz **linha e coluna**. Quem cria a fase não é programador e vai agradecer.

## O jogo

`mover` recebe a direção. De onde ela vem, a fase não sabe. Aqui, de uma sequência de letras:

```cpp main.cpp
#include <print>
#include "fase.h"

int main(int argc, char** argv) {
  if (argc != 3) return 1;
  auto fase = Fase::carregar(argv[1]);
  if (!fase) {
    std::println("fase com defeito: {}", fase.error());
    return 1;
  }
  std::print("{}", fase->desenho());
  for (char tecla : std::string_view(argv[2])) {
    int dl = (tecla == 's') - (tecla == 'w');
    int dc = (tecla == 'd') - (tecla == 'a');
    switch (fase->mover(dl, dc)) {
      case Resultado::andou: break;
      case Resultado::bateu_na_parede: std::println("{}: ai, parede", tecla); break;
      case Resultado::pegou_bateria: std::println("{}: bateria! restam: {}", tecla, fase->faltam()); break;
      case Resultado::saida_fechada: std::println("{}: saída fechada, baterias que restam: {}", tecla, fase->faltam()); break;
      case Resultado::venceu: std::println("{}: saiu do porão!", tecla); return 0;
    }
  }
  std::print("{}", fase->desenho());
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o jogo
./jogo porao.txt ssswwwddsssw | tail -7
```

```text saída
s: bateria! restam: 1
##########
#...#...B#
#.#.#.##.#
#.#F..#..#
#.#.#...S#
##########
```

O `tail` mostra apenas o fim. Faísca desceu, pegou uma bateria, voltou e foi para o corredor do meio. Agora o caminho completo:

```bash
./jogo porao.txt ssswwwddssddsdddwdwwssss | tail -3
```

```text saída
d: saída fechada, baterias que restam: 1
w: bateria! restam: 0
s: saiu do porão!
```

A mesma sequência dá sempre o mesmo resultado. Isso é um **teste**: guarde a fase e os passos, e toda vez que mexer nas regras confira se ele ainda sai do porão.

## Fases com defeito

```bash
printf '####\n#FS#\n###\n' > torta.txt
printf '#####\n#F.?#\n#####\n' > estranha.txt
printf '####\n#.S#\n####\n' > vazia.txt
for f in torta estranha vazia nenhuma; do ./jogo $f.txt d; done
```

```text saída
fase com defeito: linha 3: tem 3 casas, esperava 4
fase com defeito: linha 2, coluna 4: não conheço '?'
fase com defeito: precisa de um F, achei 0
fase com defeito: não abri nenhuma.txt
```

Sem essas conferências, a fase torta leria casas erradas, e o defeito pareceria ser do desenho ou da colisão.

## Agora você

1. Acrescente `A`, um aspirador que anda de um lado para o outro e vira ao bater na parede.
2. Conte os passos e guarde o menor número em um [placar](/conceitos/pratica-placar-de-recordes-em-arquivo-em-cpp).
3. Use [std::filesystem](/conceitos/filesystem-em-cpp) para listar as fases de uma pasta e jogar todas em sequência.

> [!nao] O que vem agora
>
> No [próximo módulo](/conceitos/o-que-e-a-raylib-e-por-que-comecar-por-ela) o jogo ganha janela. A classe `Fase` vai junto sem mudar: em vez de `desenho()` e de letras, entram [ladrilhos](/conceitos/mapas-de-ladrilhos-tilemaps) e o teclado de verdade. Foi para isso que as regras ficaram longe do `std::println`.

> [!atencao] Confiar no arquivo
>
> Um mapa de outra pessoa pode ter linhas enormes ou letras estranhas. Tudo o que vem de fora é conferido **na entrada**, uma vez. Dali para dentro, o resto do código pode confiar.
