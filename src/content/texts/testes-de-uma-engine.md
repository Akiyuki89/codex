> [!definicao]
>
> **Testar uma engine** é fazer o computador conferir, a cada mudança, que as peças continuam certas **sozinhas** e **juntas**. São três tamanhos de teste: o de uma peça, o de uma partida sem janela e o de imagem.

> [!analogia] A prova do carrinho
>
> Antes de o carrinho ir para a loja, ele passa por três provas. Na mesa, seu Tião **gira cada roda** com o dedo. Na rampa, solta o carrinho **inteiro** e vê se anda reto. Por fim, põe ao lado do modelo da vitrine e **compara a pintura**. A roda sozinha pode girar bem e o carrinho puxar para a esquerda. Cada prova acha um defeito que as outras não veem.

```animacao
prova-do-carrinho-cpp
```

## O que testar em cada tamanho

| Tamanho | Exemplo na Bancada | Quando falha, você sabe |
| --- | --- | --- |
| Peça | O relógio dá os passos certos | A linha |
| Partida | Dez segundos de fita terminam iguais | Que algo mudou no conjunto |
| Imagem | O quadro 30 é igual ao de referência | Onde, na tela |

O básico de escrever testes está em [GoogleTest e Catch2](/conceitos/testes-com-googletest-e-catch2). Nada aqui abre janela: a [plataforma sem janela](/conceitos/camada-de-plataforma-em-jogos) e o [backend na memória](/conceitos/abstracao-do-renderizador-em-jogos) foram feitos para isto.

## Um pedaço de engine para testar

```cpp partida.h
#pragma once
#include <bit>
#include <cstdint>
#include <random>
#include <string>
#include <vector>

struct Partida {
  float x = 4, y = 0, vy = 0;
  std::vector<float> aspiradores{20, 28};
  std::mt19937 sorte;
  explicit Partida(unsigned semente) : sorte(semente) {}

  void passo(char tecla) {                                    // e, d, p ou ponto
    const float dt = 1.0f / 60;
    x += tecla == 'd' ? 6 * dt : tecla == 'e' ? -6 * dt : 0;
    if (tecla == 'p' && y == 0) vy = 7;
    vy -= 20 * dt;
    y += vy * dt;
    if (y < 0) { y = 0; vy = 0; }
    for (float& a : aspiradores) a += (sorte() % 3 == 0 ? -4.0f : 1.0f) * dt;
  }
  std::uint32_t resumo() const {                              // um número que muda se qualquer bit mudar
    std::uint32_t h = 2166136261u;
    auto junta = [&](float v) { h = (h ^ std::bit_cast<std::uint32_t>(v)) * 16777619u; };
    junta(x), junta(y), junta(vy);
    for (float a : aspiradores) junta(a);
    return h;
  }
  std::vector<std::string> desenhar() const {
    std::vector<std::string> tela(6, std::string(32, '.'));
    tela[5] = std::string(32, '=');
    auto pinta = [&](float px, float py, char c) {
      const int cx = int(px), cy = 4 - int(py + 0.5f);
      if (cx >= 0 && cx < 32 && cy >= 0 && cy < 5) tela[std::size_t(cy)][std::size_t(cx)] = c;
    };
    for (float a : aspiradores) pinta(a, 0, 'A');
    pinta(x, y, 'F');
    return tela;
  }
};
```

O `resumo` aperta a partida inteira em um número. É um [hash](/conceitos/identificadores-handles-guid-e-hash-de-nome): se uma posição mudar no último bit, ele sai outro.

## Os três testes

