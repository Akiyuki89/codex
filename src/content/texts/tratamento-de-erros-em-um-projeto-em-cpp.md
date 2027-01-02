> [!definicao]
>
> Uma **política de erros** é o combinado da equipe sobre o que fazer quando algo dá errado: que ferramenta usar em cada caso e em que ponto do programa o problema é resolvido. Sem ela, cada arquivo inventa a sua, e metade dos erros some no caminho.

> [!analogia] As pulseiras do pronto-socorro
>
> No pronto-socorro, quem chega recebe uma **pulseira colorida**. Verde: espere, tome um copo d'água. Amarela: um médico decide. Vermelha: **para tudo**. Ninguém chama o cirurgião por um espirro, e ninguém manda esperar quem está desacordado. O que salva não é tratar tudo como grave; é **separar na porta**.

```animacao
pulseiras-do-pronto-socorro-cpp
```

## Três cores

| Cor | O que é | Exemplo | Ferramenta |
| --- | --- | --- | --- |
| Vermelha | Defeito no código. Não deveria existir | Índice negativo, ponteiro nulo onde é proibido | [`assert`](/conceitos/asserts-e-static-assert-em-cpp) |
| Amarela | O mundo falhou, e dá para reagir | Arquivo sumiu, rede caiu, save estragado | `std::expected` |
| Verde | Resposta comum, que nem é erro | Não há inimigo por perto | `std::optional` |

E há o caso extremo, em que o programa **não tem como seguir**: sem placa de vídeo, sem memória. Aí uma [exceção](/conceitos/excecoes-e-noexcept-em-cpp) lançada no começo e pega no `main`, com uma mensagem clara, resolve.

## O erro com motivo

O [`std::expected`](/conceitos/optional-variant-e-expected-em-cpp) traz o valor **ou** o erro. Para o projeto, defina um tipo de erro só, com o que ajuda quem vai ler:

```cpp erro.h
#pragma once
#include <expected>
#include <format>
#include <string>

enum class Motivo { ArquivoNaoExiste, FormatoInvalido };

struct Erro {
  Motivo motivo;                       // para o programa decidir
  std::string detalhe;                 // para a pessoa entender
  Erro em(std::string onde) && { detalhe = std::format("{}: {}", onde, detalhe); return std::move(*this); }
};

template <class T>
using Resultado = std::expected<T, Erro>;
```

```cpp fase.cpp
#include <charconv>
#include <fstream>
#include <print>
#include "erro.h"

Resultado<std::string> lerTexto(const std::string& nome) {
  std::ifstream f(nome);
  if (!f) return std::unexpected(Erro{Motivo::ArquivoNaoExiste, nome});
  return std::string(std::istreambuf_iterator<char>(f), {});
}

Resultado<int> lerNumero(const std::string& t) {
  int n = 0;
  if (auto [p, e] = std::from_chars(t.data(), t.data() + t.size(), n); e != std::errc{})
    return std::unexpected(Erro{Motivo::FormatoInvalido, std::format("esperava um número, veio '{}'", t)});
  return n;
}

Resultado<int> inimigosDaFase(int fase) {
  return lerTexto(std::format("fase{}.txt", fase))
      .and_then(lerNumero)                                                       // só segue se deu certo
      .transform_error([&](Erro e) { return std::move(e).em(std::format("fase {}", fase)); });
}

int main() {
  std::ofstream("fase1.txt") << "12";
  std::ofstream("fase2.txt") << "doze";
  for (int f : {1, 2, 3}) {
    auto r = inimigosDaFase(f);
    if (r) { std::println("fase {}: {} inimigos", f, *r); continue; }
    std::println("aviso: {}", r.error().detalhe);
    if (r.error().motivo == Motivo::ArquivoNaoExiste) std::println("  fim do jogo: não há mais fases");
    else std::println("  uso a quantidade padrão");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra fase.cpp -o fase && ./fase
```

```text saída
fase 1: 12 inimigos
aviso: fase 2: esperava um número, veio 'doze'
  uso a quantidade padrão
aviso: fase 3: fase3.txt
  fim do jogo: não há mais fases
```

Note a divisão de papéis. `lerNumero` só sabe que o texto não é número. `inimigosDaFase` acrescenta **em que fase** foi. E quem chamou **decide**: usa o padrão ou encerra. Uma mensagem como "esperava um número" sem o nome da fase faria alguém perder uma tarde.

## Quem decide

**O caminho do erro**

```fluxo
Quem percebe | Devolve o motivo. Não mostra janela, não encerra, não adivinha
Quem passa adiante | Acrescenta contexto: que arquivo, que fase
Quem pode decidir | Tenta de novo, usa o padrão ou avisa o jogador
O registro | Anota no log uma vez só, no ponto da decisão
```

Se cada camada anota no log, a mesma falha aparece cinco vezes e parece cinco falhas.

## Exceções em jogos

Muitos estúdios as desligam, com `-fno-exceptions`. Os motivos são o tamanho do programa, consoles antigos e o costume. A Unreal, por exemplo, não as usa no código do jogo. Nos computadores de hoje, uma exceção que **não** acontece custa quase nada; a que acontece é lenta, na casa de microssegundos.

| Escolha | Consequência |
| --- | --- |
| Sem exceções | Construtores não podem falhar. Use funções `criar()` que devolvem `Resultado` |
| Com exceções | Use só para o que interrompe o carregamento inteiro. Nunca no quadro |

Escolha uma e escreva no manual do projeto. O pior é misturar as duas, sem regra.

## Na versão do jogador

O `assert` some na versão final, e o jogo segue com um valor impossível. Muitas equipes criam o próprio: na versão de desenvolvimento, ele para na linha; na final, **registra** e tenta seguir com algo seguro. Textura que falta vira um xadrez rosa; som que falta vira silêncio.

E nunca confie no que vem de fora. Arquivo de save, mod e mensagem de rede são **amarelos**, por mais que "sempre tenham vindo certos".

> [!nao] Obrigar a olhar
>
> Marque a função com `[[nodiscard]]`, e o compilador avisa quem ignorar o retorno. O `std::expected` do GCC 15 ainda não traz essa marca por conta própria; ponha-a no `Erro` ou nas funções.

> [!atencao] O catch que engole
>
> `catch (...) {}` e `if (!r) return;` sem uma palavra no log são os piores defeitos de achar: o jogo fica esquisito, e nada diz por quê. Se decidiu ignorar, escreva **por que** pode.
