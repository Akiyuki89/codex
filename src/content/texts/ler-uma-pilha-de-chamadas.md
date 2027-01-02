> [!definicao]
>
> A **pilha de chamadas** é a lista das funções que estavam abertas em um instante: a que rodava, quem a chamou, quem chamou essa, até o `main`. Cada linha é um **quadro** (*frame*), com o nome, os valores recebidos, o arquivo e a linha.

> [!analogia] "Quem mandou?"
>
> O aprendiz está pintando o carrinho de verde, e era azul. "Quem mandou?" A Bia. Bia, quem mandou? O Caio leu na ficha. Caio, quem escreveu a ficha? Ao chegar no fim, aparece: a **encomenda** dizia azul, e a ficha foi copiada errada. O pincel estava na mão do aprendiz. O erro, dois andares abaixo.

```animacao
quem-mandou-cpp
```

## Uma pilha de verdade

```cpp loja.cpp
#include <map>
#include <string>
#include <vector>

struct Item { std::string nome; int preco; };

int precoDe(const std::map<std::string, Item>& tabela, const std::string& nome) {
  return tabela.at(nome).preco;
}

int totalDaCompra(const std::map<std::string, Item>& tabela, const std::vector<std::string>& cesta) {
  int total = 0;
  for (const auto& nome : cesta) total += precoDe(tabela, nome);
  return total;
}

int main() {
  const std::map<std::string, Item> tabela{{"bateria", {"bateria", 10}}, {"mola", {"mola", 25}}};
  return totalDaCompra(tabela, {"bateria", "moeda"});
}
```

```bash
g++ -std=c++23 -g -O0 loja.cpp -o loja
gdb -batch -ex run -ex bt ./loja
```

```text saída
terminate called after throwing an instance of 'std::out_of_range'
  what():  map::at
Program received signal SIGABRT, Aborted.
#0  __pthread_kill_implementation (threadid=<optimized out>, signo=6, no_tid=0) at …/nptl/pthread_kill.c:44
#1  __pthread_kill_internal (threadid=<optimized out>, signo=6) at …/nptl/pthread_kill.c:89
#2  __GI___pthread_kill (threadid=<optimized out>, signo=signo@entry=6) at …/nptl/pthread_kill.c:100
#3  0x… in __GI_raise (sig=sig@entry=6) at …/sysdeps/posix/raise.c:26
#4  0x… in __GI_abort () at …/stdlib/abort.c:77
#5  0x… in ?? () from libstdc++.so.6
#6  0x… in ?? () from libstdc++.so.6
#7  0x… in std::terminate() () from libstdc++.so.6
#8  0x… in __cxa_throw () from libstdc++.so.6
#9  0x… in std::__throw_out_of_range(char const*) () from libstdc++.so.6
#10 0x… in std::map<std::__cxx11::basic_string<char, std::char_traits<char>, std::allocator<char> >, Item, std::less<std::__cxx11::basic_string<char, std::char_traits<cha
#11 0x… in precoDe (tabela=std::map with 2 elements = {...}, nome="moeda") at loja.cpp:8
#12 0x… in totalDaCompra (tabela=std::map with 2 elements = {...}, cesta=std::vector of length 2, capacity 2 = {...}) at loja.cpp:13
#13 0x… in main () at loja.cpp:19
```

Assusta, e três passos dão conta. (Os endereços viraram `0x…` e a linha 10 foi cortada, porque é comprida.)

**1. Leia a mensagem.** `std::out_of_range`, lançada por `map::at`. Alguém pediu uma chave que não existe.

**2. Pule o que não é seu.** As linhas com `abort`, `__cxa_throw` e `std::` são a maquinaria do erro. Desça até a primeira com um arquivo **do projeto**: `precoDe`, em `loja.cpp`.

**3. Pergunte de andar em andar.** `precoDe` só usou o nome que recebeu. Quem mandou? `totalDaCompra`, com a cesta. Quem montou a cesta? O `main`, com `"moeda"` no lugar de `"mola"`. Foi ali.

