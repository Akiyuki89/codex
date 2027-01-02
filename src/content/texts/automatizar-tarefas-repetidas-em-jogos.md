> [!definicao]
>
> **Automatizar** é ensinar ao computador uma tarefa que a equipe repete: juntar imagens, converter sons, montar a lista de arquivos. O melhor lugar para ela é o **build**, a montagem do jogo. Ali, roda sem ninguém pedir.

> [!analogia] A panela elétrica de arroz
>
> Arroz no fogão pede que alguém fique olhando: baixar o fogo, ver a água, desligar. Um telefonema, e queimou. Na panela elétrica, você põe arroz e água e aperta um botão. Ela sabe **quando parar**. Não cozinha melhor que a avó. Cozinha igual **todos os dias**, mesmo quando você se esquece.

```animacao
panela-eletrica-de-arroz-cpp
```

## Um caso real

O código do jogo está cheio de nomes em texto:

```cpp
tocar("sons/pulo.ogg");
tocar("sons/plin_bateria.ogg");
```

Alguém renomeia o arquivo para `bateria.ogg`. O jogo compila, e o som some. Só se descobre jogando, às vezes um mês depois. A solução: um programa lê a pasta e **escreve um arquivo C++** com uma constante para cada som. Renomeou? O jogo **não compila**, e o compilador aponta a linha.

## O gerador

```cpp gera_nomes.cpp
// gera_nomes PASTA SAIDA.h : uma constante para cada arquivo da pasta
#include <algorithm>
#include <cctype>
#include <filesystem>
#include <format>
#include <fstream>
#include <map>
#include <print>
#include <sstream>
#include <string>
namespace fs = std::filesystem;

std::string identificador(const std::string& nome) {
  std::string id;
  for (unsigned char c : nome) id += std::isalnum(c) ? char(c) : '_';
  return std::isdigit(static_cast<unsigned char>(id[0])) ? "_" + id : id;
}

int main(int argc, char** argv) {
  if (argc != 3) { std::println(stderr, "uso: gera_nomes PASTA SAIDA.h"); return 2; }
  std::map<std::string, std::string> nomes;                  // em ordem: a saída é sempre igual
  for (const auto& e : fs::recursive_directory_iterator(argv[1])) {
    if (!e.is_regular_file()) continue;
    std::string caminho = e.path().lexically_relative(argv[1]).generic_string();
    std::string id = identificador(e.path().stem().string());
    if (auto [it, novo] = nomes.emplace(id, caminho); !novo) {
      std::println(stderr, "erro: {} e {} virariam o mesmo nome, {}", it->second, caminho, id);
      return 1;
    }
  }
  std::string texto = "// Gerado por gera_nomes. Não edite: mude os arquivos da pasta.\n#pragma once\nnamespace som {\n";
  for (const auto& [id, caminho] : nomes) texto += std::format("inline constexpr const char* {} = \"{}\";\n", id, caminho);
  texto += "}\n";

  std::stringstream antes;
  antes << std::ifstream(argv[2]).rdbuf();
  if (antes.str() == texto) { std::println("{} sons, nada mudou", nomes.size()); return 0; }
  std::ofstream(argv[2]) << texto;
  std::println("{} sons, {} gravado", nomes.size(), fs::path(argv[2]).filename().string());
}
```

Três cuidados fazem a diferença entre um roteiro e uma ferramenta:

1. **A mesma entrada dá a mesma saída.** Sem data nem ordem do disco, o Git não acusa mudanças falsas.
2. **Não regravar à toa.** Um arquivo regravado parece novo, e o build recompila tudo que o inclui.
3. **Falhar alto.** Dois arquivos com o mesmo nome param a montagem, em vez de um vencer calado.

## Ligado ao build

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.25)
project(Faisca CXX)
set(CMAKE_CXX_STANDARD 23)

add_executable(gera_nomes gera_nomes.cpp)                    # a ferramenta também é um alvo

add_custom_target(nomes
  COMMAND gera_nomes ${CMAKE_SOURCE_DIR}/sons ${CMAKE_BINARY_DIR}/gerado/sons.h
  BYPRODUCTS ${CMAKE_BINARY_DIR}/gerado/sons.h
  VERBATIM)
file(MAKE_DIRECTORY ${CMAKE_BINARY_DIR}/gerado)

add_executable(jogo jogo.cpp)
add_dependencies(jogo nomes)                                 # primeiro os nomes, depois o jogo
target_include_directories(jogo PRIVATE ${CMAKE_BINARY_DIR}/gerado)
```

O alvo `nomes` roda em **toda** montagem, e custa quase nada, porque só grava se algo mudou. Para tarefas demoradas, como converter texturas, use `add_custom_command` com `OUTPUT` e `DEPENDS`: ela só roda quando a entrada for mais nova.

```cpp jogo.cpp
#include <print>
#include "sons.h"

int main() { std::println("tocar {} e {}", som::pulo, som::bateria); }
```

```bash
cmake -B build > /dev/null
cmake --build build | grep "sons," ; ./build/jogo
echo "-- de novo, sem mudar nada"
cmake --build build | grep "sons,"
echo "-- alguém renomeia um som"
mv sons/bateria.ogg sons/plin.ogg
cmake --build build | grep -E "sons,|error:" | sed 's/.*jogo.cpp/jogo.cpp/'
```

```text saída
3 sons, sons.h gravado
tocar pulo.ogg e bateria.ogg
-- de novo, sem mudar nada
3 sons, nada mudou
-- alguém renomeia um som
3 sons, sons.h gravado
jogo.cpp:4:60: error: ‘bateria’ is not a member of ‘som’
```

O erro que levaria um mês apareceu na hora, com a linha. E o arquivo gerado é curto e legível:

```text saída
// Gerado por gera_nomes. Não edite: mude os arquivos da pasta.
#pragma once
namespace som {
inline constexpr const char* bateria = "bateria.ogg";
inline constexpr const char* clique = "menu/clique.ogg";
inline constexpr const char* pulo = "pulo.ogg";
}
```

## O que mais vale automatizar

| Tarefa | Sinal de que chegou a hora |
| --- | --- |
| Juntar imagens em um atlas | Alguém faz isso no editor de imagem toda sexta |
| Nomes das ações do controle | O texto do código e o do arquivo já discordaram |
| Conferir as fases | Uma foi entregue sem saída |
| Montar o pacote para a loja | Há uma lista de doze passos colada na parede |
| Notas da versão | Escritas de memória, na véspera |

Vale a conta? Dez minutos por semana são quase nove horas por ano. E o erro evitado costuma valer mais que o tempo.

**Da mão para o build**

```fluxo
Faça à mão | Uma ou duas vezes, para entender
Escreva os passos | Uma lista no repositório
Vire programa | Os mesmos passos, com mensagens claras
Ligue ao build | Ninguém precisa lembrar
Confira na nuvem | O servidor monta do zero a cada envio
```

> [!nao] Em que linguagem?
>
> Para mexer com arquivos, Python é uma escolha comum e rápida de escrever. Use C++ quando a ferramenta precisa do código do jogo, como o leitor de fases, ou quando você não quer exigir outro programa instalado.

> [!atencao] Ferramenta de uma pessoa só
>
> O roteiro que vive no computador da Ana, com a pasta dela escrita dentro, para no dia em que ela tira férias. Ponha no repositório, receba os caminhos como argumentos e peça que outra pessoa o rode.
