> [!definicao]
>
> No **carregamento assíncrono**, o jogo **pede** uma peça e segue desenhando. Outra thread lê do disco e prepara. Quando fica pronta, o quadro a recebe em porções pequenas. Até lá, aparece um substituto.

> [!analogia] A esteira de bagagem
>
> No aeroporto, você não entra no avião para buscar a mala. Espera na esteira, conversa, toma água. As malas com etiqueta de **prioridade** saem primeiro. Chegam uma por uma, porque a esteira tem uma boca só. E quem desistiu de viajar tira a mala da lista antes de ela ser carregada.

```animacao
esteira-de-bagagem-cpp
```

## O que já sabemos

O artigo [Carregar em segundo plano](/conceitos/carregar-em-segundo-plano-sem-travar-em-cpp) mostrou a thread que lê enquanto o jogo roda. Aqui organizamos **centenas** de pedidos: quem vai primeiro, quanto cabe por quadro, quem deve ser esquecido.

## A vida de um pedido

**Do pedido à tela**

```fluxo
Na fila | Espera a vez, por prioridade
Lendo | Outra thread lê o disco e descomprime
Lido | Os bytes estão na memória, esperando o quadro
Pronto | O quadro mandou para a placa de vídeo
```

A última etapa é do quadro porque, na OpenGL e em bibliotecas como a raylib, só a thread do desenho fala com a placa. Se vinte texturas chegarem juntas e o quadro aceitar todas, ele engasga. Daí o **teto por quadro**.

```cpp carregador.h
#pragma once
#include <algorithm>
#include <condition_variable>
#include <functional>
#include <map>
#include <mutex>
#include <optional>
#include <string>
#include <thread>
#include <vector>

enum class Estado { naFila, lendo, lido, pronto, falhou, cancelado };

class Carregador {
public:
  using Ler = std::function<std::optional<std::string>(const std::string&)>;
  explicit Carregador(Ler l) : ler(std::move(l)) {}

  void pedir(const std::string& nome, float distancia) {       // menor distância, mais cedo
    std::lock_guard trava(m);
    auto [it, novo] = itens.try_emplace(nome);
    if (!novo && it->second.estado != Estado::cancelado) { it->second.distancia = distancia; return; }
    it->second = {Estado::naFila, distancia, {}};
    acordar.notify_one();
  }
  void cancelar(const std::string& nome) {
    std::lock_guard trava(m);
    if (auto it = itens.find(nome); it != itens.end() && it->second.estado == Estado::naFila) it->second.estado = Estado::cancelado;
  }
  void comecar() { operario = std::jthread([this](std::stop_token s) { trabalhar(s); }); }

  // Chame uma vez por quadro: entrega até "teto" bytes para quem desenha.
  template <class F> void entregar(std::size_t teto, F f) {
    std::size_t gasto = 0;
    while (gasto < teto) {
      std::string nome, dados;
      {
        std::lock_guard trava(m);
        if (lidos.empty()) return;
        nome = lidos.front();
        lidos.erase(lidos.begin());
        dados = std::move(itens[nome].dados);
        itens[nome].estado = Estado::pronto;
      }
      gasto += dados.size();
      f(nome, dados);                                          // fora da trava
    }
  }
  Estado estado(const std::string& nome) { std::lock_guard trava(m); return itens.at(nome).estado; }

private:
  struct Item { Estado estado = Estado::naFila; float distancia = 0; std::string dados; };

  void trabalhar(std::stop_token s) {
    std::unique_lock trava(m);
    while (!s.stop_requested()) {
      auto melhor = itens.end();
      for (auto it = itens.begin(); it != itens.end(); ++it)
        if (it->second.estado == Estado::naFila && (melhor == itens.end() || it->second.distancia < melhor->second.distancia)) melhor = it;
      if (melhor == itens.end()) { acordar.wait_for(trava, s, std::chrono::milliseconds(50), [] { return false; }); continue; }

      melhor->second.estado = Estado::lendo;
      std::string nome = melhor->first;
      trava.unlock();
      auto dados = ler(nome);                                  // a parte lenta, sem segurar ninguém
      trava.lock();
      Item& i = itens[nome];
      i.estado = dados ? Estado::lido : Estado::falhou;
      if (dados) { i.dados = std::move(*dados); lidos.push_back(nome); }
    }
  }

  Ler ler;
  std::mutex m;
  std::condition_variable_any acordar;
  std::map<std::string, Item> itens;
  std::vector<std::string> lidos;
  std::jthread operario;                                       // por último: para antes dos outros
};
```