O conserto apressado seria trocar o `at` por algo que não reclame. O jogo pararia de cair e venderia uma moeda por nada.

## Pistas de longe

Antes de abrir o código, a forma da pilha já diz algo:

| O que se vê | O que costuma ser |
| --- | --- |
| `this=0x0` | Chamou um método em um ponteiro nulo |
| Endereço pequeno, como `0x18` | Ponteiro nulo **mais** a posição do campo |
| `0xdddddddd` ou `0xfeeefeee` | Objeto já apagado (Windows, Debug) |
| A mesma função centenas de vezes | [Recursão](/conceitos/recursao-e-a-pilha-de-chamadas-em-cpp) sem fim |
| `free` ou `malloc` no alto | Memória estragada **antes**, em outro lugar |
| `__cxa_pure_virtual` | Método virtual chamado em objeto pela metade |
| Só o driver da placa de vídeo | Dado ruim enviado a ela, quadros atrás |
| `??` em todas as linhas | Faltam os símbolos, ou a pilha foi destruída |

A linha do `malloc` engana muita gente. Ela foi só a **vítima**. O culpado escreveu fora do lugar minutos antes, e quem o acha é o [AddressSanitizer](/conceitos/addresssanitizer-e-valgrind-em-cpp).

## Quando faltam andares

Com `-O2`, funções pequenas são coladas dentro das outras (*inlining*). O depurador às vezes as mostra com uma marca, e às vezes elas somem. Variáveis viram `<optimized out>`. Para ter pilhas confiáveis em uma versão otimizada, acrescente `-fno-omit-frame-pointer`, que custa quase nada.

## Muitas threads

Um jogo tem várias pilhas ao mesmo tempo. No GDB, `thread apply all bt` mostra todas. Comece pela que **caiu**. Em um travamento, procure duas paradas em `lock` ou `wait`: provavelmente uma espera a outra.

## O programa mostra a própria pilha

Desde o C++23 a biblioteca padrão sabe tirar essa foto. É ótimo dentro do seu `assert`:

```cpp foto.cpp
#include <print>
#include <stacktrace>

void conferir(bool certo) {
  if (certo) return;
  std::println("regra quebrada em:");
  for (const auto& q : std::stacktrace::current(1))            // pula este próprio andar
    if (!q.source_file().empty() && q.source_line() > 0) std::println("  {} linha {}", q.description(), q.source_line());
}

void mover(int casas) { conferir(casas >= 0); }
void turno() { mover(-2); }

int main() { turno(); }
```

```bash
g++ -std=c++23 -g foto.cpp -o foto -lstdc++exp && ./foto
```

```text saída
regra quebrada em:
  mover(int) linha 11
  turno() linha 12
  main linha 14
  __libc_start_call_main linha 59
  __libc_start_main_impl linha 360
```

As duas últimas linhas são do sistema, que chama o `main`. No GCC 15 é preciso ligar a biblioteca `stdc++exp`. Tirar a foto leva tempo: use em erros, e não a cada quadro.

```ramos
Por onde começo a ler?
Há uma mensagem de exceção -> Leia antes da pilha
Vejo uma função minha perto do alto -> Abra nela e olhe os valores
Só há biblioteca e sistema -> Desça até a primeira linha do projeto
Tudo são interrogações -> Ache os símbolos da versão
Nada faz sentido -> Suspeite de memória estragada e chame o ASan
```

Quem vem de outras linguagens encontra o mesmo raciocínio em [Ler uma stack trace](/conceitos/ler-uma-stack-trace).

> [!atencao] Consertar na linha de cima
>
> A queda foi em `alvo->vida`, e o impulso é pôr um `if (alvo)` ali. Às vezes é o certo. Quase sempre a pergunta melhor está dois andares abaixo: **por que** o alvo chegou nulo? Sem a resposta, o erro só muda de endereço.
