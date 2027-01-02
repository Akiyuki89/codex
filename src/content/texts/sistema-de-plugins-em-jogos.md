> [!definicao]
>
> Um **plugin** é uma peça compilada à parte, em um arquivo próprio, que o programa **encontra e carrega** ao abrir. O jogo não conhece o plugin quando é compilado. Os dois combinam apenas um **contrato**: quais funções cada lado oferece ao outro.

> [!analogia] A batedeira e os acessórios
>
> A batedeira tem um encaixe na frente. Ali vão o batedor, o gancho de massa, o moedor. Quem fez a batedeira nem imaginava o moedor de macarrão lançado dez anos depois. Ele funciona porque respeita **o formato do encaixe**. Um acessório de outra marca, com o pino mais grosso, nem entra, e é bom que não entre.

```animacao
batedeira-e-acessorios-cpp
```

## Quando um plugin faz sentido

Em [Bibliotecas estáticas e dinâmicas](/conceitos/bibliotecas-estaticas-e-dinamicas-em-cpp) você abriu uma biblioteca com o programa rodando. Um **sistema** de plugins acrescenta regras: onde procurar, o que conferir, em que ordem ligar e desligar.

| Precisa de | Use |
| --- | --- |
| Regras e fases criadas por jogadores | [Script](/conceitos/por-que-usar-uma-linguagem-de-script), com cercado |
| Um renderizador que troca entre duas APIs gráficas | Plugin |
| Importador de um formato novo no editor | Plugin |
| Um parceiro entregar um recurso sem mostrar o código | Plugin |

## O contrato

Tudo que atravessa precisa ter o mesmo formato nos dois lados, mesmo com compiladores diferentes. Por isso o contrato usa só o que existe em C, como explica [Estabilidade de ABI](/conceitos/estabilidade-de-abi-em-cpp):

```cpp plugin.h
#pragma once
// Contrato entre o jogo e os plugins. Mudou algo aqui? Suba o número.
inline constexpr int VERSAO_DO_CONTRATO = 2;

extern "C" {
using AoAtualizar = void (*)(void* dados, double dt);

struct Jogo {                                       // o que o jogo oferece
  void (*dizer)(const char* texto);
  void (*registrar)(const char* nome, AoAtualizar f, void* dados);
};

// O que todo plugin precisa ter:
int plugin_versao();
int plugin_ligar(const Jogo* jogo);                 // 1 se deu certo
void plugin_desligar();
}
```

O plugin recebe uma tabela de funções e a usa para falar com o jogo. Ele não precisa ser ligado ao executável.

## Dois plugins

Um conta o tempo de jogo. O outro foi feito para o contrato antigo:

```cpp relogio.cpp
#include <cstdio>
#include "plugin.h"

static const Jogo* jogo = nullptr;
static double total = 0;                            // o "dados" deste plugin

static void contar(void* dados, double dt) { *static_cast<double*>(dados) += dt; }

extern "C" int plugin_versao() { return VERSAO_DO_CONTRATO; }
extern "C" int plugin_ligar(const Jogo* j) {
  jogo = j;
  jogo->registrar("relogio", contar, &total);
  return 1;
}
extern "C" void plugin_desligar() {
  char t[64];
  std::snprintf(t, sizeof t, "você jogou %.1f segundos", total);
  jogo->dizer(t);
}
```

```cpp antigo.cpp
extern "C" int plugin_versao() { return 1; }
extern "C" int plugin_ligar(const void*) { return 1; }
extern "C" void plugin_desligar() {}
```

## O lado do jogo

