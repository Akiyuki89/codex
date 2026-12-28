> [!definicao]
>
> Uma **simulação de partículas** calcula o movimento de muitos pontinhos que seguem poucas regras: cair, empurrar quem está perto, bater na parede. Cada regra é boba. O que se vê no conjunto parece água.

> [!analogia] A ola no estádio
>
> Ninguém comanda a ola. Cada torcedor olha só para **quem está ao lado** e levanta na hora certa. Mesmo assim, uma onda dá a volta no estádio. Aqui é igual: cada partícula só conhece as vizinhas, e a onda aparece sozinha.

```animacao
ola-no-estadio-cpp
```

## O que sai na tela

O programa não abre janela. Ele grava imagens numeradas, `0000.bmp`, `0001.bmp`, e qualquer visualizador abre. No começo há um bloco com quatro faixas de cor à esquerda. O bloco desaba, uma frente branca avança e bate nos pilares. Atrás de cada pilar fica um rastro vazio, como atrás das colunas de uma ponte.

O branco quer dizer **pressa**: quanto mais rápida a partícula, mais clara.

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Pares demais | Comparar todas com todas dá 500 bilhões de pares por passo | Uma grade: cada uma só olha os quadradinhos em volta |
| Memória espalhada | O processador passa o tempo esperando os dados chegarem | Cada dado numa coluna contínua, com vizinhas lado a lado |
| Conta de uma em uma | O processador sabe fazer 8 contas juntas e faz uma | Laços que o compilador consegue juntar |
| Threads brigando | Duas somam no mesmo lugar, e uma soma se perde | Cada partícula escreve só na própria linha |
| Passo grande demais | As partículas atravessam umas às outras e o mundo explode | Passo fixo e pequeno: 240 por segundo simulado |

## O caminho de um passo

**Um passo da simulação**

```fluxo
Descobrir em que quadradinho está cada partícula
Arrumar a memória nessa mesma ordem
Somar os empurrões das vizinhas
Andar um tantinho e segurar nas paredes
```

A cada 8 passos, um quadro é desenhado e gravado.

## As pastas

```arvore
particulas/
├── CMakeLists.txt
├── src/
│   ├── tabela.hpp  # o ECS: uma coluna por dado
│   ├── componentes.hpp  # quais dados existem
│   ├── equipe.hpp  # as threads
│   ├── grade.hpp
│   ├── grade.cpp  # quem está perto de quem
│   ├── simulacao.hpp
│   ├── simulacao.cpp  # as regras do mundo
│   ├── cena.hpp  # a represa e os pilares
│   ├── quadro.hpp
│   ├── quadro.cpp  # desenha e grava a imagem
│   └── main.cpp
├── carga/
│   ├── ingenua.hpp  # o jeito óbvio, para comparar
│   └── medir.cpp
└── testes/
    └── testes.cpp
```

```text CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(particulas CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)
if(NOT CMAKE_BUILD_TYPE)
  set(CMAKE_BUILD_TYPE Release)
endif()

option(COM_SIMD "Deixa o compilador fazer 8 contas por vez (AVX2)" ON)
set(VIGIA "" CACHE STRING "Vigia do compilador: address,undefined ou thread")

find_package(Threads REQUIRED)
add_library(nucleo src/grade.cpp src/simulacao.cpp src/quadro.cpp)
target_include_directories(nucleo PUBLIC src)
target_link_libraries(nucleo PUBLIC Threads::Threads)
target_compile_options(nucleo PUBLIC -Wall -Wextra -Wpedantic -Wconversion -Wno-unknown-pragmas)
if(COM_SIMD)
  target_compile_options(nucleo PUBLIC -O3 -march=x86-64-v3 -fopenmp-simd -fno-math-errno -fno-trapping-math)
else()
  target_compile_options(nucleo PUBLIC -O3 -march=x86-64-v3 -fno-tree-vectorize -fno-math-errno -fno-trapping-math)
endif()
if(VIGIA)
  target_compile_options(nucleo PUBLIC -fsanitize=${VIGIA} -g)
  target_link_options(nucleo PUBLIC -fsanitize=${VIGIA})
endif()

add_executable(particulas src/main.cpp)
target_link_libraries(particulas PRIVATE nucleo)

add_executable(medir carga/medir.cpp)
target_link_libraries(medir PRIVATE nucleo)

enable_testing()
add_executable(testes testes/testes.cpp)
target_link_libraries(testes PRIVATE nucleo)
add_test(NAME testes COMMAND testes)
add_test(NAME argumento_errado COMMAND particulas mil)
set_tests_properties(argumento_errado PROPERTIES WILL_FAIL TRUE)
```

O CMake lê esse arquivo e prepara a compilação. Vale olhar três partes:

- `nucleo` é uma biblioteca com tudo, menos o `main`. O programa, o medidor e os testes usam a mesma.
- `COM_SIMD` liga e desliga as 8 contas por vez, para medirmos a diferença.
- `VIGIA` liga os vigias do compilador, que acusam memória inválida e disputa entre threads.

## Experimente

Você precisa de um compilador com C++23 e do CMake. Usamos o GCC 15.2 e o CMake 4.2.

```bash
cmake -S . -B build
cmake --build build -j
./build/particulas 1000000 300 8
```

Os três números são partículas, quadros e threads. Aqui, em 8 threads, saiu isto:

```text
300 quadros de 1000000 partículas com 8 threads: 14.10 ms por passo
11871 partículas saíram pelo ralo
```

São 10 segundos de mundo simulado em 31 de relógio, já com as imagens gravadas. As 300 ocupam 446 MB. Se quiser um vídeo e tiver o `ffmpeg`, ele junta os quadros com `ffmpeg -framerate 30 -i quadros/%04d.bmp video.mp4`. Esse último comando não foi rodado aqui.

> [!sim] Computador mais antigo
>
> O `-march=x86-64-v3` pede um processador com AVX2, comum desde 2013 a 2015. Sem ele, o programa para com “Illegal instruction”. Troque por `-march=native`, que usa o que a sua máquina tiver.

> [!nao] Medir o programa sem otimização
>
> Sem dizer nada, muitos projetos em CMake compilam no modo lento, e a conclusão da medida não vale. Por isso o nosso `CMakeLists.txt` escolhe `Release` quando você não escolhe.

> [!atencao] É física de mentira
>
> As regras imitam o jeito da água, e servem para jogos e efeitos. Não calculam pressão nem viscosidade reais. Ninguém deve projetar uma represa com este programa.
