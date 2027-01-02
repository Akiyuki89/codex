> [!definicao]
>
> A **WebGPU** é uma API gráfica moderna, criada para o navegador, que por baixo usa **Vulkan, DirectX 12 ou Metal**. Fora do navegador ela também existe, como biblioteca para C++. Ela é o exemplo mais conhecido de **camada gráfica**: você escreve uma vez, e a camada traduz.

> [!analogia] O despachante
>
> Transferir um carro pede um papel em Minas, outro em São Paulo e um terceiro na Bahia. O **despachante** pergunta o de sempre: nome, placa, comprador. Ele conhece o balcão de cada estado. Você fala com uma pessoa só. Em troca, se surgir um serviço novo em um estado, espera até ele aprender a pedir.

```animacao
despachante-cpp
```

## O problema de três sistemas

Windows quer DirectX 12 ou Vulkan. Linux e Android querem Vulkan. Mac e iPhone querem Metal. Escrever o desenho três vezes significa consertar cada defeito três vezes.

Toda engine grande tem uma camada dessas por dentro. Na Unreal ela se chama RHI. A diferença é que hoje há várias prontas:

| Camada | Característica |
| --- | --- |
| WebGPU, pelas bibliotecas Dawn e wgpu | Um padrão aberto, com o mesmo desenho no navegador e fora dele |
| SDL_GPU | Vem dentro da SDL 3; usa Vulkan, DirectX 12 e Metal |
| [bgfx](/conceitos/bgfx-e-outras-camadas-graficas) | Alcança também as APIs antigas |
| A raylib, com o arquivo `rlgl.h` | Uma cobertura sobre as versões da OpenGL |

## Como é por dentro

A ideia cabe em uma interface. O jogo fala com ela, e cada sistema tem a sua tradução. Nesta miniatura, as "APIs" só escrevem o que fariam:

```cpp camada.cpp
#include <memory>
#include <print>
#include <string>

struct Malha { int id = 0; };                              // um número, e não um ponteiro da API

class Placa {                                              // a língua única
public:
  virtual ~Placa() = default;
  virtual Malha criarMalha(int vertices) = 0;
  virtual void comecar() = 0;
  virtual void desenhar(Malha m, int copias) = 0;
  virtual void terminar() = 0;
};

class PlacaOpenGL : public Placa {
  int proxima = 1;
public:
  Malha criarMalha(int v) override { std::println("  gl: gerar VAO e VBO com {} vértices", v); return {proxima++}; }
  void comecar() override { std::println("  gl: limpar"); }
  void desenhar(Malha m, int n) override { std::println("  gl: ligar VAO {}, desenhar x{}", m.id, n); }
  void terminar() override { std::println("  gl: trocar"); }
};

class PlacaVulkan : public Placa {
  int proxima = 1;
  std::string lista;                                       // aqui os comandos são gravados
public:
  Malha criarMalha(int v) override { std::println("  vk: reservar memória e copiar {} vértices", v); return {proxima++}; }
  void comecar() override { lista = "barreira"; }
  void desenhar(Malha m, int n) override { lista += std::format(", malha {} x{}", m.id, n); }
  void terminar() override { std::println("  vk: enviar lista [{}, barreira]", lista); }
};

void jogo(Placa& placa) {                                  // igual nos dois
  Malha robo = placa.criarMalha(1200), bateria = placa.criarMalha(80);
  placa.comecar();
  placa.desenhar(robo, 1);
  placa.desenhar(bateria, 30);
  placa.terminar();
}

int main() {
  for (bool moderna : {false, true}) {
    std::unique_ptr<Placa> p = moderna ? std::unique_ptr<Placa>(std::make_unique<PlacaVulkan>()) : std::make_unique<PlacaOpenGL>();
    std::println("{}", moderna ? "com a segunda:" : "com a primeira:");
    jogo(*p);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra camada.cpp -o camada && ./camada
```

```text saída
com a primeira:
  gl: gerar VAO e VBO com 1200 vértices
  gl: gerar VAO e VBO com 80 vértices
  gl: limpar
  gl: ligar VAO 1, desenhar x1
  gl: ligar VAO 2, desenhar x30
  gl: trocar
com a segunda:
  vk: reservar memória e copiar 1200 vértices
  vk: reservar memória e copiar 80 vértices
  vk: enviar lista [barreira, malha 1 x1, malha 2 x30, barreira]
```

Repare que a interface tem `comecar` e `terminar`. Ela foi desenhada pensando na API **mais exigente**. Se só a OpenGL fosse levada em conta, não haveria onde gravar a lista nem onde pôr as barreiras. É por isso que as camadas modernas se parecem com a Vulkan emagrecida, e não com a OpenGL.

## A WebGPU por cima

| | OpenGL | WebGPU | Vulkan |
| --- | --- | --- | --- |
| Opções e shaders em um objeto só | Não | Sim | Sim |
| Gravar listas de comandos | Não | Sim | Sim |
| Reservar memória à mão | Não | Não | Sim |
| Escrever barreiras | Não | Não | Sim |
| Confere os erros | Em parte | Sempre | Só com validação |

Os shaders dela são escritos em outra linguagem, a **WGSL**. Este par desenha um triângulo. É um trecho para ler, e não foi executado aqui:

```text
@vertex
fn vertice(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  let cantos = array(vec2f(-0.7, -0.7), vec2f(0.7, -0.7), vec2f(0.0, 0.8));
  return vec4f(cantos[i], 0.0, 1.0);
}

@fragment
fn fragmento() -> @location(0) vec4f {
  return vec4f(1.0, 0.8, 0.0, 1.0);
}
```

A mesma ideia do [triângulo em OpenGL](/conceitos/um-triangulo-em-opengl), com outra gramática.

No navegador, o Chrome e o Edge trazem a WebGPU desde a versão 113. O Safari ganhou na 26, e o Firefox na 141, começando pelo Windows. Nem todo aparelho antigo tem, e um site precisa de um plano B. Há uma visão do lado da web em [WebGL e WebGPU](/conceitos/webgl-e-webgpu).

Em C++, o mesmo código pode virar um programa comum e, com o [Emscripten](/conceitos/webassembly-com-emscripten-em-jogos), uma página.

## Os shaders também precisam de tradução

Cada API quer um formato: SPIR-V, DXIL, MSL, WGSL. Uma camada sem resposta para isso deixa o pior trabalho com você. Pergunte antes de escolher: **em que linguagem escrevo os shaders, e quem os converte?** Na SDL_GPU, por exemplo, existe um projeto irmão, o SDL_shadercross, que faz as conversões.

## Escolher

- Jogo 2D ou 3D modesto, um só programador: raylib, SDL_GPU ou WebGPU.
- Mesmo jogo no navegador e fora dele: WebGPU.
- Motor próprio que quer os recursos mais novos de uma placa: a API direta, com a [sua camada](/conceitos/abstracao-do-renderizador-em-jogos) por cima.

> [!atencao] Escrever a própria camada no primeiro dia
>
> Com uma API só, a interface acaba sendo cópia dela, com outros nomes. Use uma camada pronta ou a API direta. A hora de escrever a sua é quando a **segunda** API for real, e o desenho já estiver funcionando na primeira.
