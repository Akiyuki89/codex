> [!definicao]
>
> O **Godot** é uma engine gratuita e de código aberto. Nela, a maior parte do jogo é escrita em **GDScript**, uma linguagem própria, curta e parecida com Python. Quando um pedaço precisa de velocidade, ou de uma biblioteca em C++, você escreve uma **GDExtension**: uma biblioteca que o Godot carrega ao abrir o projeto.

> [!analogia] O acessório do liquidificador
>
> O liquidificador já vem pronto. Um dia você compra o **moedor de café** que encaixa na mesma base. Não precisou abrir o motor nem soldar nada: o encaixe é padronizado. Giro, botão e fio continuam os do aparelho. Só a tarefa é nova.

```animacao
acessorio-do-liquidificador-cpp
```

## Como o encaixe funciona

Antes do Godot, a ideia em C++ puro. Um programa abre uma biblioteca **que não conhecia quando foi compilado**, procura nela uma função de nome combinado e a chama:

```cpp casa.h
#pragma once
// o combinado entre os dois lados: só tipos de C, para servir a qualquer compilador
struct Casa {
  int versao;
  void (*registrar)(const char* nome, float (*atualizar)(float x, float dt));
};
```

```cpp extensao.cpp
#include "casa.h"

static float deslizar(float x, float dt) { return x + 40 * dt; }

extern "C" bool iniciar_extensao(const Casa* casa) {
  if (casa->versao < 3) return false;                    // esta casa é velha demais
  casa->registrar("Deslizante", deslizar);
  return true;
}
```

```cpp motor.cpp
#include "casa.h"
#include <dlfcn.h>
#include <map>
#include <print>
#include <string>

std::map<std::string, float (*)(float, float)> classes;

int main() {
  void* caixa = dlopen("./libextensao.so", RTLD_NOW);
  if (!caixa) { std::println("{}", dlerror()); return 1; }
  auto iniciar = reinterpret_cast<bool (*)(const Casa*)>(dlsym(caixa, "iniciar_extensao"));

  auto registrar = [](const char* nome, float (*f)(float, float)) { classes[nome] = f; };
  Casa velha{2, registrar}, nova{4, registrar};
  std::println("motor versão 2 aceita? {}", iniciar(&velha));
  std::println("motor versão 4 aceita? {}", iniciar(&nova));
  for (auto& [nome, f] : classes) std::println("{}: x vai de 10 para {}", nome, f(10, 0.5f));
}
```

```bash
g++ -std=c++23 -shared -fPIC extensao.cpp -o libextensao.so
g++ -std=c++23 motor.cpp -o motor -ldl && ./motor
```

```text saída
motor versão 2 aceita? false
motor versão 4 aceita? true
Deslizante: x vai de 10 para 30
```

O `extern "C"` mantém o nome da função sem enfeites, para ser achada pelo texto. A GDExtension é isto, com uma lista bem maior de funções.

## A classe, no Godot

O pacote **godot-cpp** traz as classes do Godot para o C++. Os trechos a seguir vêm da documentação da versão 4.8, e são para rodar na sua máquina:

```cpp trecho: bateria.h
#pragma once
#include <godot_cpp/classes/sprite2d.hpp>

namespace godot {
class Bateria : public Sprite2D {
  GDCLASS(Bateria, Sprite2D)
  double tempo = 0;
protected:
  static void _bind_methods();                 // o que o editor e o GDScript enxergam
public:
  void _process(double delta) override;        // a cada quadro
};
}
```

```cpp trecho: registro.cpp
void iniciar(ModuleInitializationLevel nivel) {
  if (nivel != MODULE_INITIALIZATION_LEVEL_SCENE) return;
  GDREGISTER_CLASS(Bateria);
}

extern "C" GDExtensionBool GDE_EXPORT faisca_init(GDExtensionInterfaceGetProcAddress pegar,
    const GDExtensionClassLibraryPtr biblioteca, GDExtensionInitialization* saida) {
  godot::GDExtensionBinding::InitObject inicio(pegar, biblioteca, saida);
  inicio.register_initializer(iniciar);
  inicio.register_terminator(encerrar);
  inicio.set_minimum_library_initialization_level(MODULE_INITIALIZATION_LEVEL_SCENE);
  return inicio.init();
}
```

E um arquivo de texto diz ao Godot onde está a biblioteca de cada sistema:

```ini faisca.gdextension trecho
[configuration]
entry_symbol = "faisca_init"
compatibility_minimum = "4.3"
reloadable = true

[libraries]
linux.debug.x86_64 = "./libfaisca.linux.template_debug.x86_64.so"
windows.debug.x86_64 = "./libfaisca.windows.template_debug.x86_64.dll"
```

Compila-se com a ferramenta **SCons**, dizendo a menor versão que você quer atender: `scons platform=linux api_version=4.3`. Extensão feita para a 4.3 deve funcionar nas 4.x seguintes. O contrário não vale.

## Quando vale o C++

```ramos
O que você vai escrever?
Regra do jogo, menu, missão -> GDScript
Conta pesada em milhares de itens por quadro -> C++
Ligar uma biblioteca que já existe em C++ -> C++
Ainda não sabe se vai pesar -> GDScript, e meça depois
```

O Godot também tem uma edição que usa C#. E dá para mudar a própria engine, compilando o código dela: é mais poder, e mais coisa para manter a cada atualização.

> [!atencao] Conversa de grão em grão
>
> Chamar o C++ dez mil vezes por quadro, uma para cada inimigo, perde parte do ganho no vaivém. Mande a **lista inteira** de uma vez e receba a lista pronta.
