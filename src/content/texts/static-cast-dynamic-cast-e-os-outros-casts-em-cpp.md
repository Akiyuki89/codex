> [!definicao]
>
> Um **cast** é uma conversão pedida por escrito: "trate este valor como sendo do tipo tal". O C++ tem vários, com nomes longos de propósito, para que apareçam na leitura e digam **que tipo de conversão** é aquela.

> [!analogia] Trocar a etiqueta da caixa
>
> Uma caixa chegou com a etiqueta "parafusos". Há vários jeitos de tratá-la como outra coisa. **Despejar em um pote menor**: cabe, com alguma perda. **Abrir e conferir** antes de mudar a etiqueta. **Arrancar o aviso** "não abrir". Ou **colar outra etiqueta por cima** e torcer. Só os dois primeiros deixam seu Tião dormir.

```animacao
etiquetas-da-caixa-cpp
```

## static_cast: a conversão do dia a dia

```cpp numeros.cpp
#include <print>

enum class Estado { parado, andando };

int main() {
  int acertos = 7, tiros = 9;
  std::println("{}", acertos / tiros);
  std::println("{:.2f}", static_cast<double>(acertos) / tiros);

  double x = 12.9;
  std::println("{}", static_cast<int>(x));

  std::println("{}", static_cast<int>(Estado::andando));
}
```

```bash
g++ -std=c++23 -Wall -Wextra numeros.cpp -o numeros && ./numeros
```

```text saída
0
0.78
12
1
```

Sem a conversão, a divisão de inteiros deu zero. E repare: `12.9` virou `12`. Converter para inteiro **corta**, não arredonda. O compilador resolve tudo antes de rodar, sem conferir nada depois.

## dynamic_cast: perguntar ao objeto

Você tem uma referência para a base e quer saber se, por baixo, é um chefe:

```cpp pergunta.cpp
#include <memory>
#include <print>
#include <vector>

struct Inimigo { virtual ~Inimigo() = default; };
struct Aspirador : Inimigo {};
struct Chefe : Inimigo { int escudo = 500; };

int main() {
  std::vector<std::unique_ptr<Inimigo>> fase;
  fase.push_back(std::make_unique<Aspirador>());
  fase.push_back(std::make_unique<Chefe>());

  for (const auto& e : fase) {
    if (auto* chefe = dynamic_cast<Chefe*>(e.get())) {
      std::println("é o chefe, escudo {}", chefe->escudo);
    } else {
      std::println("não é o chefe");
    }
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra pergunta.cpp -o pergunta && ./pergunta
```

```text saída
não é o chefe
é o chefe, escudo 500
```

- Com **ponteiro**, a resposta "não é" vem como `nullptr`.
- Com **referência**, `dynamic_cast<Chefe&>(e)`, não há referência vazia, então ele lança a [exceção](/conceitos/excecoes-e-noexcept-em-cpp) `std::bad_cast`.
- A classe base precisa ter pelo menos uma função virtual. É na [vtable](/conceitos/a-vtable-como-a-chamada-virtual-acontece-em-cpp) que a resposta está escrita.

O `static_cast<Chefe*>` também compila, mas **acredita** em você. Se for um aspirador, ler o `escudo` é comportamento indefinido.

Antes de usar, pense se a pergunta é necessária. Uma função virtual `tem_escudo()` costuma ser melhor do que perguntar o tipo.

## bit_cast: os mesmos bytes, outro olhar

Às vezes se quer ver os bits de um `float`, para gravar em arquivo ou enviar pela rede:

```cpp bits.cpp
#include <bit>
#include <cstdint>
#include <print>

int main() {
  float um = 1.0f;
  auto bits = std::bit_cast<std::uint32_t>(um);
  std::println("{:#010x}", bits);
  std::println("{}", std::bit_cast<float>(bits));
}
```

```bash
g++ -std=c++23 -Wall -Wextra bits.cpp -o bits && ./bits
```

```text saída
0x3f800000
1
```

Ele **copia** os bytes para o tipo novo, e os dois precisam ter o mesmo tamanho. `static_cast<std::uint32_t>(um)` faria outra coisa: converteria o valor e daria 1.

## Os dois que pedem explicação

| Cast | O que faz | Uso aceitável |
| --- | --- | --- |
| `const_cast` | Tira o `const` | Chamar uma biblioteca antiga que esqueceu de escrever `const` e não altera nada |
| `reinterpret_cast` | Finge que um endereço é de outro tipo | Entregar bytes a uma função de arquivo, de rede ou da placa de vídeo |

Mudar um valor que nasceu `const` através de `const_cast` é comportamento indefinido. Ler um `float` como se fosse `int` por `reinterpret_cast`, também: para isso existe o `std::bit_cast`.

## E o cast antigo?

`(int)x` veio do C. Ele tenta, em ordem, `const_cast`, `static_cast` e `reinterpret_cast`, e usa o primeiro que compilar. Você não fica sabendo qual foi. Há um aviso para encontrar os que sobraram:

```cpp antigo.cpp
#include <print>

int main() {
  double vida = 9.7;
  std::println("{}", (int)vida);
}
```

```bash
g++ -std=c++23 -Wold-style-cast antigo.cpp -o antigo
```

```text saída
antigo.cpp:5:27: warning: use of old-style cast to ‘int’ [-Wold-style-cast]
```

## Qual usar

```ramos
O que você quer?
Converter número, enum ou um tipo em outro parecido -> static_cast
Saber se a base é, de verdade, aquela filha -> dynamic_cast, depois de pensar em uma função virtual
Ver os bytes de um valor como outro tipo -> bit_cast
Tirar um const -> Conserte a função que não prometeu. Só então, const_cast
Nada acima serve -> reinterpret_cast, com um comentário dizendo por quê
```

> [!atencao] Cast para calar aviso
>
> O compilador avisou que um número grande não cabe no menor, e a pessoa escreveu um `static_cast` para ele ficar quieto. O número continua não cabendo. Primeiro confirme que o valor cabe; o cast vem depois, como registro de que você conferiu.
