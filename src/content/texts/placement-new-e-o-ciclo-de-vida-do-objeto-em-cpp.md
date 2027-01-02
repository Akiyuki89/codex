> [!definicao]
>
> O `new` comum faz **dois** trabalhos: pega memória e constrói um objeto nela. O **placement new** ("new com lugar marcado") faz só o segundo: constrói o objeto em um endereço que **já é seu**. Ele separa duas ideias que costumam andar juntas: **ter espaço** e **ter um objeto**.

> [!analogia] O terreno e a casa
>
> Comprar um **terreno** não é ter uma casa: ali só há chão. **Construir** é outro passo. Um dia você pode **demolir** a casa, e o terreno continua seu, pronto para outra. E vender o terreno com gente morando dentro dá confusão: antes, a casa precisa ser esvaziada.

```animacao
terreno-e-casa-cpp
```

## Os quatro passos, separados

```cpp terreno.cpp
#include <cstddef>
#include <memory>
#include <new>
#include <print>
#include <string>

struct Casa {
  std::string dono;
  explicit Casa(std::string d) : dono(std::move(d)) { std::println("constrói a de {}", dono); }
  ~Casa() { std::println("demole a de {}", dono); }
};

int main() {
  alignas(Casa) std::byte terreno[sizeof(Casa)];
  std::println("tenho {} bytes de terreno e nenhuma casa", sizeof(terreno));

  Casa* casa = new (terreno) Casa("Lia");
  std::println("mora aqui: {}", casa->dono);
  casa->~Casa();

  casa = std::construct_at(reinterpret_cast<Casa*>(terreno), "Beto");
  std::println("mora aqui: {}", casa->dono);
  std::destroy_at(casa);
}
```

```bash
g++ -std=c++23 -Wall -Wextra terreno.cpp -o terreno && ./terreno
```

```text saída
tenho 32 bytes de terreno e nenhuma casa
constrói a de Lia
mora aqui: Lia
demole a de Lia
constrói a de Beto
mora aqui: Beto
demole a de Beto
```

Duas casas no mesmo terreno, uma depois da outra. O par antigo é `new (endereço) Tipo(...)` com `p->~Tipo()`. O par novo, do C++20, é `std::construct_at` com `std::destroy_at`. Fazem o mesmo; prefira o novo.

| Passo | Quem faz no `new` comum | Aqui |
| --- | --- | --- |
| Pegar o espaço | `new` | O array `terreno` |
| Construir | `new` | `construct_at` |
| Destruir | `delete` | `destroy_at` |
| Devolver o espaço | `delete` | O fim do bloco |

O `alignas(Casa)` garante que o terreno comece em um endereço aceito pelo tipo; veja [Alinhamento](/conceitos/alinhamento-e-padding-em-cpp).

## Quem usa isso todo dia

O `std::vector`. Ele reserva espaço para muitos e constrói só os que existem:

```cpp reserva.cpp
#include <print>
#include <vector>

struct Robo {
  int id;
  explicit Robo(int n) : id(n) { std::println("constrói {}", id); }
};

int main() {
  std::vector<Robo> robos;
  robos.reserve(100);
  std::println("cabem {}, existem {}", robos.capacity(), robos.size());
  robos.emplace_back(1);
  std::println("cabem {}, existem {}", robos.capacity(), robos.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra reserva.cpp -o reserva && ./reserva
```

```text saída
cabem 100, existem 0
constrói 1
cabem 100, existem 1
```

Terreno para cem robôs, e **um** construído. O `emplace_back` constrói o objeto direto no terreno dele, sem passar por uma cópia.

## As fases da vida

**A vida de um objeto**

```fluxo
Espaço | Bytes sem sentido. Não é um objeto ainda
Construtor começa | Os campos são preenchidos, um a um
Construtor termina | A partir daqui, o objeto existe
Uso | Só nesta fase é permitido ler e chamar métodos
Destrutor começa | A vida acabou, mesmo que os bytes continuem ali
Espaço | Pode receber outro
```

Usar o objeto **antes** de nascer ou **depois** de morrer é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp), mesmo com o terreno intacto.

## Os enganos desta área

**Esquecer de demolir.** Sem o `destroy_at`, o texto `dono` nunca devolve a memória dele.

**Usar `delete`.** O `delete` tenta devolver o espaço ao heap, e este veio de um array na stack:

```cpp errado.cpp
#include <cstddef>
#include <new>

struct Casa { int quartos = 2; };

int main() {
  alignas(Casa) std::byte terreno[sizeof(Casa)];
  Casa* casa = new (terreno) Casa;
  delete casa;
}
```

```bash
g++ -std=c++23 -Wall -Wextra -c errado.cpp 2>&1 | grep warning
```

```text saída
errado.cpp:9:10: warning: ‘void operator delete(void*, std::size_t)’ called on unallocated object ‘terreno’ [-Wfree-nonheap-object]
```

**Construir por cima de quem ainda vive.** A casa antiga não é demolida, só soterrada. O destrutor dela não roda.

## Uma arena com objetos de verdade

Juntando com a [arena](/conceitos/alocadores-arena-pool-e-stack-em-cpp): o alocador dá o terreno, e o `construct_at` ergue a casa.

```text a receita
void* lugar = arena.pegar(sizeof(Inimigo), alignof(Inimigo));
auto* inimigo = std::construct_at(static_cast<Inimigo*>(lugar), "gato", 5);
// ...
std::destroy_at(inimigo);
arena.esvaziar();
```

```ramos
Você precisa de placement new?
Quero uma lista com espaço reservado -> Não. reserve e emplace_back
Quero um objeto que pode não existir ainda -> Não. optional faz isso, sem heap
Estou escrevendo um alocador, um pool ou um contêiner -> Sim
```

> [!nao] Reaproveitar sem destruir
>
> Muitos pools de jogos não destroem nada: mantêm todas as balas vivas desde o começo e só marcam quais estão ativas. Se reiniciar é pôr a posição e a velocidade de novo, esse caminho evita o assunto inteiro.

> [!atencao] O destrutor à mão só tem este uso
>
> Chamar `objeto.~Tipo()` em uma variável comum faz com que ela seja destruída **duas vezes**: agora, e na chave que fecha o bloco. Se você escreveu um destrutor à mão e não usou placement new, algo está errado.
