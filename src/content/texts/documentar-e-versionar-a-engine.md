> [!definicao]
>
> **Versionar** é dar a cada entrega da engine um número que diz o **tamanho da mudança** para quem a usa. **Documentar** é dizer como usar e o que fazer ao atualizar. Mesmo que o único usuário seja você, daqui a seis meses ele terá esquecido tudo.

> [!analogia] A bula do remédio
>
> A bula não conta a história da fábrica. Ela responde: para que serve, como tomar, com o que **não** misturar. Na caixa há um lote e uma data. Quando a fórmula muda, a caixa avisa em letras grandes: **nova fórmula, leia antes de usar**. Ninguém quer descobrir isso pelo efeito.

```animacao
bula-do-remedio-cpp
```

## Três números

O combinado mais usado se chama *versionamento semântico*. Na versão **2.4.1**:

| Parte | Sobe quando | Quem usa precisa |
| --- | --- | --- |
| **2** | Algo que funcionava deixa de funcionar | Mexer no código do jogo |
| **4** | Entra algo novo, e o antigo continua | Nada |
| **1** | Um defeito foi consertado | Nada |

Enquanto o primeiro número for **0**, tudo pode mudar. É o recado de "ainda estou descobrindo", e vale usá-lo sem vergonha: a Bancada 0.3 pode quebrar a 0.2.

A versão mora no código, para o jogo poder perguntar:

```cpp versao.h
#pragma once
#include <compare>
#include <string>

namespace bancada {
struct Versao {
  int quebra, novidade, conserto;
  auto operator<=>(const Versao&) const = default;
  std::string texto() const {
    return std::to_string(quebra) + "." + std::to_string(novidade) + "." + std::to_string(conserto);
  }
};
inline constexpr Versao versao{1, 3, 0};

// Um jogo feito para 'pedida' funciona com a engine 'tenho'?
constexpr bool serve(Versao pedida, Versao tenho = versao) {
  if (pedida.quebra != tenho.quebra) return false;
  if (pedida.quebra == 0 && pedida.novidade != tenho.novidade) return false;      // na 0.x, tudo pode quebrar
  return tenho >= pedida;
}
}
```

## Avisar antes de tirar

Apagar uma função de um dia para o outro quebra todos os jogos na mesma hora. O C++ tem um jeito gentil: marcar com `[[deprecated]]` e deixar funcionando por um tempo.

```cpp som.h
#pragma once
#include <print>
#include <string>

namespace bancada {
/// Toca um som.
/// @param nome    nome do recurso, sem a pasta
/// @param volume  de 0 a 1; fora disso, é cortado
inline void tocar(const std::string& nome, float volume = 1) { std::println("tocando {} a {:.0f}%", nome, volume * 100); }

[[deprecated("sai na 2.0; use tocar(nome, volume)")]]
inline void tocarSom(const std::string& nome, int porcento) { tocar(nome, float(porcento) / 100); }
}
```

```cpp jogo.cpp
#include <print>
#include "som.h"
#include "versao.h"

static_assert(bancada::serve({1, 2, 0}), "este jogo pede a Bancada 1.2 ou mais nova, da série 1");

int main() {
  bancada::tocar("bateria", 0.5f);
  bancada::tocarSom("pulo", 80);                       // código antigo, ainda vale
  std::println("engine {}", bancada::versao.texto());
  for (bancada::Versao v : {bancada::Versao{1, 2, 7}, {1, 4, 0}, {2, 0, 0}, {0, 9, 0}})
    std::println("  jogo feito para a {}: {}", v.texto(), bancada::serve(v) ? "serve" : "não serve");
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

O compilador avisa, com a substituta escrita na mensagem, e o programa roda assim mesmo:

```text saída
jogo.cpp:9:20: warning: ‘void bancada::tocarSom(const std::string&, int)’ is deprecated: sai na 2.0; use tocar(nome, volume) [-Wdeprecated-declarations]
tocando bateria a 50%
tocando pulo a 80%
engine 1.3.0
  jogo feito para a 1.2.7: serve
  jogo feito para a 1.4.0: não serve
  jogo feito para a 2.0.0: não serve
  jogo feito para a 0.9.0: não serve
```

O `static_assert` faz a conferência na compilação. Um jogo que pedisse a série 2 nem montaria, e diria por quê.

Um roteiro honesto de remoção: na **1.3**, a função nova entra e a antiga ganha o aviso. Na **2.0**, a antiga sai. Entre uma e outra, todos tiveram tempo.

## O registro de mudanças

Um arquivo `CHANGELOG.md`, com a versão mais nova em cima. Escreva para quem vai atualizar:

```text CHANGELOG.md
## 1.3.0, 12 de março
Novo
- tocar(nome, volume) aceita volume de 0 a 1.
Sai na 2.0
- tocarSom(nome, porcento): troque por tocar(nome, porcento / 100).
Consertado
- O Faísca atravessava o chão depois de um travamento de mais de 1 s.
```

"Refatorado o módulo de áudio" não ajuda ninguém que usa. "Troque isto por aquilo" ajuda. O terceiro item descreve o **sintoma** que o jogador via, e é por ele que se procura.

## Há mais de uma versão

| O que tem versão | Muda quando | Artigo |
| --- | --- | --- |
| A engine | A forma de chamar muda | Este |
| O arquivo de fase e o de save | Um campo entra ou sai | [Versões do arquivo de save](/conceitos/versoes-do-arquivo-de-save) |
| A porta dos mods | O que o script enxerga muda | [Versões de mods](/conceitos/versoes-e-compatibilidade-de-mods) |
| A biblioteca já compilada | Até trocar a ordem dos membros conta | [Estabilidade de ABI](/conceitos/estabilidade-de-abi-em-cpp) |

Elas andam em ritmos diferentes. Uma engine 1.9 pode continuar na versão 3 do arquivo de fase.

## O que vale documentar

Em uma engine pequena, quatro textos dão conta:

| Texto | Responde | Tamanho |
| --- | --- | --- |
| `README` | O que é, e como rodar o primeiro exemplo | Uma tela |
| Exemplos | "Quero fazer X" | Um arquivo por X, e todos compilam |
| Comentários `///` nos cabeçalhos públicos | Unidade, faixa, o que acontece no erro | Duas ou três linhas |
| Decisões | Por que é assim, e o que foi recusado | Meia página cada |

Os comentários com `///` podem virar páginas com uma ferramenta como a Doxygen. Ela lê os cabeçalhos, e por isso vale a pena só para o que está em `include/`.

O exemplo é o texto que menos mente. Ponha a pasta `exemplos/` na [montagem](/conceitos/estrutura-de-pastas-e-modulos) e nos testes: se a engine mudar e o exemplo não, a montagem falha, e a documentação velha é descoberta na hora.

> [!nao] A marca no Git
>
> Cada versão ganha uma etiqueta no repositório, como `v1.3.0`. Um jogo que traz a engine com [FetchContent](/conceitos/dependencias-com-fetchcontent-em-cpp) pede essa etiqueta, e não "a mais nova". Assim ele monta igual daqui a dois anos.

> [!atencao] Comentar o óbvio
>
> `/// Define o volume` em cima de `definirVolume(float v)` ocupa espaço e não responde nada. De 0 a 1 ou de 0 a 100? E se passar? Vale para a próxima música ou para a atual? Escreva o que a assinatura **não** consegue dizer.
