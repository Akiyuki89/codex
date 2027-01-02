> [!definicao]
>
> **`std::format`** recebe um texto com lacunas, `{ }`, preenche cada uma com um valor e **devolve** um `std::string`. O que vem depois de `:` dentro da lacuna diz **como** escrever: quantas casas, que largura, de que lado alinhar. O `std::println` usa as mesmas regras e mostra na tela.

> [!analogia] O convite com espaços
>
> A gráfica imprime convites com linhas em branco: "Querido ______, a festa é às ____ horas". Alguém preenche. Junto do modelo há instruções miúdas: "nome centralizado", "hora com **dois** algarismos". O modelo é um só, e as regras de preenchimento também.

```animacao
convite-com-lacunas-cpp
```

## As lacunas

```cpp placar.cpp
#include <format>
#include <print>
#include <string>

int main() {
  std::string nome = "Faísca";
  int pontos = 1250;
  double tempo = 73.4567;

  std::string linha = std::format("{} fez {} pontos em {:.1f} s", nome, pontos, tempo);
  std::println("{}", linha);
  std::println("{1} antes de {0}", "segundo", "primeiro");
  std::println("chaves de verdade: {{ }}");
}
```

```bash
g++ -std=c++23 -Wall -Wextra placar.cpp -o placar && ./placar
```

```text saída
Faísca fez 1250 pontos em 73.5 s
primeiro antes de segundo
chaves de verdade: { }
```

Use `std::format` quando quer **guardar** o texto: desenhar na janela do jogo, gravar em arquivo. Números dentro da lacuna, `{0}`, escolhem o valor pela posição. Para escrever uma chave, dobre.

## O que vem depois dos dois-pontos

Primeiro, o que acontece ao pedir um formato que não existe, como `{:%}`:

```cpp formas.cpp
#include <print>

int main() {
  std::println("{:%}", 0.5);
}
```

```bash
g++ -std=c++23 -Wall -Wextra formas.cpp -o formas
```

```text saída
formas.cpp:4:16: error: call to consteval function ‘std::basic_format_string<char, double>("{:%}")’ is not a constant expression
```

O erro apareceu **ao compilar**. Com o `printf` antigo, só se descobriria rodando. Agora os que existem:

```cpp formatos.cpp
#include <print>

int main() {
  std::println("[{:8}] [{:<8}] [{:^8}] [{:>8}]", 42, 42, 42, 42);
  std::println("[{:8}] [{:>8}] [{:*^8}]", "gato", "gato", "gato");
  std::println("{:05} {:+} {:.3f} {:e}", 42, 7, 3.14159, 15000.0);
  std::println("{:x} {:#x} {:b} {:08b}", 255, 255, 10, 10);
}
```

```bash
g++ -std=c++23 -Wall -Wextra formatos.cpp -o formatos && ./formatos
```

```text saída
[      42] [42      ] [   42   ] [      42]
[gato    ] [    gato] [**gato**]
00042 +7 3.142 1.500000e+04
ff 0xff 1010 00001010
```

Sem dizer o lado, números vão para a direita e textos, para a esquerda. A ordem das letrinhas é fixa:

| Pedaço | Exemplo | Quer dizer |
| --- | --- | --- |
| Preenchimento e lado | `*^` | Completa com `*`, centralizado. `<` esquerda, `>` direita |
| Sinal | `+` | Mostra o sinal também nos positivos |
| Prefixo | `#` | Mostra o `0x` do hexadecimal |
| Zeros | `0` | Completa com zeros à esquerda |
| Largura | `8` | Ocupa pelo menos 8 espaços |
| Casas | `.2` | Depois da vírgula. Em texto, corta |
| Tipo | `f` `e` `x` `b` | Decimal, científico, hexadecimal, binário |

## Uma tabela alinhada

```cpp tabela.cpp
#include <print>
#include <string>
#include <vector>

struct Recorde { std::string nome; int pontos; double tempo; };

int main() {
  std::vector<Recorde> placar{{"Faísca", 1250, 73.45}, {"José", 980, 8.1}, {"Pingo", 15, 120.0}};

  const int largura = 10;
  std::println("{:<{}}{:>8}{:>10}", "nome", largura, "pontos", "tempo");
  for (const auto& r : placar) {
    std::println("{:<{}}{:>8}{:>9.1f}s", r.nome, largura, r.pontos, r.tempo);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra tabela.cpp -o tabela && ./tabela
```

```text saída
nome        pontos     tempo
Faísca        1250     73.5s
José           980      8.1s
Pingo           15    120.0s
```

Uma lacuna **dentro** da outra, `{:<{}}`, pega a largura de uma variável. E os acentos não estragam o alinhamento: a conta é por letras na tela, e não por bytes.

## Listas inteiras

Desde o C++23, contêineres aparecem sem laço:

```cpp listas.cpp
#include <map>
#include <print>
#include <string>
#include <vector>

int main() {
  std::vector<double> tempos{16.6667, 17.1, 33.0};
  std::map<std::string, int> mochila{{"chave", 1}, {"bateria", 4}};
  std::println("{}", tempos);
  std::println("{::.1f}", tempos);
  std::println("{}", mochila);
}
```

```bash
g++ -std=c++23 -Wall -Wextra listas.cpp -o listas && ./listas
```

```text saída
[16.6667, 17.1, 33]
[16.7, 17.1, 33.0]
{"bateria": 4, "chave": 1}
```

Com **dois** pares de dois-pontos, `{::.1f}`, a regra vale para cada item da lista.

## O seu tipo na lacuna

Um `std::formatter` ensina a lacuna a mostrar uma struct. O jeito mais curto aproveita um formatador que já existe:

```cpp vida.cpp
#include <format>
#include <print>
#include <string>

struct Vida { int atual, maxima; };

template <>
struct std::formatter<Vida> : std::formatter<std::string> {
  auto format(Vida v, std::format_context& ctx) const {
    std::string barra(v.atual * 10 / v.maxima, '#');
    barra.resize(10, '.');
    return std::formatter<std::string>::format(std::format("{} {}/{}", barra, v.atual, v.maxima), ctx);
  }
};

int main() {
  std::println("Faísca {}", Vida{70, 100});
  std::println("chefe  {:>20}|", Vida{120, 500});
}
```

```bash
g++ -std=c++23 -Wall -Wextra vida.cpp -o vida && ./vida
```

```text saída
Faísca #######... 70/100
chefe    ##........ 120/500|
```

O tipo ganhou largura e alinhamento de presente, porque o trabalho final é do formatador de textos. A sintaxe `template <>` está em [Especialização de templates](/conceitos/especializacao-de-templates-em-cpp).

> [!nao] Sem pedir memória a cada quadro
>
> `std::format` cria um `std::string` novo. Se o placar muda sessenta vezes por segundo, `std::format_to_n(buffer, tamanho, ...)` escreve em um espaço que você já tem. O assunto está em [Evitar alocações no quadro](/conceitos/evitar-alocacoes-no-quadro-em-cpp).

> [!atencao] O texto do formato precisa ser conhecido ao compilar
>
> `std::format(variavel, x)` não compila, porque a conferência acontece antes. Se o modelo vem de um arquivo de traduções, use `std::vformat(modelo, std::make_format_args(x))` e prepare-se para a exceção `std::format_error`.
