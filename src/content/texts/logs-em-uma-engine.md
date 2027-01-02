> [!definicao]
>
> Um **log** é o diário que o jogo escreve enquanto roda: "abri a fase 3", "não achei o som `pulo.wav`". Ele existe para responder, **depois**, à pergunta "o que estava acontecendo?". Em uma engine, o log tem regras para não virar barulho nem atrasar o quadro.

> [!analogia] O diário de bordo
>
> O capitão anota no diário do navio: **hora, lugar, o que houve**. "14h20, mudei o rumo para desviar da tempestade." Não escreve "ainda estou no mar" a cada minuto. Se o navio tiver um problema, quem investiga lê as **últimas páginas** antes de qualquer outra coisa.

```animacao
diario-de-bordo-cpp
```

## Nível e categoria

| Nível | Quando usar | Exemplo |
| --- | --- | --- |
| Detalhe | Só para quem está depurando aquilo | "caminho recalculado em 14 passos" |
| Info | Um fato normal e raro | "fase 3 carregada em 1,2 s" |
| Aviso | Estranho, e o jogo se virou | "som não encontrado, usando o padrão" |
| Erro | Algo não funcionou | "não consegui gravar o save" |
| Fatal | Não dá para continuar | "sem memória de vídeo" |

A **categoria** é o assunto: `som`, `rede`, `save`. Com ela você liga o detalhe **só** da rede, e não afoga o resto.

## Um logger pequeno

Três ideias nele: um filtro barato, um destino e uma **lista circular** com as últimas linhas.

```cpp log.h
#pragma once
#include <array>
#include <cstdio>
#include <format>
#include <mutex>
#include <string>
#include <string_view>

enum class Nivel { Detalhe, Info, Aviso, Erro, Fatal };

class Log {
  static constexpr std::array nomes{"detalhe", "info", "aviso", "erro", "fatal"};
  std::array<std::string, 4> ultimas_;                     // em um jogo de verdade, umas 500
  std::size_t total_ = 0;
  std::mutex trava_;
 public:
  Nivel minimo = Nivel::Info;                              // o que vai para a tela e para o arquivo
  double agora = 0;                                        // o tempo do jogo, atualizado a cada quadro

  template <class... A>
  void escrever(Nivel n, std::string_view assunto, std::format_string<A...> f, A&&... a) {
    std::string linha = std::format("[{:8.3f}] {:<7} {}: {}", agora, nomes[std::size_t(n)], assunto,
                                    std::format(f, std::forward<A>(a)...));
    std::scoped_lock guarda(trava_);
    if (n >= minimo) std::puts(linha.c_str());
    ultimas_[total_++ % ultimas_.size()] = std::move(linha);   // guarda TUDO, até o detalhe
  }

  void despejar() {
    std::scoped_lock guarda(trava_);
    const std::size_t n = ultimas_.size();
    for (std::size_t i = total_ > n ? total_ - n : 0; i < total_; ++i) std::printf("  %s\n", ultimas_[i % n].c_str());
  }
};
```

```cpp jogo.cpp
#include "log.h"

int main() {
  Log log;
  log.agora = 0.016;
  log.escrever(Nivel::Info, "fase", "{} carregada, {} inimigos", "cozinha", 12);
  log.agora = 4.2;
  log.escrever(Nivel::Aviso, "som", "não achei {}, usando o padrão", "pulo.wav");
  for (int i = 1; i <= 5; ++i) {
    log.agora += 0.5;
    log.escrever(Nivel::Detalhe, "ia", "aspirador recalculou o caminho: {} passos", 10 + i);
  }
  log.escrever(Nivel::Erro, "save", "disco cheio, faltam {} KB", 48);
  std::puts("\n--- últimas linhas, com os detalhes:");
  log.despejar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

```text saída
[   0.016] info    fase: cozinha carregada, 12 inimigos
[   4.200] aviso   som: não achei pulo.wav, usando o padrão
[   6.700] erro    save: disco cheio, faltam 48 KB

--- últimas linhas, com os detalhes:
  [   5.700] detalhe ia: aspirador recalculou o caminho: 13 passos
  [   6.200] detalhe ia: aspirador recalculou o caminho: 14 passos
  [   6.700] detalhe ia: aspirador recalculou o caminho: 15 passos
  [   6.700] erro    save: disco cheio, faltam 48 KB
```

Na tela apareceram três linhas. Na hora do erro, a lista circular trouxe também os **detalhes** que o filtro tinha escondido. É o melhor dos dois mundos: silêncio no dia a dia, e contexto quando importa.

O `std::format_string` confere os `{}` na **compilação**. Um parâmetro a menos nem compila.

## Não atrasar o quadro

Gravar no disco pode levar milissegundos, e um quadro inteiro tem 16. Duas medidas resolvem:

- **Outra thread grava.** O jogo só põe a linha em uma fila.
- **Não montar o texto à toa.** Se o nível está desligado e a lista circular não precisa dele, teste antes de formatar. Dentro de um laço de mil inimigos isso pesa.

Na queda, a fila pode se perder. Por isso os níveis Erro e Fatal mandam gravar **na hora**.

## Mil linhas iguais

Um erro dentro do laço do jogo escreve sessenta vezes por segundo, e em dez minutos o arquivo tem 36 mil linhas da mesma coisa. Dê a esse tipo de mensagem um freio: escreva a primeira, conte as outras e, depois de um tempo, diga "repetida 840 vezes".

## O arquivo

| Cuidado | Por quê |
| --- | --- |
| Na pasta do usuário, não na do jogo | [A do jogo pode ser só de leitura](/conceitos/caminhos-pastas-do-usuario-e-idiomas) |
| Um arquivo por partida, guardando os cinco últimos | O da queda não pode ser apagado ao abrir de novo |
| Tamanho máximo | Um log de 10 GB já encheu o disco de muita gente |
| Primeiras linhas: versão, sistema, placa de vídeo | São as perguntas do suporte |
| Sem nome, e-mail, senha ou conversa | O jogador vai mandar esse arquivo para estranhos |

O nome da conta do Windows aparece dentro dos caminhos. Troque a pasta do usuário por `~` antes de escrever.

## Pronto para usar

A **spdlog** faz tudo isso: níveis, vários destinos, arquivos rotativos, outra thread e a lista circular, que ela chama de *backtrace*. Na Unreal, é a macro `UE_LOG(LogSom, Warning, TEXT("..."))`, com categorias próprias e filtro pelo console.

## Uma boa linha

| Ruim | Boa |
| --- | --- |
| `erro!` | `save: não gravei slot 2: sem espaço, faltam 48 KB` |
| `aqui 3` | (apague antes de entregar) |
| `x = 41.2` | `fisica: Faísca fora do mapa em (41,2, -900)` |

Quem vai ler não é você hoje. É você daqui a seis meses, ou um colega, sem o código aberto.

> [!atencao] Log no lugar do conserto
>
> "Aviso: ponteiro nulo, ignorando" aparece quatro mil vezes por partida, e todos aprenderam a pular essas linhas. No meio delas está o aviso novo, que importava. Trate um aviso repetido como defeito: conserte ou rebaixe.
