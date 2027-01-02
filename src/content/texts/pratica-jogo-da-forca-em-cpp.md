> [!definicao]
>
> O jogo escolhe uma palavra e mostra só os tracinhos. Você diz uma letra por vez. Se ela existe, aparece em todos os lugares onde está; se não existe, você perde uma chance. É um ótimo treino de **textos**, e de uma ideia que vale para qualquer jogo: **separar o que se sabe do que se mostra**.

> [!analogia] O painel de letras viradas
>
> No programa de auditório há um painel com plaquinhas **viradas de costas**. Alguém diz "A!", e a ajudante vira todas as plaquinhas com A. A palavra esteve ali **o tempo todo**. Nada é criado nem apagado: o que muda é quais plaquinhas estão viradas para você.

```animacao
painel-de-letras-viradas-cpp
```

## O que precisa ser guardado

O erro comum é guardar demais: a palavra, a palavra com tracinhos, quantas faltam, as certas, as erradas… Cada cópia é uma chance de uma ficar diferente da outra. Três dados resolvem:

```text o estado do jogo
struct Forca {
  std::string palavra;
  std::string tentadas;
  int erros = 0;
};
```

O resto são **perguntas** feitas a esses três:

| Pergunta | Como se responde |
| --- | --- |
| O que mostrar? | Para cada letra: foi tentada? Mostra. Senão, `_` |
| Ganhou? | Todas as letras da palavra foram tentadas; `std::ranges::all_of` confere |
| Perdeu? | `erros` chegou ao limite |

## O desenho

No lugar do boneco na forca, a Faísca vai perdendo peças. Com um texto de linhas, o desenho é uma lista:

```cpp desenho.h
#pragma once

#include <array>
#include <string_view>

inline constexpr std::array<std::string_view, 5> desenhos{
    R"(
   \o/
  [===]
  o   o)",
    R"(
    o/
  [===]
  o   o)",
    R"(
    o
  [===]
  o   o)",
    R"(

  [===]
  o   o)",
    R"(

  [===]
       )",
};
```

O `R"( ... )"` é um **texto cru**: vale exatamente como está escrito, com quebras de linha e barras, sem precisar de `\n` nem `\\`.

## O jogo

```cpp forca.cpp
#include <algorithm>
#include <cctype>
#include <iostream>
#include <print>
#include <random>
#include <string>
#include <vector>

#include "desenho.h"

struct Forca {
  std::string palavra;
  std::string tentadas;
  int erros = 0;
};

constexpr int limite = std::ssize(desenhos) - 1;

std::string visivel(const Forca& f) {
  std::string tela;
  for (char c : f.palavra) {
    tela += f.tentadas.contains(c) ? c : '_';
    tela += ' ';
  }
  return tela;
}

bool ganhou(const Forca& f) {
  return std::ranges::all_of(f.palavra, [&](char c) { return f.tentadas.contains(c); });
}

std::string tentar(Forca& f, char letra) {
  if (f.tentadas.contains(letra)) return "Essa já foi.";
  f.tentadas += letra;
  if (f.palavra.contains(letra)) return "Tem!";
  ++f.erros;
  return "Não tem.";
}

int main(int quantos, char* textos[]) {
  const std::vector<std::string> palavras{"bateria", "parafuso", "aspirador", "antena", "engrenagem"};
  std::mt19937 dado(quantos > 1 ? std::stoul(textos[1]) : std::random_device{}());
  std::uniform_int_distribution<std::size_t> sorteio(0, palavras.size() - 1);

  Forca jogo;
  jogo.palavra = palavras[sorteio(dado)];
  std::string linha;

  while (!ganhou(jogo) && jogo.erros < limite) {
    std::println("{}", desenhos[jogo.erros]);
    std::println("{}   tentadas: {}", visivel(jogo), jogo.tentadas);
    std::print("Letra: ");
    if (!std::getline(std::cin, linha)) return 1;

    if (linha.size() != 1 || !std::isalpha(static_cast<unsigned char>(linha[0]))) {
      std::println("Uma letra só, sem acento.");
      continue;
    }
    const char letra = static_cast<char>(std::tolower(static_cast<unsigned char>(linha[0])));
    std::println("{}", tentar(jogo, letra));
  }

  if (ganhou(jogo)) std::println("Ganhou! Era {}.", jogo.palavra);
  else std::println("{}\nA Faísca desmontou. Era {}.", desenhos[jogo.erros], jogo.palavra);
}
```

Uma partida com a semente 10:

```bash
g++ -std=c++23 -Wall -Wextra forca.cpp -o forca && ./forca 10
```

```text saída

   \o/
  [===]
  o   o
_ _ _ _ _ _    tentadas: 
Letra: a
Tem!

   \o/
  [===]
  o   o
a _ _ _ _ a    tentadas: a
Letra: o
Não tem.

    o/
  [===]
  o   o
a _ _ _ _ a    tentadas: ao
Letra: a
Essa já foi.

    o/
  [===]
  o   o
a _ _ _ _ a    tentadas: ao
Letra: n
Tem!

    o/
  [===]
  o   o
a n _ _ n a    tentadas: aon
Letra: e
Tem!

    o/
  [===]
  o   o
a n _ e n a    tentadas: aone
Letra: t
Tem!
Ganhou! Era antena.
```

## O que vale reparar

- **`visivel` recalcula tudo a cada vez.** Parece desperdício, mas são dez letras. Em troca, a tela nunca discorda do estado.
- **`tentar` devolve um texto, e não escreve na tela.** Assim a regra pode ser testada sem terminal, e servir a uma versão com janela.
- **Letra repetida não castiga.** A conferência vem antes de somar o erro. Trocar essas duas linhas de lugar cria um jogo injusto.

## Agora é com você

1. Ponha uma dica para cada palavra, com uma `struct Palavra { std::string texto; std::string dica; };`.
2. Deixe a pessoa arriscar a palavra inteira. Errou, perde duas peças.
3. Leia as palavras de um arquivo, com [fstream](/conceitos/ler-e-gravar-arquivos-com-fstream-em-cpp).
4. Some pontos: dez por letra certa, menos cinco por erro, e mostre o recorde.

> [!nao] E as palavras com acento?
>
> "Robô" tem quatro letras e cinco bytes. Percorrendo `char` por `char`, o "ô" viraria dois tracinhos sem sentido. Há formas de lidar com isso, em [Acentos e UTF-8](/conceitos/acentos-e-utf-8-em-cpp). Para o primeiro jogo, escolher palavras sem acento é uma solução honesta.

> [!atencao] Terminou o módulo?
>
> Não pule os exercícios. Ler três jogos prontos ensina menos do que mudar um. Escolha o que mais gostou, acrescente uma regra **sua**, e mostre a alguém. Depois disso, siga para a memória, onde o C++ fica diferente das outras linguagens.