```cpp jogo.cpp
#include <algorithm>
#include <dlfcn.h>
#include <filesystem>
#include <memory>
#include <print>
#include <string>
#include <vector>
#include "plugin.h"
namespace fs = std::filesystem;

struct Ouvinte { std::string nome; AoAtualizar f; void* dados; };
std::vector<Ouvinte> ouvintes;

const Jogo oferta{
    [](const char* t) { std::println("[jogo] {}", t); },
    [](const char* n, AoAtualizar f, void* d) { ouvintes.push_back({n, f, d}); }};

class Plugin {
  void* lib;
  void (*desligar)() = nullptr;
public:
  explicit Plugin(const fs::path& p) : lib(dlopen(p.c_str(), RTLD_NOW | RTLD_LOCAL)) {
    std::string nome = p.stem().string();
    if (!lib) { std::println("{}: não abriu", nome); return; }
    auto versao = reinterpret_cast<int (*)()>(dlsym(lib, "plugin_versao"));
    auto ligar = reinterpret_cast<int (*)(const Jogo*)>(dlsym(lib, "plugin_ligar"));
    auto fim = reinterpret_cast<void (*)()>(dlsym(lib, "plugin_desligar"));
    if (!versao || !ligar || !fim) std::println("{}: não é um plugin deste jogo", nome);
    else if (versao() != VERSAO_DO_CONTRATO) std::println("{}: contrato {}, este jogo usa o {}", nome, versao(), VERSAO_DO_CONTRATO);
    else if (ligar(&oferta)) { desligar = fim; std::println("{}: ligado", nome); }
  }
  ~Plugin() {
    if (desligar) desligar();
    if (lib) dlclose(lib);                          // a partir daqui o código dele não existe mais
  }
  Plugin(const Plugin&) = delete;
};

int main() {
  std::vector<fs::path> achados;
  for (const auto& e : fs::directory_iterator("plugins"))
    if (e.path().extension() == ".so") achados.push_back(e.path());
  std::ranges::sort(achados);                       // a ordem da pasta não é garantida

  std::vector<std::unique_ptr<Plugin>> plugins;
  for (const auto& p : achados) plugins.push_back(std::make_unique<Plugin>(fs::absolute(p)));

  for (int quadro = 0; quadro < 90; ++quadro)
    for (const auto& o : ouvintes) o.f(o.dados, 1 / 60.0);

  ouvintes.clear();                                 // 1. esquecer o que aponta para eles
  while (!plugins.empty()) plugins.pop_back();      // 2. desligar, do último para o primeiro
}
```

```bash
g++ -std=c++23 -fPIC -shared relogio.cpp -o plugins/relogio.so
g++ -std=c++23 -fPIC -shared antigo.cpp -o plugins/antigo.so
g++ -std=c++23 -fPIC -shared outra.cpp -o plugins/outra.so
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

```text saída
antigo: contrato 1, este jogo usa o 2
estragado: não abriu
outra: não é um plugin deste jogo
relogio: ligado
[jogo] você jogou 1.5 segundos
```

Quatro arquivos na pasta, um ligado. Os outros três foram recusados com o motivo, e o jogo abriu. (`outra.cpp` é uma biblioteca qualquer, sem as funções do contrato.)

No Windows, troque `dlopen`, `dlsym` e `dlclose` por `LoadLibrary`, `GetProcAddress` e `FreeLibrary`, e a extensão por `.dll`.

## A ordem de desligar

O `ouvintes.clear()` antes dos plugins é a linha mais importante do `main`. A lista guarda o **endereço** de `contar`, que mora dentro de `relogio.so`. Depois do `dlclose`, aquele endereço não tem mais código. Chamá-lo derruba o jogo, e a [pilha de chamadas](/conceitos/ler-uma-pilha-de-chamadas) não mostra nenhum nome.

Vale para tudo que veio do plugin: funções, objetos com métodos virtuais e até textos constantes.

## Regras para não sofrer

- **Quem aloca libera.** Memória criada no plugin é devolvida por uma função do plugin.
- **Exceção não atravessa.** Capture dentro e devolva um código.
- **Nada de `std::string` na fronteira.** O tamanho dela muda entre compiladores.
- **Contrato só cresce.** Precisa de uma função nova? Crie outra, sem mudar as antigas, ou suba a versão.

Motores como a Unreal usam plugins para quase tudo, e compilam todos junto com o projeto, com o mesmo compilador. Assim podem trocar classes inteiras. O preço é recompilar tudo a cada versão da engine.

> [!atencao] Plugin não tem cercado
>
> O código dele tem acesso aos arquivos do jogador, à rede e à memória do jogo. Para conteúdo de desconhecidos, use script com [sandbox](/conceitos/isolar-scripts-sandbox-em-jogos).
