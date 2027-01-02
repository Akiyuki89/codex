> [!definicao]
>
> Uma **ação** é o que a pessoa quer fazer: pular, andar, pausar. O **mapa de ações** é uma tabela que diz quais botões pedem cada uma. O jogo pergunta pela ação. Quem sabe qual botão foi é a tabela.

> [!analogia] O carro adaptado
>
> No carro comum, freia-se com o pé. No carro adaptado de Seu Jorge, freia-se com **uma alavanca na mão**. O sistema de freio é o mesmo: ele recebe o pedido "frear" e aperta as rodas. Trocar o pedal pela alavanca não pede um carro novo, porque o pedido tem nome próprio.

```animacao
carro-adaptado-cpp
```

## O problema das teclas espalhadas

```cpp
if (IsKeyDown(KEY_SPACE)) pular();              // em heroi.cpp
if (IsKeyPressed(KEY_SPACE)) confirmar();       // em menu.cpp
if (IsKeyDown(KEY_SPACE)) avancarDialogo();     // em dialogo.cpp
```

Agora chega o controle de videogame. E um jogador que só usa a mão esquerda. E alguém com teclado francês, em que as letras A e Q trocam de lugar. Cada pedido desses obriga a caçar `KEY_` pelo projeto inteiro.

## A tabela

Cada botão vira um nome em texto, como `tecla:espaco` ou `controle:a`. O mapa guarda, para cada ação, a lista dos que servem:

```cpp acoes.h
#pragma once
#include <algorithm>
#include <map>
#include <optional>
#include <set>
#include <sstream>
#include <string>
#include <vector>

using Botoes = std::set<std::string>;            // os que estão apertados agora

class MapaDeAcoes {
  std::map<std::string, std::vector<std::string>> mapa;
public:
  // Uma ação por linha:  pular = tecla:espaco controle:a
  void ler(const std::string& texto) {
    std::istringstream linhas(texto);
    for (std::string linha; std::getline(linhas, linha);) {
      std::istringstream l(linha);
      std::string acao, igual, botao;
      if (!(l >> acao >> igual) || igual != "=") continue;       // linha vazia ou torta
      mapa[acao].clear();
      while (l >> botao) mapa[acao].push_back(botao);
    }
  }

  bool pedida(const std::string& acao, const Botoes& apertados) const {
    auto it = mapa.find(acao);
    return it != mapa.end() &&
           std::ranges::any_of(it->second, [&](const auto& b) { return apertados.contains(b); });
  }

  std::optional<std::string> donaDo(const std::string& botao) const {
    for (const auto& [acao, lista] : mapa)
      if (std::ranges::contains(lista, botao)) return acao;
    return std::nullopt;
  }

  bool trocar(const std::string& acao, const std::string& velho, const std::string& novo) {
    if (donaDo(novo)) return false;                              // já tem dona
    std::ranges::replace(mapa[acao], velho, novo);
    return true;
  }
};
```

O jogo usa o mapa sem citar tecla nenhuma:

```cpp jogo.cpp
#include <print>
#include "acoes.h"

void quadro(const MapaDeAcoes& m, const Botoes& b, const std::string& quem) {
  std::print("{:<34}", quem);
  for (std::string a : {"andar_direita", "pular", "pausar"})
    if (m.pedida(a, b)) std::print(" [{}]", a);
  std::println("");
}

int main() {
  MapaDeAcoes mapa;
  mapa.ler("andar_direita = tecla:direita tecla:d controle:seta_direita\n"
           "pular = tecla:espaco controle:a\n"
           "pausar = tecla:esc controle:start\n");

  quadro(mapa, {"tecla:d", "tecla:espaco"}, "teclado, D e espaço");
  quadro(mapa, {"controle:seta_direita", "controle:a"}, "controle, seta e A");
  quadro(mapa, {"tecla:k"}, "teclado, K");

  auto dona = mapa.donaDo("tecla:d");
  std::println("pular com D? {}", mapa.trocar("pular", "tecla:espaco", "tecla:d") ? "trocado" : "não: já é de " + *dona);
  std::println("pular com K? {}", mapa.trocar("pular", "tecla:espaco", "tecla:k") ? "trocado" : "não");
  quadro(mapa, {"tecla:k"}, "teclado, K");
  quadro(mapa, {"tecla:espaco"}, "teclado, espaço");
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

```text saída
teclado, D e espaço                [andar_direita] [pular]
controle, seta e A                 [andar_direita] [pular]
teclado, K                        
pular com D? não: já é de andar_direita
pular com K? trocado
teclado, K                         [pular]
teclado, espaço                   
```

Teclado e controle produziram a mesma frase para o jogo. A troca para D foi recusada com motivo, e a troca para K valeu na hora, sem recompilar.

## Nem toda ação é sim ou não

O direcional do controle não responde "apertado". Ele responde 0,37. Por isso uma engine costuma ter dois tipos de ação:

| Tipo | Resposta | Exemplos |
| --- | --- | --- |
| Botão | Sim ou não, com "acabou de apertar" | Pular, pausar, atirar |
| Eixo | Um número de -1 a 1 | Andar, girar a câmera, acelerar |

Em um eixo, as teclas entram como valores cheios: esquerda vale -1, direita vale 1, as duas juntas somam 0. O jogo lê um número e nem sabe se veio de tecla ou de direcional.

## O mesmo botão, dois sentidos

No começo do artigo, o espaço pulava **e** confirmava no menu. Com ações, são duas: `pular` e `confirmar`, ambas ligadas ao espaço. O conflito se resolve com **contextos**: um mapa para a partida, outro para o menu, e só um ativo por vez. Abriu o menu, troca-se o mapa. O herói para de ouvir sem nenhum `if`.

O `trocar` acima recusa botões repetidos dentro de **um** mapa. Entre mapas de contextos diferentes, repetir é normal.

## O que o jogador ganha

- Joga com a mão que quiser e com o aparelho que tiver.
- O jogo mostra na tela "aperte K para pular", lendo o nome na tabela.
- O arquivo com a escolha fica salvo para a próxima vez.

Poder trocar os botões é também um dos primeiros itens de [acessibilidade](/conceitos/acessibilidade-em-jogos).

Textos como chave deixam o exemplo legível. Dentro do laço, uma engine converte o nome em número uma vez, ao carregar, e compara números. Como montar a lista de ações de um jogo inteiro, com combinações e toques longos, está em [Entrada do jogador e mapeamento de ações](/conceitos/entrada-do-jogador-e-mapeamento-de-acoes).

> [!atencao] Ação com nome de tecla
>
> Uma ação chamada `apertou_espaco` é a tecla de novo, com outra roupa. O nome certo diz a **vontade** da pessoa: pular, usar, cancelar.