```cpp testes.cpp
#include <gtest/gtest.h>
#include <filesystem>
#include <fstream>
#include "partida.h"

static Partida jogar(const std::string& fita, unsigned semente = 7) {
  Partida p(semente);
  for (char c : fita) p.passo(c);
  return p;
}

TEST(Peca, PuloSobeEVolta) {
  Partida p(1);
  p.passo('p');
  float topo = 0;
  int passos = 1;
  for (; p.y > 0; ++passos) { topo = std::max(topo, p.y); p.passo('.'); }
  EXPECT_NEAR(topo, 1.2f, 0.1f);                              // v²/2g = 49/40
  EXPECT_NEAR(passos, 42, 2);                                 // 2v/g = 0,7 s
}
TEST(Peca, NoArNaoPulaDeNovo) {
  Partida a = jogar("p........."), b = jogar("p....p....");
  EXPECT_EQ(a.y, b.y);
}

const std::string fita = std::string(60, 'd') + "p" + std::string(40, 'd') + std::string(20, 'e') + "p" + std::string(30, '.');

TEST(Partida, MesmaFitaMesmoFim) {
  EXPECT_EQ(jogar(fita).resumo(), jogar(fita).resumo());
  EXPECT_NE(jogar(fita, 7).resumo(), jogar(fita, 8).resumo());
}
TEST(Partida, NadaEscapaDaFase) {
  for (unsigned s = 0; s < 200; ++s) {
    Partida p(s);
    for (char c : fita) {
      p.passo(c);
      ASSERT_GE(p.y, 0) << "semente " << s;
      ASSERT_LT(p.y, 5) << "semente " << s;
    }
  }
}

TEST(Imagem, IgualAReferencia) {
  const auto tela = jogar(fita).desenhar();
  const std::string nome = "referencia.txt";
  if (!std::filesystem::exists(nome)) {                       // primeira vez: grava, e uma pessoa confere
    std::ofstream f(nome);
    for (const auto& l : tela) f << l << "\n";
    GTEST_SKIP() << "referência criada, confira e guarde no repositório";
  }
  std::ifstream f(nome);
  std::string l;
  for (std::size_t y = 0; std::getline(f, l); ++y) EXPECT_EQ(tela.at(y), l) << "linha " << y;
}
```

```bash
g++ -std=c++23 -Wall -Wextra testes.cpp -o testes -lgtest -lgtest_main
./testes > /dev/null; cat referencia.txt
./testes --gtest_brief=1
```

```text saída
................................
................................
................................
............F...................
.................A........A.....
================================
[==========] 5 tests from 3 test suites ran. 
[  PASSED  ] 5 tests.
```

A primeira execução gravou a imagem, e alguém a olhou. Da segunda em diante, ela é a régua. O modo `brief` só fala quando algo falha.

## Estragar de propósito

Um teste que nunca falhou ainda não provou nada. Vamos trocar a velocidade para a direita de 6 para 5, como quem mexe em um número sem pensar:

```bash
sed "s/'d' ? 6/'d' ? 5/" partida.h > estragada.h
sed 's/partida.h/estragada.h/' testes.cpp > estragado.cpp
g++ -std=c++23 estragado.cpp -o estragado -lgtest -lgtest_main
./estragado | grep -E "FAILED  |PASSED"
```

```text saída
[  FAILED  ] Imagem.IgualAReferencia
[  PASSED  ] 4 tests.
[  FAILED  ] 1 test, listed below:
[  FAILED  ] Imagem.IgualAReferencia
```

Só a **imagem** percebeu: o `F` parou em outra coluna. Nenhum teste de peça olhava para essa velocidade. E o resumo, que parecia vigiar tudo, compara a partida com ela mesma: mudaram as duas juntas.

O conserto é guardar também um resumo de referência, com a data e o motivo, e atualizar **de propósito** quando a regra muda. Há um cuidado: o mesmo código pode dar o último bit diferente em outro compilador, pelos motivos de [Ponto flutuante](/conceitos/ponto-flutuante-e-precisao). Compare resumos só dentro da mesma montagem, e use folga no resto.

## O ritmo

| Quando | O que roda | Tempo bom |
| --- | --- | --- |
| A cada montagem | Peças | Poucos segundos |
| A cada envio ao repositório | Tudo, com [sanitizers](/conceitos/sanitizers-endereco-thread-e-comportamento-indefinido) | Alguns minutos |
| Toda noite | Mil partidas com sementes sorteadas, e a [medida de desempenho](/conceitos/testes-de-imagem-e-de-desempenho) | O que precisar |

A linha do meio é papel da [integração contínua](/conceitos/integracao-continua-para-cpp). A engine que roda sem janela roda lá sem nenhum truque.

> [!atencao] Referência trocada no automático
>
> Um teste de imagem falhou, alguém apaga o arquivo e roda de novo. Passou. O defeito virou a régua. Abra as duas imagens lado a lado **antes** de aceitar a nova, e diga no registro do repositório por que ela mudou.
