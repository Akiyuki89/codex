> [!definicao]
>
> São duas respostas para a mesma demora. A **unity build** junta vários `.cpp` em um arquivo grande antes de compilar, e os cabeçalhos são lidos uma vez só. O **include enxuto** ataca o outro lado: cada arquivo inclui **só o que precisa**, e uma mudança atinge menos gente.

> [!analogia] Uma fornada só
>
> O forno demora vinte minutos para esquentar. Assar um biscoito por vez, e deixar esfriar entre um e outro, leva o dia. Dona Lia enche a assadeira: **um aquecimento, trinta biscoitos**. Só que, se **um** saiu sem açúcar, ela esquenta o forno inteiro de novo por causa dele.

```animacao
uma-fornada-so-cpp
```

## Unity build

Não tem relação com a engine Unity. O nome é de "unidade". Por dentro, é um arquivo assim:

```cpp
// gerado pelo CMake
#include "fase1.cpp"
#include "fase2.cpp"
#include "fase3.cpp"
```

Liga-se sem tocar no projeto. Aqui, doze arquivos que usam `<regex>` e `<format>`:

```bash comparar.sh
medir() { local i=$(date +%s%N); cmake --build build -j1 > /dev/null; echo "$1: $(( ($(date +%s%N) - i) / 1000000 )) ms"; }

for modo in OFF ON; do
  rm -rf build
  cmake -B build -DCMAKE_UNITY_BUILD=$modo -DCMAKE_UNITY_BUILD_BATCH_SIZE=12 > /dev/null
  medir "unity $modo, do zero"
  sleep 1; touch fases/fase7.cpp
  medir "unity $modo, mudou um arquivo"
done
```

```text saída
unity OFF, do zero: 12753 ms
unity OFF, mudou um arquivo: 1052 ms
unity ON, do zero: 2023 ms
unity ON, mudou um arquivo: 1064 ms
```

Medido na minha máquina. Do zero, o ganho é grande: os cabeçalhos foram lidos uma vez, e não doze. Mudando **um** arquivo, deu quase empate, porque aqui o peso está todo nos cabeçalhos. Em um projeto real, cada `.cpp` tem muito código próprio, e a unity perde: por causa de um, o pacote inteiro é refeito. O tamanho do pacote (`BATCH_SIZE`) regula isso; o padrão do CMake é 8.

Uso comum: unity ligada no servidor e em quem só quer montar o jogo; desligada para quem está mexendo naquele código. A Unreal faz algo parecido sozinha: tira do pacote os arquivos que você está editando.

## O preço: nomes que se encontram

O que era particular de cada `.cpp` agora divide a mesma casa:

```cpp gato.cpp
static const int velocidade = 90;
int passoDoGato() { return velocidade / 60; }
```

```cpp drone.cpp
static const int velocidade = 240;
int passoDoDrone() { return velocidade / 60; }
```

```cpp junto.cpp
#include "gato.cpp"
#include "drone.cpp"
```

```bash
g++ -c gato.cpp && g++ -c drone.cpp && echo "separados: certo"
g++ -c junto.cpp
```

```text saída
separados: certo
In file included from junto.cpp:2:
drone.cpp:1:18: error: redefinition of ‘const int velocidade’
    1 | static const int velocidade = 240;
      |                  ^~~~~~~~~~
In file included from junto.cpp:1:
gato.cpp:1:18: note: ‘const int velocidade’ previously defined here
    1 | static const int velocidade = 90;
      |                  ^~~~~~~~~~
```

Um `namespace` sem nome não resolve, porque os dois viram o mesmo. Use um [namespace](/conceitos/namespaces-em-cpp) com nome por assunto, `gato::velocidade`. Um arquivo teimoso pode ficar fora do pacote, com a propriedade `SKIP_UNITY_BUILD_INCLUSION`.

Há um risco contrário, mais quieto: o `fase2.cpp` esqueceu um include, e funciona porque o `fase1.cpp` o trouxe. Monte sem unity de vez em quando.

## Include enxuto

Cada `#include` dentro de um **cabeçalho** é cobrado de todos que o usam. Muitos são dispensáveis:

```cpp
// antes: quem inclui jogador.h leva tudo isto
#include "arma.h"
#include "inventario.h"
#include "mapa.h"

// depois: só os nomes
class Arma;
class Mapa;
```

Isso se chama **declaração antecipada**: "existe uma classe com este nome, e é o que você precisa saber agora". Quando ela é suficiente?

| O cabeçalho tem | Precisa do include? |
| --- | --- |
| `Arma* arma;` ou `Arma& arma` | Não, o nome chega |
| `void usar(Arma a);` só declarada | Não |
| `std::unique_ptr<Arma>` | Não, se o destrutor estiver no `.cpp` |
| `Arma arma;` como membro | Sim: é preciso saber o tamanho |
| `class Espada : public Arma` | Sim |
| `arma->atirar()` dentro do cabeçalho | Sim |

O `#include` de verdade vai para o `.cpp`, onde o tipo é usado.

## Descobrir quem arrasta quem

O `g++ -H` mostra a árvore: cada ponto é um nível para dentro. Conte quantos arquivos um cabeçalho traz:

```bash
for c in cstdint string vector regex; do
  echo "#include <$c>" > um.cpp
  echo "$c: $(g++ -std=c++23 -H -c um.cpp 2>&1 | grep -c '^\.')"
done
```

```text saída
cstdint: 29
string: 177
vector: 84
regex: 318
```

O `<regex>` puxa uma multidão. Ele no `.cpp` é um problema de um arquivo; no cabeçalho mais usado do projeto, é de todos.

A ferramenta **include-what-you-use**, feita sobre o Clang, lê o projeto e diz o que sobra e o que falta em cada arquivo. O clang-tidy tem uma regra parecida, a `misc-include-cleaner`.

**Por onde cortar**

```fluxo
Ache o cabeçalho mais incluído | Ele multiplica qualquer peso
Troque include por declaração antecipada | Nos ponteiros e referências
Divida o cabeçalho "tudo.h" | Ninguém usa tudo
Meça de novo | O tempo do zero e o de mudar uma linha
```

> [!atencao] Declarar o que é dos outros
>
> Não escreva `namespace std { class string; }` para fugir de um include: isso é proibido pela linguagem, e quebra na troca de versão. Para a biblioteca padrão existem cabeçalhos leves, como `<iosfwd>`. Declaração antecipada é para as **suas** classes.
