> [!definicao]
>
> Um **cabeçalho pré-compilado** (PCH, de *precompiled header*) é o resultado guardado da leitura de alguns cabeçalhos grandes. O compilador trabalha neles uma vez e, nos arquivos seguintes, carrega o resultado em vez de ler tudo de novo.

> [!analogia] O refogado no pote
>
> Todo prato de dona Lia começa igual: picar alho, picar cebola, dourar. No domingo ela faz **um pote grande de refogado** e guarda na geladeira. Na semana, cada panela recebe uma colherada e já sai do meio do caminho. Só entra no pote o que **todo prato usa**. Coentro, que vai em um só, fica de fora.

```animacao
refogado-no-pote-cpp
```

## O trabalho repetido

Quanto texto entra em um arquivo que só inclui quatro cabeçalhos?

```bash
printf '#include <format>\n#include <map>\n#include <regex>\n#include <string>\n' > quatro.cpp
g++ -std=c++23 -E -P quatro.cpp | wc -l
```

```text saída
77093
```

Essas linhas são lidas, conferidas e esquecidas a **cada** `.cpp`. Com duzentos arquivos, duzentas vezes.

## Uma linha no CMake

Um projeto de teste com doze arquivos, todos usando aqueles quatro:

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca LANGUAGES CXX)
set(CMAKE_CXX_SCAN_FOR_MODULES OFF)
option(USAR_PCH "Usa o cabeçalho pré-compilado" ON)

file(GLOB fases fases/*.cpp)                       # só neste teste, com arquivos gerados
add_executable(faisca main.cpp ${fases})
target_compile_features(faisca PRIVATE cxx_std_23)
if(USAR_PCH)
  target_precompile_headers(faisca PRIVATE <format> <map> <regex> <string>)
endif()
```

```bash comparar.sh
for modo in OFF ON; do
  rm -rf build
  cmake -B build -DUSAR_PCH=$modo > /dev/null
  inicio=$(date +%s%N)
  cmake --build build -j1 > /dev/null
  echo "PCH $modo: $(( ($(date +%s%N) - inicio) / 1000000 )) ms"
done
./build/faisca
```

```text saída
PCH OFF: 12879 ms
PCH ON: 9788 ms
sala 1 e sala 12
```

O tempo com PCH já inclui o de fazer o pote. O que sobra é o trabalho próprio de cada arquivo, que o PCH não tira. Os números mudam de máquina para máquina. O ganho cresce com a quantidade de arquivos: com um só, o PCH **atrasa**.

Nenhum `.cpp` mudou. O CMake cria o cabeçalho, compila antes dos outros e acrescenta a opção certa para cada compilador.

## O que pôr no pote

| Entra | Fica fora |
| --- | --- |
| Biblioteca padrão que quase todos usam | Os seus próprios cabeçalhos, que mudam todo dia |
| `<windows.h>`, no que é do Windows | O que só três arquivos usam |
| A biblioteca de matemática do projeto | Templates enormes de uso raro |

A regra vem do custo. Qualquer mudança em algo que está no PCH **recompila o projeto inteiro**. Um cabeçalho seu ali dentro transforma uma troca de uma linha em um café.

O PCH também custa espaço: cada um ocupa dezenas ou centenas de megabytes na pasta `build`.

## Dividir entre bibliotecas

Um projeto com dez bibliotecas faria dez potes iguais. Reaproveite:

```cmake
target_precompile_headers(fisica REUSE_FROM nucleo)
```

Só funciona se as duas forem compiladas com **as mesmas opções**.

## stdafx.h e pch.h

Em projetos antigos do Visual Studio, todo `.cpp` começa com `#include "stdafx.h"` (hoje, `pch.h`). É a mesma ideia, feita à mão. Lá a linha precisa ser a **primeira**, e o que estiver antes dela é ignorado. Com o CMake, ela não é necessária.

## PCH ou módulos?

Os [módulos do C++20](/conceitos/modulos-do-cpp-20) atacam o mesmo problema pela raiz: o cabeçalho deixa de ser texto colado. Com `import std;`, a biblioteca padrão inteira entra por menos do que um PCH custa. Falta que todos os compiladores e ferramentas estejam no mesmo ponto. Até lá, o PCH é o remédio que funciona em qualquer projeto.

> [!atencao] O include que sumiu
>
> Com o PCH ligado, um arquivo pode usar `std::map` **sem** o `#include <map>`: ele veio no pote. No dia em que alguém desliga o PCH, ou leva o arquivo para outro projeto, não compila. Inclua sempre o que cada arquivo usa, e deixe o servidor fazer uma montagem com `USAR_PCH=OFF`.
