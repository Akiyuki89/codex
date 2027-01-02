> [!definicao]
>
> **Reflexão** é o programa conseguir olhar para si mesmo: saber que a classe `ABateria` tem uma variável chamada `Carga`, do tipo `float`. O C++ comum não guarda isso depois de compilado. A Unreal guarda, para toda classe que deriva de **UObject** e traz as macros.

> [!analogia] O raio X da mala
>
> No aeroporto, a mala passa pela esteira e a tela mostra: **um sapato aqui, um livro ali, um frasco no canto**. Ninguém precisou abrir. Mas a máquina só entende o que aparece na chapa. O que estiver embrulhado em papel-alumínio vira uma mancha.

```animacao
raio-x-da-mala-cpp
```

## Para que serve

Tudo isto depende de a engine conhecer as suas variáveis:

- o painel **Details** mostra a `Carga` com uma caixa para digitar;
- o Blueprint enxerga a função `Recolher`;
- o jogo salvo grava e lê os campos;
- a rede envia o que mudou;
- o coletor de lixo segue os ponteiros.

Uma etiqueta, cinco serviços. Sem ela, a variável existe só para o seu C++: é o embrulho de alumínio.

## Fazer uma reflexão à mão

Para perder o mistério, um programa em C++ comum que faz o mesmo em miniatura. Cada classe ganha uma **ficha** com os nomes e a posição dos campos:

```cpp reflexao.cpp
#include <cstddef>
#include <print>
#include <string_view>
#include <vector>

struct Campo { std::string_view nome; std::size_t onde; };    // onde: distância do começo
struct Ficha { std::string_view nome; std::vector<Campo> campos; };

struct Bateria {
  float carga = 25;
  float peso = 2;
  float segredo = 7;                     // ninguém etiquetou este
  static const Ficha& ficha() {
    static const Ficha f{"Bateria", {{"carga", offsetof(Bateria, carga)},
                                     {"peso", offsetof(Bateria, peso)}}};
    return f;
  }
};

// Esta parte não conhece Bateria: só recebe um endereço e uma ficha.
float* achar(void* objeto, const Ficha& f, std::string_view nome) {
  for (const Campo& c : f.campos)
    if (c.nome == nome) return reinterpret_cast<float*>(static_cast<std::byte*>(objeto) + c.onde);
  return nullptr;
}

void painel(void* objeto, const Ficha& f) {
  std::println("[{}]", f.nome);
  for (const Campo& c : f.campos) std::println("  {:<6} = {}", c.nome, *achar(objeto, f, c.nome));
}

int main() {
  Bateria b;
  painel(&b, Bateria::ficha());
  if (float* p = achar(&b, Bateria::ficha(), "carga")) *p = 80;      // como o editor faz
  std::println("segredo foi achado? {}", achar(&b, Bateria::ficha(), "segredo") != nullptr);
  painel(&b, Bateria::ficha());
}
```

```bash
g++ -std=c++23 -Wall -Wextra reflexao.cpp -o reflexao && ./reflexao
```

```text saída
[Bateria]
  carga  = 25
  peso   = 2
segredo foi achado? false
[Bateria]
  carga  = 80
  peso   = 2
```

A função `painel` mostrou e mudou uma `Bateria` sem saber o que é uma `Bateria`. O `segredo` ficou invisível, porque não entrou na ficha.

## Quem escreve a ficha na Unreal

Escrever a ficha à mão cansa, e um dia alguém esquece um campo. Na Unreal quem faz isso é a **Unreal Header Tool** (UHT), um programa que roda **antes** do compilador:

**O que acontece ao compilar**

```fluxo
Seu Bateria.h | Com UCLASS, UPROPERTY e GENERATED_BODY
UHT lê o arquivo | Procura as macros, não entende C++ inteiro
Bateria.generated.h | O código extra que ela escreve
Compilador | Junta tudo no módulo
```

Por isso o `#include "Bateria.generated.h"` tem de ser **o último** da lista, e o `GENERATED_BODY()` vai dentro da classe: é ali que o código gerado entra.

A ficha pronta é um objeto do tipo `UClass`. Você chega nela por `ABateria::StaticClass()`, ou por `Objeto->GetClass()` quando só tem o ponteiro. Dela vem também a conversão segura:

```cpp Robo.cpp trecho
if (ABateria* Bateria = Cast<ABateria>(OutroActor)) {   // nulo se não for uma bateria
  Bateria->Recolher();
}
```

## O objeto-modelo

Cada classe tem um objeto especial, criado quando o módulo carrega: o **CDO** (*Class Default Object*). Ele guarda os valores de fábrica. Ao nascer, um objeto novo copia o modelo, e o arquivo da fase grava **só o que for diferente** dele.

Isso muda duas coisas no seu código:

1. O construtor roda para fazer o modelo, **fora do jogo**. Nele, só valores iniciais e componentes. Nada de procurar outros objetos ou tocar som: isso é do `BeginPlay`.
2. Se você muda o valor de fábrica, os objetos já colocados na fase que ainda usavam o valor antigo recebem o novo.

Objetos que não vão para a fase nascem com `NewObject<UInventario>(this)`, que recebe o dono entre parênteses. Construtor de `UObject` não recebe argumentos.

> [!nao] E a reflexão do C++26?
>
> O C++26, com publicação oficial pendente em janeiro de 2027, traz um jeito próprio de listar campos, tratado em [Reflexão em C++](/conceitos/reflexao-em-cpp). A Unreal tem o dela há muitos anos, com serviços em volta. Um não substitui o outro dentro da engine.

> [!atencao] Mexeu no .h, compile de verdade
>
> A ficha nasce do cabeçalho. Ao criar ou renomear uma `UPROPERTY`, feche o editor e compile pelo Visual Studio. E um campo renomeado é, para a engine, **outro campo**: o valor que estava salvo nas fases some, a menos que você declare um redirecionamento no `.ini`.
