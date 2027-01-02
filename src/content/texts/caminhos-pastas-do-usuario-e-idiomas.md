> [!definicao]
>
> Um jogo usa dois tipos de pasta. A **pasta do jogo** guarda imagens e sons, e é só de leitura. A **pasta do usuário** guarda saves e opções, e cada pessoa do computador tem a sua. O endereço das duas muda de um sistema para outro.

> [!analogia] O escaninho do funcionário
>
> Na firma, ninguém deixa a marmita em cima da máquina. As máquinas são **de todos**, e ninguém mexe nelas. Cada funcionário tem um **escaninho com o nome**, e ali guarda o que é seu. Se a firma trocar as máquinas, a marmita continua no lugar.

```animacao
escaninho-do-funcionario-cpp
```

## Onde cada coisa mora

| Sistema | Pasta de saves costumeira |
| --- | --- |
| Windows | `C:\Users\ana\AppData\Roaming\Oficina\Faisca\` |
| Linux | `/home/ana/.local/share/Oficina/Faisca/`, ou o que disser `XDG_DATA_HOME` |
| macOS | `/Users/ana/Library/Application Support/Faisca/` |
| Android e iOS | Uma pasta fechada, só do aplicativo |
| Console | Uma função do fabricante, sem caminho nenhum |

Não escreva esses endereços no código. A SDL pergunta ao sistema e já **cria** a pasta:

```cpp pastas.cpp
#include <SDL3/SDL.h>
#include <filesystem>
#include <print>

namespace fs = std::filesystem;

fs::path dosBytes(const char* utf8) { return reinterpret_cast<const char8_t*>(utf8); }

int main() {
  const fs::path doJogo = dosBytes(SDL_GetBasePath());          // onde está o executável
  char* p = SDL_GetPrefPath("Oficina", "Faisca");               // empresa e jogo
  const fs::path doUsuario = dosBytes(p);
  SDL_free(p);

  std::println("ler imagens de: {}", (doJogo / "imagens" / "heroi.png").string());
  std::println("gravar saves em: {}", (doUsuario / "save1.dat").string());
  std::println("a pasta já existe: {}", fs::exists(doUsuario));
}
```

```bash
g++ -std=c++23 -Wall -Wextra pastas.cpp -o pastas -lSDL3 && ./pastas
```

```text saída
ler imagens de: /home/ana/jogos/faisca/imagens/heroi.png
gravar saves em: /home/ana/.local/share/Oficina/Faisca/save1.dat
a pasta já existe: true
```

O operador `/` do `std::filesystem` junta os pedaços com o separador certo. O `char8_t` avisa que o texto está em UTF-8, o que importa no Windows, onde o padrão para `char` pode ser outro.

Não escolha nomes de empresa e de jogo de qualquer jeito: eles viram o endereço dos saves. Mudar depois é "perder" o progresso de todo mundo.

## A pasta atual engana

`std::ifstream("imagens/heroi.png")` procura a partir da **pasta atual**, que é a de onde o programa foi chamado. Abrindo pelo terminal, dentro da pasta do projeto, funciona. Por um atalho, pode não funcionar:

```cpp atual.cpp
#include <SDL3/SDL.h>
#include <filesystem>
#include <print>

int main() {
  const std::filesystem::path base = reinterpret_cast<const char8_t*>(SDL_GetBasePath());
  std::println("pela pasta atual: {}", std::filesystem::exists("imagens/heroi.png"));
  std::println("pela pasta do jogo: {}", std::filesystem::exists(base / "imagens/heroi.png"));
}
```

```bash
g++ -std=c++23 atual.cpp -o atual -lSDL3
mkdir -p imagens && touch imagens/heroi.png
./atual
cd / && "$OLDPWD/atual"       # o mesmo programa, chamado de outro lugar
```

```text saída
pela pasta atual: true
pela pasta do jogo: true
pela pasta atual: false
pela pasta do jogo: true
```

Monte sempre o caminho a partir da pasta do jogo.

## A vírgula que estraga o save

Algumas funções antigas do C obedecem ao **idioma do sistema**. Em um computador em português, `printf` pode escrever `0,5`, e `atof` pode parar no ponto ao ler `0.5`. O save feito no Brasil não abre nos Estados Unidos. O estrago só acontece se alguém chamar `setlocale`, e às vezes quem chama é uma biblioteca.

As funções modernas ignoram o idioma:

```cpp numero.cpp
#include <charconv>
#include <format>
#include <print>
#include <string>

int main() {
  const std::string texto = std::format("{}", 0.5);            // sempre com ponto
  double volta = 0;
  std::from_chars(texto.data(), texto.data() + texto.size(), volta);
  std::println("gravado: {}   lido: {}", texto, volta == 0.5 ? "igual" : "diferente");
}
```

```bash
g++ -std=c++23 numero.cpp -o numero && ./numero
```

```text saída
gravado: 0.5   lido: igual
```

Regra: **arquivo** sempre com ponto, por `std::format` e [from_chars](/conceitos/converter-entre-texto-e-numero-em-cpp). Na **tela**, aí sim, escreva do jeito do jogador.

## Descobrir o idioma

`SDL_GetPreferredLocales` devolve a lista de idiomas da pessoa, do preferido ao menos: por exemplo `pt` com `BR`, depois `en`. Use o primeiro que o jogo tiver. E deixe **sempre** um menu para trocar: muita gente usa o sistema em uma língua e joga em outra.

Os textos do jogo ficam fora do código, como mostra [Legendas e idiomas](/conceitos/legendas-e-idiomas-em-jogos).

> [!atencao] Gravar ao lado do executável
>
> No seu computador dá certo, porque a pasta é sua. Instalado em `C:\Program Files` ou pela loja, o jogo não tem permissão de escrever ali. O save some sem aviso, ou nunca é criado. Teste com o jogo **instalado**, em uma conta sem poderes de administrador.
