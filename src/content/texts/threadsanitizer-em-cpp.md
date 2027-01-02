> [!definicao]
>
> O **ThreadSanitizer**, ou **TSan**, é um vigia embutido no programa pelo compilador. Ele anota cada leitura e escrita, com a thread que a fez, e avisa quando duas threads mexeram no mesmo lugar **sem combinar a vez**. É a ferramenta mais eficiente contra [corridas de dados](/conceitos/condicao-de-corrida-e-deadlock-em-cpp).

> [!analogia] A câmera do cruzamento
>
> Um cruzamento sem semáforo passa um ano sem batida, por sorte. A prefeitura instala uma **câmera**. Ela não espera o acidente: anota os **quase**. "Terça, 15h02: o carro azul e a moto entraram juntos." Com essa lista, dá para pôr o semáforo antes da primeira batida.

```animacao
camera-do-cruzamento-cpp
```

## O quase-acidente

Este programa dá a resposta certa quase sempre:

```cpp carga.cpp
#include <print>
#include <string>
#include <thread>

std::string mapa;
bool pronto = false;

int main() {
  std::jthread carregar([] {
    mapa = "tres salas";
    pronto = true;
  });
  std::this_thread::sleep_for(std::chrono::milliseconds(50));
  if (pronto) std::println("{}", mapa);
}
```

```bash
g++ -std=c++23 -O1 -g carga.cpp -o carga && ./carga
```

```text saída
tres salas
```

Funcionou. Agora com o vigia:

```bash
g++ -std=c++23 -O1 -g -fsanitize=thread carga.cpp -o carga_tsan
./carga_tsan
```

```text saída (só as linhas principais)
WARNING: ThreadSanitizer: data race
  Read of size 1 at 0x... by main thread:
    #0 main carga.cpp:14
  Previous write of size 1 at 0x... by thread T1:
    #0 operator() carga.cpp:11
  Location is global 'pronto' of size 1 at 0x...
SUMMARY: ThreadSanitizer: data race carga.cpp:14 in main
```

O relatório inteiro é bem maior e traz um segundo bloco, parecido, para o `mapa`. Como ler:

1. **`data race`**: duas threads, o mesmo lugar, sem combinação.
2. **`Read of size 1 ... by main thread`**: a principal leu. Embaixo, o arquivo e a linha.
3. **`Previous write ... by thread T1`**: a outra escreveu, e em que linha.
4. **`Location is global 'pronto'`**: o nome da variável.

O vigia não viu o erro **acontecer**. Ele viu que nada impede que aconteça. O conserto está em [std::atomic](/conceitos/atomic-em-cpp): um `std::atomic<bool> pronto` resolve, e resolve também a leitura do `mapa`.

```bash
g++ -std=c++23 -O1 -g -fsanitize=thread certo.cpp -o certo && ./certo
```

```text saída
tres salas
```

O `certo.cpp` é o mesmo programa com essa única troca. Silêncio do vigia quer dizer que nada foi encontrado **neste** percurso.

## O que ele pega

| Problema | Pega? |
| --- | --- |
| Duas threads na mesma variável, sem proteção | Sim |
| Chaves pegas em ordens diferentes, risco de [deadlock](/conceitos/condicao-de-corrida-e-deadlock-em-cpp) | Sim, mesmo que não tenha travado |
| Thread que ninguém esperou | Sim |
| [Ordem de memória](/conceitos/ordem-de-memoria-em-cpp) fraca demais | Sim, na maioria dos casos |
| `if (vidas > 0) --vidas;` com `vidas` atômico | **Não**. Não é corrida de dados, é erro de lógica |
| Código que não rodou | Não |

Veja o risco de deadlock em um programa que termina normalmente:

```cpp ordem.cpp
#include <mutex>
#include <print>
#include <thread>

int main() {
  std::mutex mundo, som;
  { std::jthread a([&] { std::scoped_lock x(mundo); std::scoped_lock y(som); }); }
  { std::jthread b([&] { std::scoped_lock x(som); std::scoped_lock y(mundo); }); }   // ao contrário
  std::println("terminou bem");
}
```

```bash
g++ -std=c++23 -O1 -g -fsanitize=thread ordem.cpp -o ordem && ./ordem
```

```text saída (só as linhas principais)
WARNING: ThreadSanitizer: lock-order-inversion (potential deadlock)
  Cycle in lock order graph: M0 (0x...) => M1 (0x...) => M0
terminou bem
```

As duas threads nem rodaram ao mesmo tempo, e ele percebeu a ordem trocada.

## Preço e limites

Pela documentação, o programa fica de **5 a 15 vezes** mais lento e gasta de 5 a 10 vezes mais memória. Não serve para a versão do jogador. Serve para os testes automáticos, rodando a cada mudança.

- Não combina com o [AddressSanitizer](/conceitos/addresssanitizer-e-valgrind-em-cpp) no mesmo programa. Faça duas compilações.
- **Todo** o código precisa ser compilado com a opção, inclusive as bibliotecas. O que ficou de fora pode gerar alarme falso.
- Funciona no Linux e no macOS, com GCC e Clang. O Visual Studio não tem um equivalente.

## Como tirar o máximo

Escreva um teste que **force** o encontro: muitas threads, poucas casas, milhares de voltas. Rode com mais threads do que o jogo usa. Uma corrida que precisa de coincidência no jogo aparece em segundos nesse teste.

> [!atencao] Não cale o vigia
>
> Existe um arquivo de exceções para ignorar avisos. É tentador usá-lo para "aquela corrida que não faz mal". Em C++, toda corrida de dados é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp), e o compilador tem direito de contar com a ausência dela. Reserve a lista para bibliotecas de terceiros.
