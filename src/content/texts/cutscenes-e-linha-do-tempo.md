> [!definicao]
>
> **Cutscene** é um trecho em que o jogo conta algo e a pessoa assiste. Por dentro, é uma **linha do tempo**: várias **trilhas**, uma embaixo da outra, lidas pelo mesmo relógio. Aos 2 segundos a câmera vira, aos 2,5 alguém fala, aos 4 a porta abre.

> [!analogia] Os fogos ensaiados
>
> Na virada do ano, os fogos parecem acontecer sozinhos. Na barraca da equipe há uma **folha com horários**: aos 10 segundos, os dourados; aos 15, os que assobiam; no fim, todos. A música, os fogos e a luz da ponte têm **colunas** separadas, e o relógio é um só. E há uma linha no rodapé: "se chover, acenda a ponte e encerre".

```animacao
fogos-ensaiados-cpp
```

## Dois tipos de trilha

| Tipo | Pergunta | Exemplo |
| --- | --- | --- |
| **Curva** | Quanto vale **agora**? | Posição da câmera, zoom, escurecer a tela |
| **Acionamento** | Passou por alguma marca? | Falar, abrir a porta, tocar som |

A primeira usa [quadros-chave](/conceitos/curvas-e-quadros-chave). A segunda é igual aos [eventos dentro da animação](/conceitos/eventos-dentro-da-animacao): confere o intervalo entre o instante anterior e o atual.

## O botão de pular

Aqui mora o defeito clássico. A cena mostra o Faísca recebendo a chave aos 4 segundos. A pessoa pula aos 2. Se o "recebe a chave" era uma marca da cena, a chave nunca chega, e a porta da fase não abre mais.

A solução: dividir as marcas em **importantes**, que mudam o mundo, e **enfeites**, que só se ouvem ou se veem. Ao pular, as importantes que faltam são **executadas na hora**, em ordem. Os enfeites são ignorados.

```cpp cena.h
#pragma once
#include <algorithm>
#include <functional>
#include <string>
#include <vector>

struct Chave { float t, v; };

struct Marca {
  float t;
  std::string nome;
  bool importante;                                   // muda o mundo? então não pode ser perdida
  std::function<void()> faz;
};

class Cena {
 public:
  Cena(float duracao, std::vector<Chave> camera, std::vector<Marca> marcas)
      : duracao_(duracao), camera_(std::move(camera)), marcas_(std::move(marcas)) {
    std::ranges::stable_sort(marcas_, {}, &Marca::t);
  }

  void passo(float dt) {
    t_ = std::min(t_ + dt, duracao_);
    while (proxima_ < marcas_.size() && marcas_[proxima_].t <= t_) marcas_[proxima_++].faz();
  }
  void pular() {
    for (; proxima_ < marcas_.size(); ++proxima_)
      if (marcas_[proxima_].importante) marcas_[proxima_].faz();
    t_ = duracao_;                                   // a câmera termina no lugar final
  }
  float camera() const {
    if (t_ <= camera_.front().t) return camera_.front().v;
    for (std::size_t i = 1; i < camera_.size(); ++i)
      if (t_ <= camera_[i].t) {
        float k = (t_ - camera_[i - 1].t) / (camera_[i].t - camera_[i - 1].t);
        k = k * k * (3 - 2 * k);                     // sai e chega devagar
        return camera_[i - 1].v + (camera_[i].v - camera_[i - 1].v) * k;
      }
    return camera_.back().v;
  }
  bool acabou() const { return t_ >= duracao_; }
  float tempo() const { return t_; }

 private:
  float duracao_, t_ = 0;
  std::vector<Chave> camera_;
  std::vector<Marca> marcas_;
  std::size_t proxima_ = 0;                          // a primeira marca ainda não feita
};
```

A mesma cena, assistida inteira e pulada aos 2 segundos:

```cpp main.cpp
#include <print>
#include "cena.h"

struct Mundo { bool temChave = false, portaAberta = false; };

void assistir(const char* titulo, float pularEm) {
  std::println("{}", titulo);
  Mundo m;
  float agora = 0;
  auto diz = [&](const char* s) { return [&agora, s] { std::println("  {:.1f} s  {}", agora, s); }; };
  Cena cena(6, {{0, 0}, {2, 100}, {4, 100}, {6, 40}},
            {{0.5f, "fala", false, diz("Tião: pegue, você vai precisar.")},
             {3, "som", false, diz("(som de chave)")},
             {3, "chave", true, [&] { m.temChave = true; diz("* recebeu a chave")(); }},
             {5, "porta", true, [&] { m.portaAberta = true; diz("* a porta abriu")(); }}});
  for (int q = 0; !cena.acabou(); ++q) {
    cena.passo(1 / 60.0f);
    agora = cena.tempo();
    if (q == 59) std::println("  {:.1f} s  câmera em {:.0f}", agora, cena.camera());
    if (agora >= pularEm) cena.pular();
  }
  std::println("  fim: chave={}, porta={}, câmera em {:.0f}", m.temChave, m.portaAberta, cena.camera());
}

int main() {
  assistir("inteira", 99);
  assistir("pulada aos 2 s", 2);
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
inteira
  0.5 s  Tião: pegue, você vai precisar.
  1.0 s  câmera em 50
  3.0 s  (som de chave)
  3.0 s  * recebeu a chave
  5.0 s  * a porta abriu
  fim: chave=true, porta=true, câmera em 40
pulada aos 2 s
  0.5 s  Tião: pegue, você vai precisar.
  1.0 s  câmera em 50
  2.0 s  * recebeu a chave
  2.0 s  * a porta abriu
  fim: chave=true, porta=true, câmera em 40
```

As duas linhas de "fim" são **iguais**. É esse o teste que toda cutscene deveria ter: assistir e pular levam ao mesmo mundo.

## Vídeo pronto ou cena ao vivo?

| | Vídeo gravado | Feita pelo jogo na hora |
| --- | --- | --- |
| Qualidade | A que você quiser | A do jogo |
| Tamanho no disco | Grande | Pequeno |
| Roupa que a pessoa escolheu | Não aparece | Aparece |
| Emenda com o jogo | Corte visível | Nenhuma |
| Mudar uma fala | Gravar de novo | Trocar o arquivo de som |

Hoje a maioria é feita na hora. As engines têm editores de linha do tempo: *Sequencer* na Unreal, *Timeline* na Unity e o `AnimationPlayer` na Godot.

## Respeito por quem assiste

- **Pular** sempre, com um toque segurado, para ninguém pular sem querer.
- **Pausar**: o telefone toca no meio da fala.
- **Legenda** ligada desde a primeira cena, com o [nome de quem fala](/conceitos/legendas-e-idiomas-em-jogos).
- **Avisar** antes de devolver o controle: a câmera volta ao lugar e a faixa preta sai.
- Nunca ponha um ponto de controle **antes** de uma cena longa que não pode ser pulada.

> [!nao] Enquanto isso, o jogo
>
> Ao começar a cena, congele inimigos, tire a entrada do jogador e guarde a música. Ao terminar, devolva tudo. Um único par de funções, `entrarEmCena` e `sairDeCena`, evita esquecer metade.

> [!atencao] Dois relógios
>
> Se a voz segue o áudio e a câmera segue os quadros, um engasgo os separa, e a boca fica fora da fala. Quando há fala longa, faça o **áudio** mandar: o tempo da cena é lido da posição do som.
