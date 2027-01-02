> [!definicao]
>
> **Hot reload** é trocar uma peça do jogo **sem fechar o jogo**. Ele percebe que o arquivo mudou no disco, carrega a versão nova e a põe no lugar da antiga. Quem estava usando passa a ver a nova no quadro seguinte.

> [!analogia] Trocar o quadro com a exposição aberta
>
> No museu, um quadro volta do restauro. Não é preciso fechar o prédio. O funcionário tira o antigo e pendura o novo **no mesmo prego**, com a mesma plaquinha. Os visitantes que procuram a "parede 7" continuam achando. Se o quadro novo chegou rasgado, fica o antigo.

```animacao
quadro-na-exposicao-cpp
```

## O tamanho do ganho

Sem isso, acertar a cor do Faísca é: salvar, fechar o jogo, converter, abrir, passar o menu, andar até a sala. Dois minutos por tentativa. Com hot reload, é salvar e olhar para a outra tela. Quem tenta cinquenta vezes acerta melhor que quem tenta três.

## As três peças

**Um arquivo mudou**

```fluxo
Vigiar | Comparar a data de cada arquivo a cada meio segundo
Assentar | Esperar a data parar de mudar: o editor pode estar gravando
Trocar | Carregar ao lado; se deu certo, pôr no mesmo lugar
```

O **lugar** é o truque. Ninguém guarda ponteiro para a textura. Guardam o número do lugar, um [handle](/conceitos/identificadores-handles-guid-e-hash-de-nome), e perguntam o conteúdo na hora de usar.

```cpp vivos.h
#pragma once
#include <filesystem>
#include <functional>
#include <optional>
#include <print>
#include <string>
#include <vector>
namespace fs = std::filesystem;

template <class T>
class Vivos {
  using Data = fs::file_time_type;
  struct Lugar { fs::path arquivo; T valor; Data usada; std::optional<Data> nova; };
  std::vector<Lugar> lugares;
  std::function<std::optional<T>(const fs::path&)> carregar;
public:
  explicit Vivos(decltype(carregar) c) : carregar(std::move(c)) {}

  std::size_t abrir(const fs::path& p, T substituto) {
    std::error_code e;
    lugares.push_back({p, carregar(p).value_or(std::move(substituto)), fs::last_write_time(p, e), {}});
    return lugares.size() - 1;
  }
  const T& ver(std::size_t qual) const { return lugares[qual].valor; }

  void vigiar() {                                            // chame umas duas vezes por segundo
    for (Lugar& l : lugares) {
      std::error_code e;
      Data agora = fs::last_write_time(l.arquivo, e);
      if (e || agora == l.usada) { l.nova.reset(); continue; }   // sumiu por um instante, ou está igual
      if (l.nova != agora) { l.nova = agora; continue; }         // mudou agora: espere a próxima volta
      l.nova.reset();
      l.usada = agora;
      if (auto v = carregar(l.arquivo)) {
        l.valor = std::move(*v);
        std::println("    [trocado: {}]", l.arquivo.string());
      } else {
        std::println("    [não abriu: {}, fica a versão anterior]", l.arquivo.string());
      }
    }
  }
};
```

O teste usa um arquivo de cor no lugar de uma textura. O próprio programa faz o papel da artista, salvando no meio do jogo:

```cpp jogo.cpp
#include <chrono>
#include <fstream>
#include <thread>
#include "vivos.h"

struct Cor { int r = 255, g = 0, b = 255; };                 // rosa: o substituto

std::optional<Cor> lerCor(const fs::path& p) {
  std::ifstream e(p);
  Cor c;
  if (!(e >> c.r >> c.g >> c.b) || c.r > 255 || c.g > 255 || c.b > 255) return std::nullopt;
  return c;
}

int main() {
  auto artista = [](const char* texto) { std::ofstream("faisca.cor") << texto; };
  artista("250 210 40");

  Vivos<Cor> cores(lerCor);
  std::size_t corpo = cores.abrir("faisca.cor", {});         // o Faísca guarda só este número

  for (int volta = 1; volta <= 9; ++volta) {
    if (volta == 3) artista("40 200 250");                   // salvou uma cor nova
    if (volta == 6) artista("40 duzentos 250");              // salvou com erro
    cores.vigiar();
    Cor c = cores.ver(corpo);
    std::println("volta {}: Faísca ({}, {}, {})", volta, c.r, c.g, c.b);
    std::this_thread::sleep_for(std::chrono::milliseconds(50));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

```text saída
volta 1: Faísca (250, 210, 40)
volta 2: Faísca (250, 210, 40)
volta 3: Faísca (250, 210, 40)
    [trocado: faisca.cor]
volta 4: Faísca (40, 200, 250)
volta 5: Faísca (40, 200, 250)
volta 6: Faísca (40, 200, 250)
    [não abriu: faisca.cor, fica a versão anterior]
volta 7: Faísca (40, 200, 250)
volta 8: Faísca (40, 200, 250)
volta 9: Faísca (40, 200, 250)
```

A cor nova foi salva na volta 3 e entrou na 4, depois de a data assentar. O arquivo com erro foi recusado, e o Faísca continuou azul. O jogo não piscou.

## Com textura de verdade

Com a raylib, `carregar` chama `LoadTexture`, e a troca precisa **devolver a antiga**:

```cpp
Texture2D nova = LoadTexture(caminho);
if (IsTextureValid(nova)) {
  UnloadTexture(lugar.valor);      // a antiga sai da placa de vídeo
  lugar.valor = nova;
}
```

Isso tem de acontecer na thread que desenha, **entre** dois quadros. Por isso `vigiar` é chamado no começo do laço, e nunca no meio do desenho.

## O que recarrega bem e o que não

| Peça | Dificuldade | Cuidado |
| --- | --- | --- |
| Textura, som, cor, texto | Baixa | Tamanho novo pode mudar a colisão, se ela vier da imagem |
| Shader | Baixa | Se não compilar, mantenha o antigo e mostre o erro |
| Números de equilíbrio | Baixa | Vale também para quem já nasceu? Decida |
| Malha com esqueleto | Média | A animação tocando espera os mesmos ossos |
| Fase | Alta | Quem já pegou a bateria? Costuma ser melhor reiniciar a fase |
| Script | Média | Tem artigo próprio: [Recarregar scripts](/conceitos/recarregar-scripts-em-execucao) |
| Código C++ | Alta | Ferramentas como o Live Coding da Unreal |

Se o original passa por um conversor, quem vigia é ele: detecta, converte só aquela peça pelo [cache](/conceitos/dependencias-e-cache-de-assets) e avisa o jogo.

> [!nao] Vigiar sem perguntar
>
> Olhar a data de dez mil arquivos duas vezes por segundo pesa. Cada sistema tem um aviso próprio: `inotify` no Linux, `ReadDirectoryChangesW` no Windows e `FSEvents` no macOS. Comece perguntando, e troque quando incomodar.

> [!atencao] Fora da versão do jogador
>
> Vigiar arquivos gasta disco e abre a porta para trocar peças no meio de uma partida em rede. Envolva tudo em um `#ifdef` ou em uma opção que só a versão da equipe liga.
