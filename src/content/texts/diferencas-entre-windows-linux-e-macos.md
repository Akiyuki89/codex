> [!definicao]
>
> **Multiplataforma** é o programa que funciona em mais de um sistema. Um executável do Windows não abre direto no Linux nem no macOS. O que se aproveita é o **código**: ele é compilado uma vez para cada sistema, e algumas partes precisam de cuidado.

> [!analogia] Dirigir em outro país
>
> Você sabe dirigir. Chega à Inglaterra e aluga um carro. Volante, freio e acelerador fazem o mesmo de sempre. Só que o volante está **do outro lado**, a placa marca a velocidade em milhas e a rotatória gira ao contrário. Ninguém reaprende a dirigir: aprende uma **lista curta de diferenças**.

```animacao
dirigir-em-outro-pais-cpp
```

## O que não muda

A maior parte do jogo é C++ puro: mover o Faísca, contar baterias, decidir para onde vai o aspirador. A [biblioteca padrão](/conceitos/como-escolher-o-conteiner-em-cpp) também é a mesma, com arquivos, threads e relógio incluídos.

O que muda está nas bordas, onde o programa fala com o sistema:

| Assunto | Windows | Linux | macOS |
| --- | --- | --- | --- |
| Compilador mais usado | MSVC | GCC ou Clang | Clang da Apple |
| Executável | `jogo.exe` | `jogo` | `jogo`, dentro de uma pasta `.app` |
| Biblioteca dinâmica | `.dll` | `.so` | `.dylib` |
| Gráficos da casa | Direct3D | Vulkan, OpenGL | Metal |
| Separador de pastas | `\` (aceita `/`) | `/` | `/` |
| Fim de linha em texto | `\r\n` | `\n` | `\n` |
| `Heroi.png` e `heroi.png` | O mesmo arquivo | Dois arquivos | O mesmo, na formatação padrão do disco |
| Tamanho de `long` em 64 bits | 4 bytes | 8 bytes | 8 bytes |

No macOS, o OpenGL parou na versão 4.1 e a Apple o trata como ultrapassado. Quem quer Vulkan lá usa a MoltenVK, uma camada que o traduz para Metal.

## Perguntar ao compilador

Cada compilador define **macros** que dizem onde ele está. O [pré-processador](/conceitos/o-pre-processador-include-define-e-guardas-em-cpp) escolhe a linha certa:

```cpp onde.cpp
#include <filesystem>
#include <print>

#if defined(_WIN32)
constexpr const char* sistema = "Windows";
constexpr const char* biblioteca = ".dll";
#elif defined(__APPLE__)
constexpr const char* sistema = "macOS ou iOS";
constexpr const char* biblioteca = ".dylib";
#elif defined(__linux__)
constexpr const char* sistema = "Linux (ou Android)";
constexpr const char* biblioteca = ".so";
#else
#error "sistema ainda sem suporte"
#endif

int main() {
  std::println("sistema: {}", sistema);
  std::println("biblioteca dinâmica: {}", biblioteca);
  std::println("separador de pastas: {}", char(std::filesystem::path::preferred_separator));
  std::println("long tem {} bytes", sizeof(long));
}
```

```bash
g++ -std=c++23 -Wall -Wextra onde.cpp -o onde && ./onde
```

```text saída
sistema: Linux (ou Android)
biblioteca dinâmica: .so
separador de pastas: /
long tem 8 bytes
```

Nos outros dois sistemas, as linhas mudam conforme a tabela. Repare que `_WIN32` vale também no Windows de 64 bits, e que o Android define `__linux__`, porque usa o mesmo núcleo. Para separá-los existe `__ANDROID__`.

O `#error` do fim é de propósito. Em um sistema novo, a compilação **para** e mostra o lugar a completar.

## O tropeço mais comum: a maiúscula

O jogo pede `heroi.png`. Na pasta, o arquivo se chama `Heroi.png`. No Windows abre. Aqui, no Linux:

```cpp abrir.cpp
#include <filesystem>
#include <fstream>
#include <print>

int main() {
  std::ofstream("Heroi.png") << "imagem";                    // como o artista salvou
  for (const char* nome : {"Heroi.png", "heroi.png"})
    std::println("{}: {}", nome, std::filesystem::exists(nome) ? "achei" : "não existe");
}
```

```bash
g++ -std=c++23 abrir.cpp -o abrir && ./abrir
```

```text saída
Heroi.png: achei
heroi.png: não existe
```

É a causa número um de "no meu computador funciona". O combinado que resolve: nomes de arquivo **sempre em minúsculas**, sem espaço nem acento, e uma conferência automática que recusa o resto.

## Outras surpresas

- **Cabeçalhos:** `<windows.h>` cria macros chamadas `min` e `max`, que quebram `std::min`. Defina `NOMINMAX` antes de incluí-lo.
- **Inclusões que sobram:** um compilador aceita `std::sort` sem `<algorithm>`, porque outro cabeçalho já o trouxe. O outro não aceita. Inclua tudo o que usar.
- **Avisos diferentes:** cada compilador reclama de coisas que os outros deixam passar. Três compiladores são três revisores.
- **Instalação:** no macOS, um programa baixado da internet precisa ser assinado e registrado na Apple (*notarização*) para abrir sem susto. No Windows, um executável sem assinatura costuma receber um aviso de segurança.

## A ordem que dá menos trabalho

**Chegar a três sistemas**

```fluxo
Escolher bibliotecas que já existem nos três | raylib, SDL e GLFW cuidam da janela
Juntar o que é do sistema em um lugar só | A camada de plataforma
Compilar nos três toda semana | Um servidor faz isso sozinho
Jogar nos três antes de lançar | O compilador não vê a tela
```

A terceira etapa tem artigo próprio: [Integração contínua](/conceitos/integracao-continua-para-cpp).

> [!atencao] Deixar o outro sistema para o fim
>
> Um ano de código escrito só no Windows junta centenas de diferenças pequenas. Corrigidas no dia em que nascem, cada uma custa minutos. Juntas, custam semanas, e logo antes do lançamento.
