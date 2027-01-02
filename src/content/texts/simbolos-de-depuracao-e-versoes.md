> [!definicao]
>
> **Símbolos de depuração** são o mapa entre o programa compilado e o seu código: qual endereço é qual função, em que arquivo e linha. O programa roda sem eles. Quem precisa é o depurador, e quem lê um relatório de falha.

> [!analogia] A planta do encanamento
>
> A casa funciona sem que ninguém olhe a **planta dos canos**. Ela fica na gaveta. No dia do vazamento, o encanador abre a planta e sabe onde quebrar a parede. Só que precisa ser a planta **desta** casa. A da casa do vizinho, que parece igual, manda quebrar no lugar errado.

```animacao
planta-do-encanamento-cpp
```

## Com e sem

```cpp jogo.cpp
#include <cstdio>

struct Robo { int vida; };

int levarDano(Robo* r, int dano) {
  r->vida -= dano;
  return r->vida;
}

int main() {
  Robo faisca{100};
  std::printf("vida: %d\n", levarDano(&faisca, 30));
}
```

```bash
g++ -std=c++23 -O2 -g jogo.cpp -o jogo          # com o mapa dentro
objcopy --only-keep-debug jogo jogo.debug       # copia o mapa para outro arquivo
strip --strip-all -o jogo-publico jogo          # o que vai para o jogador
```

Pergunte aos dois que função mora em um endereço:

```bash
endereco=$(nm jogo | grep levarDano | cut -d' ' -f1)
addr2line -Cfe jogo $endereco
addr2line -Cfe jogo-publico $endereco
addr2line -Cfe jogo.debug $endereco
```

```text saída
levarDano(Robo*, int)
jogo.cpp:5
??
??:0
levarDano(Robo*, int)
jogo.cpp:5
```

O público responde com interrogações. O `jogo.debug`, que ficou em casa, sabe tudo. É assim que se entrega um programa menor, sem nomes internos, e ainda se consegue ler uma queda.

O `-g` **não** deixa o jogo mais lento: o mapa nem é carregado. O que muda a velocidade é o [nível de otimização](/conceitos/niveis-o0-o2-e-o3-em-cpp). Por isso, para publicar, a combinação é `-O2 -g`, o `RelWithDebInfo` do CMake.

## Em cada sistema

| Sistema | Onde ficam | Como separar |
| --- | --- | --- |
| Linux | Dentro do executável | `objcopy`, ou `-gsplit-dwarf` |
| Windows, MSVC | No arquivo `.pdb`, já separado | `/Zi` e `/DEBUG` |
| macOS | Em uma pasta `.dSYM` | `dsymutil` |

No Windows, um erro comum é publicar e jogar fora o `.pdb`. Sem ele, um relatório de falha é uma lista de números.

## A planta certa

Cada montagem recebe uma identidade. No Linux é o **build ID**, gravado no programa e no mapa:

```bash
for a in jogo-publico jogo.debug; do readelf -n $a 2>/dev/null | grep 'Build ID'; done
```

```text saída
    Build ID: fb8f54a40caba29cbebb1fcd34aeaec4c4a90d2a
    Build ID: fb8f54a40caba29cbebb1fcd34aeaec4c4a90d2a
```

Iguais: o mapa serve. Compilar de novo o mesmo código, com outra opção, já dá outro número. No Windows, o `.exe` guarda um código parecido e o nome do `.pdb`.

Em um estúdio, um **servidor de símbolos** guarda os mapas de todas as versões por essa identidade. O Visual Studio e o WinDbg buscam nele sozinhos. Para começar, uma pasta com o número da versão já resolve:

```arvore
simbolos/
├── 1.0.0/
│   ├── faisca.debug
│   └── faisca.pdb
└── 1.0.1/
    ├── faisca.debug
    └── faisca.pdb
```

## O jogo sabe quem é

Toda mensagem de um jogador começa com a mesma pergunta: "qual versão?". Ponha a resposta no programa. O CMake preenche um modelo:

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca VERSION 1.0.1 LANGUAGES CXX)

set(CODIGO "sem-git" CACHE STRING "o commit desta montagem")
configure_file(versao.cpp.in versao.cpp @ONLY)

add_executable(faisca main.cpp ${CMAKE_CURRENT_BINARY_DIR}/versao.cpp)
target_compile_features(faisca PRIVATE cxx_std_23)
```

```cpp versao.cpp.in
extern const char* const versao = "@PROJECT_VERSION@";
extern const char* const codigo = "@CODIGO@";
```

```cpp main.cpp
#include <print>
extern const char* const versao;
extern const char* const codigo;

int main() { std::println("Faísca {} ({})", versao, codigo); }
```

```bash
cmake -B build -DCODIGO=a1b2c3d
cmake --build build && ./build/faisca
```

```text saída
Faísca 1.0.1 (a1b2c3d)
```

No projeto de verdade, o servidor passa o commit: `-DCODIGO=$(git rev-parse --short HEAD)`. Com ele, dá para voltar **exatamente** ao código daquela queda.

Os valores moram em um `.cpp`, e não em um `.h`. Mudou o commit, só um arquivo recompila.

## Como numerar

O costume em bibliotecas é `maior.menor.correção`: o primeiro número muda quando algo **quebra** para quem usa. Em jogos, o jogador não liga para isso. O que ajuda o estúdio é ter dois números:

| Número | Para quem | Exemplo |
| --- | --- | --- |
| Versão | O jogador e as notas de atualização | 1.2 |
| Montagem | A equipe, um a mais a cada pacote | 4817 |

E um terceiro, separado: a [versão do arquivo de save](/conceitos/versoes-do-arquivo-de-save). Ela só muda quando o formato muda.

> [!atencao] Recompilar para obter os símbolos
>
> O jogo caiu, e ninguém guardou o mapa. Alguém volta ao mesmo código e compila outra vez. Parece igual, e uma atualização do compilador ou uma opção diferente desloca tudo. As linhas saem **erradas, com cara de certas**. Guarde o mapa no momento em que o pacote é feito.
