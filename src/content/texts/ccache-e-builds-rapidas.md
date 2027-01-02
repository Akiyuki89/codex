> [!definicao]
>
> O **ccache** fica entre o CMake e o compilador. Antes de compilar, calcula a **impressão digital** de tudo o que entra: o texto do arquivo, os cabeçalhos, as opções. Se já viu aquela combinação, copia o resultado guardado. Se não, compila e guarda.

> [!analogia] O molde do chaveiro
>
> O chaveiro fez a chave do seu Tião na segunda. Na quinta, ele volta: perdeu. O chaveiro não mede a fechadura de novo. Tem o **molde guardado**, com o número, e a chave sai em um instante. Se a fechadura for **outra**, o número não bate, e ele faz do começo.

```animacao
molde-do-chaveiro-cpp
```

## O Ninja já não faz isso?

O [Ninja](/conceitos/ninja-e-make-em-cpp) olha **datas**, dentro de **uma** pasta. O ccache olha **conteúdo**, e o cache é do computador. A diferença aparece nestes casos:

| Situação | Ninja sozinho | Com ccache |
| --- | --- | --- |
| Mudou um `.cpp` | Recompila um | Igual |
| Apagou a pasta `build` | Recompila tudo | Aproveita tudo |
| Trocou de ramo no Git e voltou | Recompila o que teve a data mexida | Aproveita tudo |
| Outra cópia do projeto | Recompila tudo | Aproveita, com um ajuste |
| Só mudou um comentário | Recompila | Recompila, em geral |

## Ligar

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca LANGUAGES CXX)
set(CMAKE_CXX_SCAN_FOR_MODULES OFF)
add_executable(faisca main.cpp fase1.cpp fase2.cpp fase3.cpp fase4.cpp)
target_compile_features(faisca PRIVATE cxx_std_23)
```

O projeto tem cinco arquivos, e quatro usam `<regex>` e `<format>`, que são pesados. A variável se chama *launcher*, "quem lança o compilador":

```bash
cmake -B build -DCMAKE_CXX_COMPILER_LAUNCHER=ccache
```

Agora a prova. Montar, apagar **tudo** e montar de novo:

```bash tempo.sh
montar() {
  rm -rf build
  cmake -B build -DCMAKE_CXX_COMPILER_LAUNCHER=ccache > /dev/null
  local inicio=$(date +%s%N)
  cmake --build build -j1 > /dev/null
  echo "$1: $(( ($(date +%s%N) - inicio) / 1000000 )) ms"
}
montar "primeira vez"
montar "depois de apagar a build"
```

```text saída
primeira vez: 9114 ms
depois de apagar a build: 169 ms
```

Os números são da minha máquina, com um arquivo por vez. Olhe a proporção. O que sobrou na segunda vez foi quase só juntar o programa no fim.

O próprio ccache conta o que fez:

```bash
ccache --show-stats
```

```text saída
Cacheable calls:     10 /  10 (100.0%)
  Hits:               5 /  10 (50.00%)
    Direct:           5 /   5 (100.0%)
    Preprocessed:     0 /   5 ( 0.00%)
  Misses:             5 /  10 (50.00%)
```

Dez compilações pedidas: cinco novas e cinco aproveitadas.

## Onde ele rende mais

No [servidor de testes](/conceitos/integracao-continua-para-cpp), cada rodada começa em uma máquina vazia. Guarde a pasta do cache entre as rodadas, e a montagem encolhe muito.

O **sccache**, da Mozilla, tem a mesma ideia e pode guardar na nuvem, para a equipe toda. Funciona também com o MSVC. A Unreal tem o dela, o *Unreal Build Accelerator*, que ainda divide o trabalho entre os computadores da rede.

## Os outros ladrões de tempo

O ccache ajuda no que **se repete**. Para o resto, a lista é esta:

| Sintoma | Remédio |
| --- | --- |
| Mudei um arquivo e cinquenta recompilam | [Include enxuto](/conceitos/unity-builds-e-include-enxuto), [pimpl](/conceitos/pimpl-e-tempo-de-compilacao-em-cpp) |
| Todo arquivo demora, mesmo pequeno | [Cabeçalho pré-compilado](/conceitos/cabecalhos-pre-compilados-em-cpp) |
| Compilar tudo do zero leva uma hora | [Unity build](/conceitos/unity-builds-e-include-enxuto) |
| Compila rápido e demora no último passo | Um linker mais veloz: `mold`, no Linux, ou `lld` |
| Um arquivo sozinho leva um minuto | Templates pesados: divida o arquivo |

O Clang mostra para onde foi o tempo de cada arquivo com a opção `-ftime-trace`, em um gráfico que o navegador abre. No Visual Studio, o *Build Insights* faz esse papel.

No CMake, trocar o linker é uma variável: `-DCMAKE_LINKER_TYPE=MOLD`, a partir da versão 3.29.

> [!atencao] Data e hora dentro do código
>
> Um arquivo que usa `__DATE__` ou `__TIME__` muda a cada compilação, e o ccache não pode guardá-lo por muito tempo. Deixe a data e a versão em **um** arquivo pequeno, e não em um cabeçalho que todos incluem. Veja [Símbolos de depuração e versões](/conceitos/simbolos-de-depuracao-e-versoes).
