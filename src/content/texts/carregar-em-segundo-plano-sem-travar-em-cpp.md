> [!definicao]
>
> **Carregar em segundo plano** é deixar outra thread ler os arquivos enquanto o jogo continua desenhando. A cada quadro, a thread principal pergunta se algo ficou pronto e recolhe. A tela nunca para.

> [!analogia] A troca de cenário
>
> No teatro, entre um ato e outro, a cortina fecha e um ator conta uma piada **na frente** dela. **Atrás**, a equipe troca a floresta pelo castelo. O público não vê ninguém carregando árvore, e também não fica olhando um palco vazio. Quando o castelo está de pé, alguém dá o sinal, e a cortina abre.

```animacao
troca-de-cenario-cpp
```

## O carregador

Ele recebe nomes, lê em outra thread e deixa os resultados em uma lista para recolher:

```cpp carregador.h
#pragma once
#include <atomic>
#include <fstream>
#include <iterator>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

struct Arquivo { std::string nome; std::vector<char> bytes; bool deuCerto = false; };

class Carregador {
 public:
  explicit Carregador(std::vector<std::string> nomes) : total_(int(nomes.size())),
    thread_([this, nomes = std::move(nomes)](std::stop_token fim) {
      for (const auto& nome : nomes) {
        if (fim.stop_requested()) return;                   // a pessoa desistiu da fase
        Arquivo a{nome, {}, false};
        if (std::ifstream f(nome, std::ios::binary); f) {
          a.bytes.assign(std::istreambuf_iterator<char>(f), {});
          a.deuCerto = true;
        }
        { std::scoped_lock l(m_); prontos_.push_back(std::move(a)); }
        ++lidos_;
      }
    }) {}

  float progresso() const { return float(lidos_) / total_; }
  bool acabou() const { return recolhidos_ == total_; }

  // Chamada pela thread principal, uma vez por quadro. Nunca espera o disco.
  std::vector<Arquivo> recolher() {
    std::vector<Arquivo> v;
    { std::scoped_lock l(m_); v.swap(prontos_); }
    recolhidos_ += int(v.size());
    return v;
  }

 private:
  const int total_;
  int recolhidos_ = 0;
  std::atomic<int> lidos_ = 0;
  std::mutex m_;
  std::vector<Arquivo> prontos_;
  std::jthread thread_;                                     // por último: para primeiro
};
```

O disco é lido **sem** a chave na mão. Ela protege só a entrega, que dura um instante.

## No jogo

```cpp jogo.cpp
#include <chrono>
#include <print>
#include "carregador.h"
using namespace std::chrono_literals;

int main() {
  Carregador c({"dados/sala1.dat", "dados/sala2.dat", "dados/sala3.dat",
                "dados/sala4.dat", "dados/sala5.dat", "dados/sumiu.dat"});
  int quadros = 0;
  double pior = 0;
  std::size_t bytes = 0;
  while (!c.acabou()) {
    auto inicio = std::chrono::steady_clock::now();
    for (auto& a : c.recolher()) {
      if (!a.deuCerto) { std::println("faltou {}: uso o padrão", a.nome); continue; }
      bytes += a.bytes.size();                              // aqui iria a textura para a placa
    }
    // ... desenhar a tela de carregamento, com c.progresso()
    pior = std::max(pior, std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - inicio).count());
    std::this_thread::sleep_for(5ms);                       // o resto do quadro
    ++quadros;
  }
  std::println("{} MB, progresso {:.0f}%", bytes / 1'000'000, c.progresso() * 100);
  std::println("desenhou mais de 5 quadros enquanto lia? {}", quadros > 5);
  std::println("algum quadro passou de 16 ms? {}", pior > 16);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

```text saída
faltou dados/sumiu.dat: uso o padrão
150 MB, progresso 100%
desenhou mais de 5 quadros enquanto lia? true
algum quadro passou de 16 ms? false
```

Cento e cinquenta megabytes lidos, com a tela viva o tempo todo. O arquivo que faltava não derrubou nada: virou um aviso, e o jogo usaria uma imagem padrão.

## O que pode sair da thread principal

| Etapa | Onde |
| --- | --- |
| Ler o arquivo | Segundo plano |
| Descompactar a imagem ou o som | Segundo plano |
| Montar a malha, o mapa, a navegação | Segundo plano |
| Mandar a textura para a placa, com OpenGL ou raylib | [Principal](/conceitos/a-thread-do-jogo-e-a-thread-de-desenho) |
| Pôr o objeto no mundo | Principal, entre um quadro e outro |

Na raylib, isso corresponde a duas funções: `LoadImage`, que lê e pode ir para a outra thread, e `LoadTextureFromImage`, que fala com a placa e fica.

## Três cuidados

**Recolha com prazo.** Se cinco texturas enormes ficam prontas juntas, mandar todas no mesmo quadro trava do mesmo jeito. Mande uma ou duas por quadro, com um [limite de tempo](/conceitos/orcamento-de-tempo-por-quadro-em-cpp).

**Permita desistir.** Quem aperta "voltar ao menu" não quer esperar. O `stop_token` conferido entre os arquivos cuida disso, e o destrutor do carregador também.

**Um carregador só dá conta do disco.** Dez threads lendo ao mesmo tempo raramente ajudam, e em discos de prato atrapalham. Para **descompactar**, aí sim, divida com a [equipe](/conceitos/pool-de-threads-em-cpp).

Carregar por proximidade, com prioridade e descarte, é o passo seguinte, em [Carregamento assíncrono](/conceitos/carregamento-assincrono-em-jogos).

> [!nao] Para um arquivo só
>
> Um [`std::async`](/conceitos/futures-promises-e-async-em-cpp) com `wait_for(0ms)` a cada quadro resolve em duas linhas.

> [!atencao] Use um substituto enquanto não chega
>
> O jogo vai querer desenhar a sala antes de ela estar pronta. Tenha sempre o que mostrar: uma textura cinza, um modelo de baixa qualidade, uma porta que demora a abrir. Muito corredor comprido de jogo famoso é uma tela de carregamento disfarçada.
