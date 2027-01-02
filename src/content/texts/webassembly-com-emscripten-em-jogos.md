> [!definicao]
>
> **WebAssembly** é um formato de programa que os navegadores sabem rodar, com velocidade próxima à de um programa comum. O **Emscripten** é o compilador que transforma C++ nesse formato e cria também a página que o carrega.

> [!analogia] O caminhão-cozinha
>
> O restaurante fica longe, e pouca gente atravessa a cidade. Um dia a dona monta um **caminhão-cozinha** e estaciona na rua do freguês. As receitas são as mesmas. Só que na rua há **regras**: o espaço é pequeno, o barulho tem hora e não se pode bloquear a passagem. Quem bloqueia é mandado embora.

```animacao
caminhao-cozinha-cpp
```

## O que o navegador não deixa

| No computador | No navegador |
| --- | --- |
| O `while` do jogo roda até a pessoa sair | A página congela enquanto ele não devolve o controle |
| Abre arquivos do disco | Só enxerga os que vieram no pacote |
| Som desde a abertura | Só depois de um clique ou toque |
| Threads à vontade | Só com dois cabeçalhos especiais no servidor |
| OpenGL 4.6 | WebGL 2, parecido com o OpenGL ES 3 |
| Quantos gigabytes quiser | A pessoa espera baixar: conte em megabytes |

## Virar o laço do avesso

A mudança obrigatória é a primeira. Em vez de você mandar no laço, entrega uma função, e o navegador a chama **a cada quadro**. Para servir nos dois mundos, separe o corpo do laço:

```cpp faisca.cpp
#include <print>
#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#endif

struct Jogo {
  int quadros = 0;
  float x = 0;
  bool rodando = true;
};

void umQuadro(void* dado) {                         // ler entrada, atualizar e desenhar
  Jogo& jogo = *static_cast<Jogo*>(dado);
  ++jogo.quadros;
  jogo.x += 2.5f;
  if (jogo.quadros == 4) jogo.rodando = false;
  std::println("quadro {}: x = {}", jogo.quadros, jogo.x);
#ifdef __EMSCRIPTEN__
  if (!jogo.rodando) emscripten_cancel_main_loop();
#endif
}

int main() {
  static Jogo jogo;                                 // static: continua existindo depois do main
#ifdef __EMSCRIPTEN__
  emscripten_set_main_loop_arg(umQuadro, &jogo, 0, true);
#else
  while (jogo.rodando) umQuadro(&jogo);
#endif
}
```

No computador, tudo igual ao de sempre:

```bash
g++ -std=c++23 -Wall -Wextra faisca.cpp -o faisca && ./faisca
```

```text saída
quadro 1: x = 2.5
quadro 2: x = 5
quadro 3: x = 7.5
quadro 4: x = 10
```

Na chamada do Emscripten, o `0` pede "no ritmo da tela", e o `true` avisa que o que vem depois dela no `main` não deve rodar.

Quem usa a SDL 3 tem um atalho: as funções `SDL_AppInit`, `SDL_AppIterate` e `SDL_AppEvent`. Você escreve essas três no lugar do `main`, e a SDL faz a troca do laço em cada sistema.

Há também a opção `-sASYNCIFY`, que permite manter o `while` original. Ela deixa o programa maior e mais lento. Serve para provar uma ideia, e a raylib a usa nos exemplos dela.

## Compilar

Estes comandos seguem a documentação do Emscripten e da raylib. Não foram executados aqui: pedem a instalação do **emsdk**, que é grande. Com ele pronto, `emcmake` prepara o CMake para o navegador:

```bash
emcmake cmake -B build-web -DPLATFORM=Web -DCMAKE_BUILD_TYPE=Release
cmake --build build-web
emrun build-web/faisca.html
```

O `-DPLATFORM=Web` é da raylib. No seu `CMakeLists.txt`, peça a página e o pacote de arquivos:

```cmake
if(EMSCRIPTEN)
  set_target_properties(faisca PROPERTIES SUFFIX ".html")
  target_link_options(faisca PRIVATE
    -sALLOW_MEMORY_GROWTH=1
    "--preload-file" "${CMAKE_SOURCE_DIR}/recursos@/recursos")
endif()
```

| Arquivo gerado | O que é |
| --- | --- |
| `faisca.html` | A página, que você pode trocar por uma sua |
| `faisca.js` | A ponte entre o navegador e o programa |
| `faisca.wasm` | O seu C++ compilado |
| `faisca.data` | O pacote com as imagens e os sons |

Abrir o `.html` com dois cliques não funciona: o navegador recusa buscar os outros arquivos do disco. É preciso um servidor, mesmo local. O `emrun` faz esse papel.

## O save

Um arquivo gravado com `fstream` vive na memória e **some** ao fechar a aba. Para guardar, monte a pasta com o IDBFS, o sistema de arquivos que usa o banco de dados do navegador, e chame `FS.syncfs` depois de gravar. E conte com a hipótese de a pessoa limpar os dados: um botão de exportar o save ajuda.

## Publicar

O itch.io aceita um `.zip` com esses arquivos e mostra o jogo na própria página. Comprima as imagens e o som, e mostre uma barra de carregamento: cada segundo de tela vazia faz gente desistir.

Jogos com threads precisam que o servidor envie os cabeçalhos COOP e COEP, que isolam a página. Se você não precisa de threads, desligue-as e evite o problema.

> [!atencao] O clique que acorda o som
>
> O navegador bloqueia áudio antes do primeiro gesto da pessoa. Quem testa clicando em tudo nem percebe. Abra o jogo com uma tela de "Clique para começar": ela resolve o som e ainda garante que o teclado vai para o jogo, e não para a página.