Repare que a prioridade é decidida **na hora de pegar o próximo**, e não na hora de pedir. Se o Faísca correr para o outro lado, chamar `pedir` de novo com a distância nova já muda a ordem.

```cpp corredor.cpp
#include <chrono>
#include <print>
#include "carregador.h"
using namespace std::chrono_literals;

int main() {
  Carregador c([](const std::string& nome) -> std::optional<std::string> {
    std::this_thread::sleep_for(25ms);                         // um disco lento
    if (nome == "quadro") return std::nullopt;                 // arquivo que não existe
    return std::string(600'000, 'x');
  });
  c.pedir("telhado", 90);
  c.pedir("fogao", 5);
  c.pedir("porta", 12);
  c.pedir("quadro", 20);
  c.pedir("geladeira", 8);
  c.pedir("telhado", 3);                                       // o Faísca subiu: agora está perto
  c.pedir("porao", 70);
  c.cancelar("porao");                                         // e o porão ficou para trás
  c.comecar();

  double pior = 0;
  int quadros = 0;
  for (; quadros < 20; ++quadros) {
    auto t = std::chrono::steady_clock::now();
    int chegaram = 0;
    c.entregar(1'000'000, [&](const std::string& nome, const std::string&) { ++chegaram; std::println("chegou: {}", nome); });
    pior = std::max(pior, std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t).count());
    std::this_thread::sleep_for(16ms);
  }
  std::println("quadro: {}", c.estado("quadro") == Estado::falhou ? "falhou, usar o substituto" : "?");
  std::println("porão: {}", c.estado("porao") == Estado::cancelado ? "nem foi lido" : "?");
  std::println("maior parada em um quadro: {}", pior < 5 ? "menos de 5 ms" : "mais de 5 ms");
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra corredor.cpp -o corredor && ./corredor
```

```text saída
chegou: telhado
chegou: fogao
chegou: geladeira
chegou: porta
quadro: falhou, usar o substituto
porão: nem foi lido
maior parada em um quadro: menos de 5 ms
```

O telhado foi pedido primeiro com distância 90 e acabou **na frente** de todos, porque o Faísca chegou perto. O porão foi cancelado a tempo. A leitura de 25 ms não parou nenhum quadro.

## O que mostrar enquanto isso

| Situação | Saída |
| --- | --- |
| Textura que falta | A versão pequena, que fica sempre na memória |
| Modelo distante | A versão simples ([LOD](/conceitos/culling-e-nivel-de-detalhe-lod)) ou nada, com neblina |
| Sala inteira | Uma porta que demora a abrir, um corredor, um elevador |
| Começo da fase | Tela de carregamento, com barra honesta |

Para a barra, conte **bytes**, e não arquivos: cem ícones e uma música gigante não valem o mesmo. E deixe a barra andar sempre para a frente.

Pedir antes é melhor que disfarçar depois. Um gatilho no meio do corredor pede a próxima sala uns segundos antes de o jogador alcançar a porta.

> [!nao] Disco moderno
>
> Um SSD responde melhor a muitos pedidos ao mesmo tempo do que a um por vez. Duas a quatro threads de leitura já ajudam. No Windows e nos consoles há caminhos próprios, como o DirectStorage, que levam dados comprimidos para a placa de vídeo.

> [!atencao] Apagar quem ainda está lendo
>
> Se o objeto que pediu morrer antes de a peça chegar, o retorno não pode tocar nele. Entregue pelo nome ou pelo handle, e deixe quem recebe conferir se ainda existe.
