> [!definicao]
>
> Um **asset** (peça do jogo) é um arquivo que não é código: imagem, modelo, som, fase. O **asset pipeline** é a linha de produção que leva cada um do **formato de quem cria** ao **formato de quem joga**, conferindo e convertendo no caminho.

> [!analogia] Da jabuticaba à geleia
>
> No quintal, a jabuticaba vem com galho, folha e casca. Ninguém põe isso no pão. Na cozinha ela é lavada, peneirada, cozida e posta em potes iguais, com etiqueta e data. O café da manhã só abre o pote. Se a geleia ficou doce demais, volta-se **ao pé**, e não ao pote.

```animacao
jabuticaba-e-geleia-cpp
```

## Dois públicos, dois arquivos

| | Arquivo do artista | Arquivo do jogo |
| --- | --- | --- |
| Exemplo | `.psd`, `.blend`, `.png` grande, `.wav` | Textura comprimida, malha pronta, áudio compacto |
| Guarda | Camadas, histórico, medidas altas | Só o que aparece |
| Abre em | Segundos, no programa dele | Milésimos, no jogo |
| Vai para o Git | Sim (com [Git LFS](/conceitos/git-lfs-e-arquivos-grandes)) | Não precisa: é refeito |

O erro comum de quem começa é o jogo abrir direto o arquivo do artista. Funciona com cinco imagens. Com cinco mil, a fase leva um minuto para abrir, e cada abertura refaz a mesma conta.

## As paradas da linha

**Da mesa do artista ao jogo**

```fluxo
Exportar | Sai do programa de desenho em um formato aberto, como PNG ou glTF
Importar | O conversor lê e confere tamanho, nome e unidade
Processar | Corta sobras, gera versões menores, comprime
Gravar | Escreve no formato do jogo, com versão
Empacotar | Junta milhares de arquivos em poucos
```

Na Unity, a pasta `Library` guarda o resultado dessa linha. Na Unreal, o passo final se chama *cook*, cozinhar. Os nomes mudam, a divisão não.

## Um conversor pequeno

Vamos fazer um para imagens. O artista entrega o aspirador em uma tela de 1024 × 1024, quase toda vazia. O conversor corta a sobra transparente, **anota de onde cortou** e grava os pontos já prontos para a placa de vídeo.

```cpp formato.h
#pragma once
#include <cstdint>

// Começo de todo arquivo .fimg; os pontos RGBA vêm logo depois.
struct CabecalhoImagem {
  char marca[4] = {'F', 'I', 'M', 'G'};
  std::uint32_t versao = 1;
  std::uint32_t largura = 0, altura = 0;
  std::uint32_t corteX = 0, corteY = 0;             // onde o pedaço ficava na tela original
};
static_assert(sizeof(CabecalhoImagem) == 24);
```

```cpp converter.cpp
#include <filesystem>
#include <fstream>
#include <print>
#include <raylib.h>
#include "formato.h"

int main(int argc, char** argv) {
  if (argc != 3) { std::println("uso: converter entrada.png saida.fimg"); return 2; }
  SetTraceLogLevel(LOG_NONE);
  Image img = LoadImage(argv[1]);                              // não precisa de janela
  if (!img.data) { std::println("{}: não consegui abrir", argv[1]); return 1; }
  ImageFormat(&img, PIXELFORMAT_UNCOMPRESSED_R8G8B8A8);
  int antesL = img.width, antesA = img.height;

  Rectangle util = GetImageAlphaBorder(img, 0.01f);            // onde há algo visível
  if (util.width == 0) { std::println("{}: imagem toda transparente", argv[1]); return 1; }
  ImageCrop(&img, util);

  CabecalhoImagem c;
  c.largura = std::uint32_t(img.width);
  c.altura = std::uint32_t(img.height);
  c.corteX = std::uint32_t(util.x);
  c.corteY = std::uint32_t(util.y);
  std::ofstream s(argv[2], std::ios::binary);
  s.write(reinterpret_cast<const char*>(&c), sizeof c);
  s.write(static_cast<const char*>(img.data), std::streamsize(img.width) * img.height * 4);
  std::println("{}: {}x{} -> {}x{}, cortado em ({}, {})", argv[1], antesL, antesA, c.largura, c.altura, c.corteX, c.corteY);
  UnloadImage(img);
}
```

```bash
g++ -std=c++23 -O2 converter.cpp -o converter -lraylib
./converter aspirador.png aspirador.fimg
./converter asprador.png x.fimg || echo "código de saída: $?"
```

```text saída
aspirador.png: 1024x1024 -> 400x381, cortado em (310, 420)
asprador.png: não consegui abrir
código de saída: 1
```

O conversor avisa com nome e motivo, e devolve um código diferente de zero. Assim a montagem do jogo **para** em vez de seguir com um buraco.

`corteX` e `corteY` são essenciais: sem eles, o aspirador apareceria deslocado na fase.

## O ganho na hora de abrir

```cpp abrir.cpp
#include <chrono>
#include <fstream>
#include <print>
#include <vector>
#include <raylib.h>
#include "formato.h"

template <class F> double ms(F f) {
  double melhor = 1e9;
  for (int i = 0; i < 10; ++i) {
    auto t = std::chrono::steady_clock::now();
    f();
    melhor = std::min(melhor, std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t).count());
  }
  return melhor;
}

int main() {
  SetTraceLogLevel(LOG_NONE);
  std::vector<char> pontos;
  double png = ms([] { Image i = LoadImage("aspirador.png"); UnloadImage(i); });
  double nosso = ms([&] {
    std::ifstream e("aspirador.fimg", std::ios::binary);
    CabecalhoImagem c;
    e.read(reinterpret_cast<char*>(&c), sizeof c);
    pontos.resize(std::size_t(c.largura) * c.altura * 4);
    e.read(pontos.data(), std::streamsize(pontos.size()));
  });
  std::println("PNG: {:.2f} ms   pronto: {:.2f} ms", png, nosso);
  std::println("na placa de vídeo: {} KB antes, {} KB depois", 1024 * 1024 * 4 / 1024, pontos.size() / 1024);
}
```

```bash
g++ -std=c++23 -O2 abrir.cpp -o abrir -lraylib && ./abrir
```

```text saída
PNG: 3.29 ms   pronto: 0.02 ms
na placa de vídeo: 4096 KB antes, 595 KB depois
```

O PNG precisa ser descomprimido ponto por ponto a cada abertura. O nosso já está no formato final. O tempo muda em cada máquina, e a proporção continua grande. Na memória de vídeo, o corte também poupou a maior parte. Dá para ir bem além com [compressão de texturas](/conceitos/compressao-de-texturas-em-jogos).

## Regras que evitam dor de cabeça

- **Uma pasta para originais, outra para convertidos.** Nunca edite um convertido.
- **Todo mundo roda o mesmo conversor.** "Na minha máquina fica bom" some.
- **Mesma entrada, mesma saída.** Sem data nem ordem ao acaso dentro do arquivo. O [cache](/conceitos/dependencias-e-cache-de-assets) depende disso.
- **Confira na entrada.** Imagem com nome errado, modelo de 200 metros e som estéreo onde deveria ser mono são pegos aqui, e não na tela do jogador.

> [!atencao] Exportar à mão vira fila
>
> Se para trocar uma imagem o artista precisa pedir a alguém que rode três programas, ele troca menos imagens, e o jogo fica pior. Entre salvar a imagem e vê-la no jogo deve haver um comando, ou nenhum.
