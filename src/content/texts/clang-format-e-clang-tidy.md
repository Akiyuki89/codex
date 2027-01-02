> [!definicao]
>
> O **clang-format** ajeita a aparência: espaços, recuo, tamanho da linha. O **clang-tidy** entende o código e comenta o conteúdo: "isto copia à toa", "esta comparação nunca é verdadeira". Os dois vêm do projeto LLVM, e servem também para quem compila com GCC ou MSVC.

> [!analogia] O ferro e a costureira
>
> Antes da festa, a camisa passa por duas mãos. O **ferro** tira as rugas, e não muda a roupa. A **costureira** olha e diz: "este botão está por um fio". Um cuida de como ela parece; a outra, do que vai dar errado no meio da dança.

```animacao
ferro-e-costureira-cpp
```

## clang-format: o fim da discussão

Você já viu o básico em [Comentários e estilo de código](/conceitos/comentarios-e-estilo-de-codigo-em-cpp). Em uma equipe, as regras ficam na raiz do projeto:

```yaml .clang-format
BasedOnStyle: Google
ColumnLimit: 100
IndentWidth: 2
SortIncludes: true
```

```cpp bagunca.cpp
#include <vector>
#include <print>
int   soma( const std::vector<int>&v ){int s=0;
for(int x:v){ s+=x; }
      return s;}
int main( ){ std::println( "{}",soma({1,2,3}) );}
```

```bash
clang-format -i bagunca.cpp && cat bagunca.cpp
```

```text saída
#include <print>
#include <vector>
int soma(const std::vector<int>& v) {
  int s = 0;
  for (int x : v) {
    s += x;
  }
  return s;
}
int main() { std::println("{}", soma({1, 2, 3})); }
```

O `-i` grava no próprio arquivo. Ligue no editor a opção de formatar ao salvar, e ninguém mais pensa no assunto.

Para só **conferir**, sem mudar nada, há um modo que falha quando encontra algo fora do lugar. É o que o servidor de testes usa:

```bash
clang-format --dry-run --Werror bagunca.cpp
```

```text saída
bagunca.cpp:1:1: error: code should be clang-formatted [-Wclang-format-violations]
#include <vector>
^
bagunca.cpp:3:4: error: code should be clang-formatted [-Wclang-format-violations]
int   soma( const std::vector<int>&v ){int s=0;
   ^
```

Há trechos que você quer preservar, como uma matriz alinhada à mão. Cerque-os com `// clang-format off` e `// clang-format on`.

## clang-tidy: o segundo par de olhos

```yaml .clang-tidy
Checks: >
  -*,
  bugprone-*,
  performance-*,
  modernize-use-override,
  modernize-use-nullptr,
  -bugprone-easily-swappable-parameters
WarningsAsErrors: 'bugprone-*'
```

Leia a lista de cima para baixo: `-*` desliga tudo, depois entram famílias inteiras, e a última linha tira uma regra que reclama demais.

Este código compila sem nenhum aviso do `-Wall -Wextra`:

```cpp inimigos.cpp
#include <string>
#include <vector>

struct Inimigo {
  virtual ~Inimigo() = default;
  virtual void agir() {}
  std::string nome;
  int vida = 0;
};

struct Aspirador : Inimigo {
  void agir() {}                                   // esqueceu override
};

int vidaTotal(std::vector<Inimigo> grupo) {        // copia o grupo inteiro
  int soma = 0;
  for (auto i : grupo) soma += i.vida;             // e copia cada um
  return soma;
}

float porcentagem(int vida, int maximo) {
  return vida / maximo * 100;                      // divide inteiros: dá 0 ou 100
}
```

```bash
g++ -std=c++23 -Wall -Wextra -c inimigos.cpp
clang-tidy inimigos.cpp -- -std=c++23
```

```text saída
inimigos.cpp:12:8: warning: annotate this function with 'override' or (rarely) 'final' [modernize-use-override]
inimigos.cpp:15:36: warning: the parameter 'grupo' of type 'std::vector<Inimigo>' is copied for each invocation but only used as a const reference; consider making it a const reference [performance-unnecessary-value-param]
inimigos.cpp:17:13: warning: loop variable is copied but only used as const reference; consider making it a const reference [performance-for-range-copy]
inimigos.cpp:22:10: error: narrowing conversion from 'int' to 'float' [bugprone-narrowing-conversions,-warnings-as-errors]
inimigos.cpp:22:10: error: result of integer division used in a floating point context; possible loss of precision [bugprone-integer-division,-warnings-as-errors]
```

Cada linha termina com o nome da regra entre colchetes. Procure esse nome na página do clang-tidy para ler a explicação e o conserto.

A cópia do grupo não é erro: o resultado sai certo. Só que, com mil inimigos a 60 quadros por segundo, são dezenas de milhares de textos copiados por segundo, à toa.

## Deixar que ele conserte

Muitas regras sabem se corrigir:

```bash
clang-tidy --fix inimigos.cpp -- -std=c++23
```

```text saída
12c12
<   void agir() {}                                   // esqueceu override
---
>   void agir() override {}                                   // esqueceu override
15c15
< int vidaTotal(std::vector<Inimigo> grupo) {        // copia o grupo inteiro
---
> int vidaTotal(const std::vector<Inimigo>& grupo) {        // copia o grupo inteiro
17c17
<   for (auto i : grupo) soma += i.vida;             // e copia cada um
---
>   for (const auto& i : grupo) soma += i.vida;             // e copia cada um
```

Revise o que mudou antes de aceitar. Ele acerta a mecânica. A conta da porcentagem ficou de fora, porque só você sabe qual resultado queria.

## No projeto inteiro

Depois do `--` vão as opções de compilação. Em um projeto de verdade elas são muitas, e o CMake as escreve em um arquivo, o `compile_commands.json`:

```bash
cmake -B build -DCMAKE_EXPORT_COMPILE_COMMANDS=ON
clang-tidy -p build src/*.cpp
```

O CMake também pode chamá-lo a cada arquivo compilado, com `-DCMAKE_CXX_CLANG_TIDY=clang-tidy`. A montagem fica bem mais lenta. Ligue só em um [preset](/conceitos/cmake-presets-em-cpp) próprio ou no servidor.

O editor faz melhor: a extensão **clangd** do VS Code lê o mesmo `.clang-tidy` e sublinha o problema enquanto você digita.

## Falso alarme

Quando a regra estiver errada naquele ponto, cale só aquele ponto, e diga por quê:

```cpp
auto copia = grupo;  // NOLINT(performance-unnecessary-copy-initialization): vai para outra thread
```

> [!atencao] Ligar tudo no primeiro dia
>
> `Checks: '*'` em um projeto antigo dá milhares de avisos, alguns contraditórios. A equipe desiste no mesmo dia. Comece por `bugprone-*`, zere, e acrescente uma família por mês. Cobre o resto só nos arquivos que mudaram.
