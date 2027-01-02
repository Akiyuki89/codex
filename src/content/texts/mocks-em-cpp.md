> [!definicao]
>
> Um **dublê de teste** é um objeto de mentira que ocupa o lugar de um de verdade durante o teste. **Mock** é o tipo de dublê que também **confere**: "fui chamado uma vez, com este valor?". Em C++ a ferramenta mais comum é o **GoogleMock**, que vem com o GoogleTest.

> [!analogia] O boneco do teste de batida
>
> Para saber se o cinto de segurança funciona, ninguém senta no carro e bate no muro. Vai um **boneco**, do tamanho e do peso de uma pessoa. Ele não dirige nem conversa. Mas está cheio de **sensores**, e depois da batida conta: "força no peito, tanto; a cabeça não encostou".

```animacao
boneco-do-teste-cpp
```

## O que não cabe em um teste

O Faísca pega uma bateria. O jogo toca um som e avisa o servidor do placar. No teste não há placa de som, e ninguém quer mandar pontos falsos ao servidor.

A condição para usar um dublê: a classe recebe as peças **de fora**, por uma [interface](/conceitos/interfaces-e-dependencias-em-cpp).

```cpp coleta.h
#pragma once
#include <string>

struct Som {
  virtual ~Som() = default;
  virtual void tocar(const std::string& nome) = 0;
};

struct Placar {
  virtual ~Placar() = default;
  virtual bool enviar(int pontos) = 0;               // falso quando a rede falha
};

class Coleta {
  Som& som_;
  Placar& placar_;
  int pontos_ = 0, guardados_ = 0;
 public:
  Coleta(Som& s, Placar& p) : som_(s), placar_(p) {}
  int pontos() const { return pontos_; }
  int guardados() const { return guardados_; }

  void pegarBateria() {
    pontos_ += 10;
    som_.tocar("bateria");
    if (!placar_.enviar(pontos_)) guardados_ = pontos_;   // tenta de novo depois
  }
};
```

## Os tipos de dublê

| Nome | O que faz | Exemplo |
| --- | --- | --- |
| Stub | Dá sempre a mesma resposta | O placar que sempre falha |
| Fake | Funciona, em versão pequena | Um placar que guarda em um `vector` |
| Mock | Confere como foi chamado | "O som tocou uma vez, com este nome" |

Os dois primeiros você escreve à mão, em três linhas.

## Com o GoogleMock

```cpp testes.cpp
#include <gmock/gmock.h>
#include <gtest/gtest.h>
#include "coleta.h"

using testing::_;
using testing::NiceMock;
using testing::Return;

struct SomMock : Som { MOCK_METHOD(void, tocar, (const std::string&), (override)); };
struct PlacarMock : Placar { MOCK_METHOD(bool, enviar, (int), (override)); };

TEST(Coleta, TocaOSomUmaVez) {
  SomMock som;
  NiceMock<PlacarMock> placar;                            // este não interessa aqui
  EXPECT_CALL(som, tocar("bateria")).Times(1);            // o combinado, ANTES de agir
  Coleta(som, placar).pegarBateria();
}

TEST(Coleta, GuardaOsPontosQuandoARedeFalha) {
  NiceMock<SomMock> som;
  PlacarMock placar;
  EXPECT_CALL(placar, enviar(_)).WillOnce(Return(true)).WillOnce(Return(false));
  Coleta c(som, placar);
  c.pegarBateria();
  EXPECT_EQ(c.guardados(), 0);
  c.pegarBateria();                                       // a rede cai na segunda
  EXPECT_EQ(c.guardados(), 20);
}
```

```bash
g++ -std=c++23 testes.cpp -o testes -lgmock_main -lgmock -lgtest && ./testes
```

```text saída
[       OK ] Coleta.TocaOSomUmaVez (0 ms)
[       OK ] Coleta.GuardaOsPontosQuandoARedeFalha (0 ms)
[  PASSED  ] 2 tests.
```

Fazer a rede falhar **na segunda vez** seria um sofrimento com uma rede de verdade. Aqui é uma linha.

| Trecho | Leia assim |
| --- | --- |
| `MOCK_METHOD(tipo, nome, (parâmetros), (override))` | Crie um de mentira para esta função |
| `EXPECT_CALL(obj, f(x))` | Espero que chamem `f` com `x` |
| `.Times(1)` | Exatamente uma vez |
| `.WillOnce(Return(v))` | Na próxima, responda `v` |
| `_` | Qualquer valor |
| `NiceMock<...>` | Não reclame do que eu não combinei |

## Quando o combinado falha

Suponha que alguém chame o som duas vezes por engano. O relatório mostra o combinado e o que houve:

```text saída
falha.cpp:7: Failure
Mock function called more times than expected - returning directly.
    Function call: tocar(@0x… "bateria")
         Expected: to be called once
           Actual: called twice - over-saturated and active
```

*Over-saturated* quer dizer "passou do combinado".

## Mock ou fake?

Prefira o **fake** quando der. Compare as duas formas de conferir um inventário:

```cpp
// preso ao caminho: quebra se alguém trocar a ordem das chamadas
EXPECT_CALL(banco, abrir());
EXPECT_CALL(banco, gravar("espada", 1));
EXPECT_CALL(banco, fechar());

// preso ao resultado: vale para qualquer caminho certo
EXPECT_EQ(bancoDeMentira.itens["espada"], 1);
```

A primeira copia o código para dentro do teste. Reorganizar a classe sem mudar nada do que ela faz deixa tudo vermelho.

```ramos
Que dublê usar?
A resposta da peça muda o que meu código faz -> Stub
Importa o que ficou guardado nela -> Fake
Importa a chamada em si: um som, um e-mail, uma cobrança -> Mock
É uma conta rápida e sem surpresa -> Nenhum, use a de verdade
```

> [!atencao] O teste que só testa os mocks
>
> Se todas as peças são de mentira, o verde diz apenas que elas foram programadas por você. Tenha também alguns testes com as peças **reais** juntas, mesmo que mais lentos. É neles que aparece o servidor que devolve um texto onde você esperava um número.
