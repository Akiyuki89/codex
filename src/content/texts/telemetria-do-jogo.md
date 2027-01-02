> [!definicao]
>
> **Telemetria** é o envio automático de pequenos fatos sobre as partidas: "começou a fase 3", "morreu no ponto tal", "a média foi de 42 quadros por segundo". Somados, milhares deles mostram o que nenhum testador veria sozinho.

> [!analogia] O contador na porta do museu
>
> Na porta de cada sala há um **contador de botão**. O porteiro aperta a cada pessoa que entra. Ele não pergunta nome. No fim do mês, a direção descobre que quase ninguém chega à **sala 4**. Vai até lá e vê: a placa está atrás de uma planta. O número mostrou onde olhar; a planta, quem viu foi gente.

```animacao
contador-do-museu-cpp
```

## Comece pela pergunta

| Pergunta | Evento | Campos |
| --- | --- | --- |
| Em que fase desistem? | `fase_comecou`, `fase_acabou` | fase, resultado, tempo |
| Onde se morre? | `morte` | fase, posição, causa |
| Está lento para quem? | `desempenho` | fase, pior 1%, nível gráfico |
| Usam o dash? | `habilidade_usada` | qual, quantas vezes na fase |

Se você não sabe o que faria com a resposta, **não recolha**. Dado guardado custa, pesa e é responsabilidade sua.

## Enviar sem atrapalhar

```cpp telemetria.h
#pragma once
#include <nlohmann/json.hpp>
#include <fstream>
#include <string>
#include <vector>

class Telemetria {
  std::vector<nlohmann::json> fila_;
  std::ofstream saida_;                          // no jogo de verdade: uma thread que envia pela rede
  std::string sessao_;
  bool permitida_;
 public:
  Telemetria(const std::string& arquivo, std::string sessao, bool permitida)
      : saida_(arquivo, std::ios::app), sessao_(std::move(sessao)), permitida_(permitida) {}
  ~Telemetria() { enviar(); }

  void evento(const std::string& nome, nlohmann::json campos) {
    if (!permitida_) return;                     // a pessoa disse não: nada é guardado
    campos["evento"] = nome;
    campos["sessao"] = sessao_;
    campos["versao"] = "1.0.1";
    fila_.push_back(std::move(campos));
    if (fila_.size() >= 20) enviar();            // de vinte em vinte
  }
  void enviar() {
    for (auto& e : fila_) saida_ << e.dump() << '\n';
    fila_.clear();
  }
};
```

A `sessao` é um número sorteado a cada partida. Não é a conta nem o computador: serve para ligar o começo de uma fase ao fim dela, e mais nada.

Em rede de verdade, três cuidados. **Falhou, tanto faz**: o jogo nunca espera nem trava por causa disso. **Sem rede**, guarde um pouco e descarte o excesso. **Comprimir** antes de enviar economiza muito, porque os textos se repetem.

## Ler os números

Aqui, duzentas partidas simuladas, com chances que eu escolhi, para ver o formato do resultado:

```cpp simular.cpp
#include <random>
#include "telemetria.h"

int main() {
  std::remove("eventos.jsonl");
  std::mt19937 sorte(2027);
  const int chance[] = {95, 90, 55, 88, 85};                      // de passar em cada fase, em %
  for (int p = 0; p < 200; ++p) {
    Telemetria t("eventos.jsonl", std::to_string(sorte()), p % 10 != 0);   // 1 em 10 não permitiu
    for (int fase = 1; fase <= 5; ++fase) {
      t.evento("fase_comecou", {{"fase", fase}});
      const bool passou = int(sorte() % 100) < chance[fase - 1];
      if (!passou) {
        const int x = fase == 3 && sorte() % 10 < 7 ? 640 : int(sorte() % 1000);
        t.evento("morte", {{"fase", fase}, {"x", x}});
        break;                                                     // desistiu aqui
      }
    }
  }
}
```

