> [!definicao]
>
> A parte A **depende** da parte B quando A não compila, não roda ou não se entende sem B. Uma **interface** é uma lista de pedidos, sem dizer quem os atende. Pondo uma interface no meio, A passa a depender só dos pedidos, e B pode ser trocada.

> [!analogia] O mandril da furadeira
>
> A furadeira do seu Tião não foi feita para **uma** broca. Na ponta há um **mandril**, que aceita qualquer coisa com uma haste redonda: broca de madeira, de pedra, escova de aço. Quem desenhou a furadeira disse "**eu preciso de uma haste assim**". Os fabricantes de brocas é que seguiram. Se a broca fosse soldada, cada furo diferente pediria outra furadeira.

```animacao
mandril-da-furadeira-cpp
```

## A seta errada

As regras do jogo tocam um som quando Faísca pega uma bateria. Do jeito direto, `regras` inclui a biblioteca de áudio. A partir daí:

- o teste das regras precisa de placa de som;
- trocar a biblioteca de áudio mexe nas regras;
- quem só queria ler as regras precisa entender de áudio.

## Inverter

As regras **dizem o que precisam**, e mais nada:

```cpp regras.h
#pragma once
#include <string_view>

class Avisos {                                   // o mandril: definido por quem precisa
 public:
  virtual ~Avisos() = default;
  virtual void pegouBateria(int total) = 0;
};

class Partida {
 public:
  explicit Partida(Avisos& avisos) : avisos_(avisos) {}
  void pegar() { avisos_.pegouBateria(++baterias_); }

 private:
  Avisos& avisos_;
  int baterias_ = 0;
};
```

```cpp main.cpp
#include <print>
#include <vector>
#include "regras.h"

class SomDeVerdade : public Avisos {
 public:
  void pegouBateria(int total) override { std::println("(toca plim.wav) bateria {}", total); }
};

class Caderninho : public Avisos {               // para os testes
 public:
  void pegouBateria(int total) override { anotados.push_back(total); }
  std::vector<int> anotados;
};

int main() {
  SomDeVerdade som;
  Partida jogo(som);
  jogo.pegar();

  Caderninho caderno;
  Partida teste(caderno);
  teste.pegar();
  teste.pegar();
  std::println("o teste anotou {}", caderno.anotados);
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
(toca plim.wav) bateria 1
o teste anotou [1, 2]
```

Repare em quem mora onde. A interface `Avisos` está **com as regras**, e não com o som. É o módulo de som que inclui `regras.h`. A seta virou:

```text antes e depois
antes:   regras ──> som
depois:  regras <── som
```

O nome do método também conta uma história. `pegouBateria` é linguagem do jogo. Se fosse `tocar("plim.wav")`, as regras ainda saberiam de arquivos de som.

## Cortar includes

Cada `#include` no seu `.h` chega a todos os que incluem você. Se o `.h` só **menciona** um tipo, por ponteiro ou referência, dá para anunciar o nome sem trazer o arquivo:

```cpp inimigo.h
#pragma once

class Mapa;                                  // "existe uma classe com esse nome"

class Inimigo {
 public:
  void andar(const Mapa& mapa);              // aqui o nome é suficiente

 private:
  const Mapa* casa_ = nullptr;               // aqui também
};
```

O `inimigo.cpp` inclui `mapa.h`, porque lá o conteúdo é usado. Chama-se **declaração antecipada** (*forward declaration*). Ela **não** serve quando o compilador precisa do tamanho: um membro `Mapa casa_;`, uma herança ou um retorno por valor usado ali.

## O nó

`inimigo.h` inclui `mapa.h`, que inclui `inimigo.h`. O compilador se perde, e a mensagem é estranha: "não conheço `Inimigo`", em um arquivo que claramente o inclui. Formas de desatar:

```ramos
Os dois se conhecem. Por quê?
Um só guarda o endereço do outro -> Declaração antecipada
Um só quer avisar o outro -> Uma interface, ou eventos
Os dois usam o mesmo pedaço -> Tire esse pedaço para um terceiro arquivo
Um vive mexendo nas entranhas do outro -> Eles são uma coisa só. Junte
```

## Interface com virtual ou com template

| | Classe abstrata | [Concept](/conceitos/concepts-em-cpp) |
| --- | --- | --- |
| Escolhe o parceiro | Com o programa rodando | Na compilação |
| Custo da chamada | Uma [chamada virtual](/conceitos/a-vtable-como-a-chamada-virtual-acontece-em-cpp) | Nenhum |
| Corta os includes | Sim | Não, o código fica no `.h` |
| Boa para | Som, arquivo, rede, tela | Contas e contêineres |

Para as fronteiras entre módulos, prefira a classe abstrata. Essas chamadas acontecem dezenas de vezes por quadro, e o custo não aparece.

> [!atencao] Interface com uma implementação só
>
> Não crie `IInimigo`, `IMapa` e `IPlacar` por costume. Uma interface se justifica quando há **duas** coisas atrás dela, mesmo que a segunda seja a versão de teste. Sem isso, é mais um arquivo para abrir.
