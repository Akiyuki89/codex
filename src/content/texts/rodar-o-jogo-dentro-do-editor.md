> [!definicao]
>
> **Rodar o jogo dentro do editor** é testar a fase sem sair da ferramenta. O segredo é que o jogo roda em uma **cópia** da cena. Portas abertas, baterias pegas e inimigos mortos acontecem na cópia. Ao parar, volta a aparecer a original.

> [!analogia] O ensaio geral
>
> No ensaio, os atores quebram o vaso, sujam o tapete e comem o bolo. Mas é o vaso **de ensaio** e o bolo de mentira. Quando o diretor diz "parou", o contrarregra põe tudo de volta no lugar marcado. Na estreia, o cenário está novo. Se o diretor gostou da cadeira mais à esquerda, ele **anota**, porque a arrumação vai desfazê-la.

```animacao
ensaio-geral-cpp
```

## Três estados

| Estado | Quem se mexe | O que se edita |
| --- | --- | --- |
| Editando | Ninguém | A cena original, com desfazer |
| Jogando | Tudo | A cópia; some ao parar |
| Pausado | Só ao pedir "um quadro" | A cópia |

## O coração

Se a cena é um **valor**, sem ponteiros para fora, copiá-la é uma atribuição. Se não é, use o caminho que você já tem: [salvar na memória](/conceitos/o-que-e-serializacao) e abrir de novo.

```cpp tocador.h
#pragma once
#include <format>
#include <optional>
#include <string>
#include <vector>

struct Objeto { int id = 0; std::string nome; float x = 0, velocidade = 0; bool operator==(const Objeto&) const = default; };
struct Cena { std::vector<Objeto> objetos; double tempo = 0; bool operator==(const Cena&) const = default; };

inline void atualizar(Cena& c, double dt) {                  // a mesma regra do jogo de verdade
  c.tempo += dt;
  for (auto& o : c.objetos) o.x += o.velocidade * float(dt);
  std::erase_if(c.objetos, [](const Objeto& o) { return o.x > 100; });        // caiu da mesa
}

class Tocador {
  Cena& original;
  std::optional<Cena> copia;
  bool pausado = false;
public:
  explicit Tocador(Cena& c) : original(c) {}
  bool jogando() const { return copia.has_value(); }
  Cena& visivel() { return copia ? *copia : original; }      // o que os painéis mostram

  void jogar() { if (!copia) { copia = original; pausado = false; } }
  void parar() { copia.reset(); }
  void pausar(bool p) { pausado = p; }
  void quadro(double dt) { if (copia && !pausado) atualizar(*copia, dt); }
  void umPasso(double dt) { if (copia && pausado) atualizar(*copia, dt); }

  // Traz para a original um valor acertado durante o jogo.
  bool manter(int id, float Objeto::*campo) {
    if (!copia) return false;
    for (const auto& c : copia->objetos)
      for (auto& o : original.objetos)
        if (c.id == id && o.id == id) { o.*campo = c.*campo; return true; }
    return false;                                            // ele morreu durante o teste
  }
};
```

`visivel` é a função que os painéis usam. Hierarquia, inspetor e visão da cena não sabem qual das duas estão mostrando.

```cpp testar.cpp
#include <print>
#include "tocador.h"

int main() {
  Cena cozinha{{{1, "Faisca", 10, 30}, {2, "bolinha", 95, 40}}};
  const Cena antes = cozinha;
  Tocador t(cozinha);
  auto ver = [&](const char* titulo) {
    std::print("{:<22}{:<9}", titulo, t.jogando() ? "jogando" : "editando");
    for (const auto& o : t.visivel().objetos) std::print(" {} x={:.1f}", o.nome, o.x);
    std::println("");
  };
  const double dt = 1 / 60.0;
  ver("antes");
  t.jogar();
  for (int i = 0; i < 30; ++i) t.quadro(dt);
  ver("meio segundo depois");
  t.pausar(true);
  for (int i = 0; i < 100; ++i) t.quadro(dt);
  ver("pausado");
  t.umPasso(dt);
  ver("um quadro");

  t.visivel().objetos[0].velocidade = 45;                    // acertei a velocidade jogando
  std::println("manter a velocidade do Faisca: {}", t.manter(1, &Objeto::velocidade));
  std::println("manter a da bolinha: {}", t.manter(2, &Objeto::velocidade));
  t.parar();
  ver("parei");
  std::println("original mudou? {} (Faisca com velocidade {})", cozinha != antes ? "só o que mandei" : "não", cozinha.objetos[0].velocidade);
}
```

```bash
g++ -std=c++23 -Wall -Wextra testar.cpp -o testar && ./testar
```

```text saída
antes                 editando  Faisca x=10.0 bolinha x=95.0
meio segundo depois   jogando   Faisca x=25.0
pausado               jogando   Faisca x=25.0
um quadro             jogando   Faisca x=25.5
manter a velocidade do Faisca: true
manter a da bolinha: false
parei                 editando  Faisca x=10.0 bolinha x=95.0
original mudou? só o que mandei (Faisca com velocidade 45)
```

A bolinha caiu da mesa no teste, e voltou ao parar. O Faísca voltou ao começo **com a velocidade nova**, porque alguém pediu para mantê-la.

Sem esse botão, acontece a cena mais triste de quem usa editores: meia hora ajustando números com o jogo rodando, um clique em "parar", e tudo volta. Pinte a borda da janela de outra cor enquanto joga, para ninguém esquecer.

## Jogar a partir daqui

Testar a última sala não pode exigir atravessar as outras nove. "Jogar daqui" põe o Faísca na posição da câmera e dá a ele o que teria naquele ponto: três baterias, a chave azul. Guarde esses **começos de teste** junto da fase, cada um com um nome.

## O que vaza da cópia

| Vaza | Por quê | Conserto |
| --- | --- | --- |
| Variável global ou `static` | Não faz parte da cena | Ponha no estado do jogo, ou zere ao jogar |
| Som que continua tocando | Mora no sistema de áudio | Ao parar, silencie tudo |
| Save do jogador | O teste gravou no arquivo de verdade | Outra pasta de save durante o teste |
| Textura alterada | Todos dividem a mesma | Copie antes de alterar |
| Janela sem o mouse | O jogo prendeu o cursor | Solte ao pausar e ao parar |

O primeiro é o mais comum. O teste passa na primeira vez e falha na segunda, porque o contador de baterias começou em 3. Compare com uma partida limpa de tempos em tempos.

> [!nao] Mesmo processo ou outro?
>
> Rodar junto com o editor abre na hora, e um erro do jogo derruba os dois. Rodar em um processo separado demora mais e protege o trabalho. Godot roda o jogo em outro processo; Unity e Unreal, por padrão, no mesmo. Salve a cena **antes** de jogar.

> [!atencao] No editor funciona
>
> O editor tem tudo carregado, e o jogo entregue, não. Ele também usa caminhos e opções que o jogador não terá. Toda semana, monte a versão final e jogue por ela.