```cpp analisar.cpp
#include <nlohmann/json.hpp>
#include <fstream>
#include <map>
#include <print>
#include <string>

int main() {
  std::ifstream f("eventos.jsonl");
  std::map<int, int> comecou, morreu, onde;
  for (std::string linha; std::getline(f, linha);) {
    const auto e = nlohmann::json::parse(linha);
    const int fase = e["fase"];
    if (e["evento"] == "fase_comecou") ++comecou[fase];
    if (e["evento"] == "morte") { ++morreu[fase]; if (fase == 3) ++onde[int(e["x"]) / 100]; }
  }
  for (auto [fase, n] : comecou)
    std::println("fase {}: {:>3} começaram, {:>2} pararam ({:>2.0f}%) {}", fase, n, morreu[fase], 100.0 * morreu[fase] / n,
                 std::string(std::size_t(morreu[fase] / 2), '#'));
  std::println("\nfase 3, por trecho de 100 pontos:");
  for (int t = 0; t < 10; ++t) std::println("{:>3}: {}", t * 100, std::string(std::size_t(onde[t]), '#'));
}
```

```bash
g++ -std=c++23 simular.cpp -o simular && ./simular && head -2 eventos.jsonl
g++ -std=c++23 analisar.cpp -o analisar && ./analisar
```

```text saída
{"evento":"fase_comecou","fase":1,"sessao":"2279635003","versao":"1.0.1"}
{"evento":"fase_comecou","fase":2,"sessao":"2279635003","versao":"1.0.1"}
fase 1: 180 começaram,  9 pararam ( 5%) ####
fase 2: 171 começaram, 13 pararam ( 8%) ######
fase 3: 158 começaram, 63 pararam (40%) ###############################
fase 4:  95 começaram,  8 pararam ( 8%) ####
fase 5:  87 começaram, 10 pararam (11%) #####

fase 3, por trecho de 100 pontos:
  0: ###
100: ###
200: ##
300: #
400: ###
500: ####
600: ######################################
700: ###
800: ###
900: ###
```

O primeiro gráfico se chama **funil**: mostra a fase onde a fila encolhe. O segundo é um **mapa de calor** de uma dimensão: aponta o trecho. O jogo agora diz "fase 3, perto do ponto 640". Falta alguém jogar ali e descobrir **por quê**.

## O número não explica

Muita gente morre no ponto 640. Pode ser o pulo difícil demais, a plataforma escondida atrás do placar, ou o trecho mais divertido do jogo, que todos repetem. Veja uma pessoa jogar e pergunte. O caminho do número à mudança está em [Balanceamento guiado por dados](/conceitos/balanceamento-guiado-por-dados).

Cuidado também com quem aparece. Quem desistiu na abertura não gera dado da fase 3. Quem recusou a telemetria não aparece em lugar nenhum.

## Respeito é parte do projeto

- **Peça**, com uma frase clara, e deixe desligar no menu. O jogo funciona igual.
- **Não recolha** nome, e-mail, conversa, localização nem lista de programas.
- **Apague** os eventos velhos. Guarde os totais.
- **Crianças** têm proteção maior, no Brasil e fora.
- **Escreva** o que é recolhido, em português claro, na página do jogo.

As regras da lei brasileira estão em [Dados dos jogadores e LGPD](/conceitos/dados-dos-jogadores-e-lgpd).

## Serviços prontos

Unity, Unreal e vários serviços oferecem isso pronto, com painéis. Antes de ligar um, leia **o que ele recolhe sozinho**: a responsabilidade diante do jogador é sua. Para um jogo pequeno, um servidor que recebe linhas de JSON e uma planilha já respondem às primeiras perguntas.

> [!atencao] Enfeitar o painel
>
> Quarenta gráficos coloridos, e nenhuma decisão mudou por causa deles. Escolha **três** números que fariam você mexer no jogo, olhe toda semana e apague o resto. Tempo total de jogo sobe também quando a pessoa está perdida.
