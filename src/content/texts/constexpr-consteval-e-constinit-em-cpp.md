> [!definicao]
>
> As três palavras tratam de **fazer a conta antes**. Uma função **`constexpr`** *pode* ser calculada pelo compilador. Uma **`consteval`** *só* pode ser calculada por ele. E **`constinit`** exige que uma variável global já nasça com valor, sem impedir que mude depois.

> [!analogia] A tabuada na contracapa
>
> O caderno já vem com a tabuada **impressa** na contracapa. Alguém fez aquelas contas uma vez, na gráfica. O aluno olha e copia. Não é que ele calcule mais rápido: ele **não calcula**. E se a gráfica errar uma conta, o erro aparece na revisão, antes de o caderno chegar à escola.

```animacao
tabuada-impressa-cpp
```

## Uma função, dois momentos

Um valor `constexpr` já apareceu em [const e constexpr](/conceitos/const-e-constexpr-em-cpp). A novidade aqui são **funções**:

```cpp nivel.cpp
#include <print>

constexpr int pontos_para(int nivel) {
  int total = 0;
  for (int n = 1; n < nivel; ++n) total += n * 100;
  return total;
}

static_assert(pontos_para(1) == 0);
static_assert(pontos_para(3) == 300);

int main() {
  constexpr int dez = pontos_para(10);
  std::println("nível 10: {}", dez);

  int escolhido = 4;
  std::println("nível {}: {}", escolhido, pontos_para(escolhido));
}
```

```bash
g++ -std=c++23 -Wall -Wextra nivel.cpp -o nivel && ./nivel
```

```text saída
nível 10: 4500
nível 4: 600
```

- `dez` foi calculado pelo **compilador**, porque a variável é `constexpr` e exige o valor na hora.
- Para `escolhido`, a função pode rodar normalmente, com o programa.
- `static_assert` confere durante a compilação. Se a conta estiver errada, o programa nem é criado. São testes de graça.

## Uma tabela pronta

Curvas de pulo, senos, custos de nível: a tabela pode nascer calculada.

```cpp tabela.cpp
#include <array>
#include <print>

constexpr auto montar() {
  std::array<int, 11> t{};
  for (int n = 1; n < static_cast<int>(t.size()); ++n) t[n] = t[n - 1] + n * 100;
  return t;
}

constexpr auto experiencia = montar();

int main() {
  for (int pontos : experiencia) std::print("{} ", pontos);
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra tabela.cpp -o tabela && ./tabela
```

```text saída
0 100 300 600 1000 1500 2100 2800 3600 4500 5500 
```

Os onze números estão **dentro do arquivo do programa**. Nenhum laço roda quando o jogo abre.

## consteval: só na gráfica

Às vezes a conta **não pode** sobrar para o programa. Transformar nomes de sons em números é um exemplo: o jogo compara números, e ninguém quer pagar a conversão a cada quadro.

```cpp nomes.cpp
#include <cstdint>
#include <print>
#include <string_view>

consteval std::uint32_t id(std::string_view nome) {
  std::uint32_t h = 2166136261u;
  for (char c : nome) h = (h ^ static_cast<unsigned char>(c)) * 16777619u;
  return h;
}

void tocar(std::uint32_t som) {
  switch (som) {
    case id("pulo"): std::println("boing"); break;
    case id("bateria"): std::println("plim"); break;
    default: std::println("som {} não existe", som);
  }
}

int main() {
  tocar(id("pulo"));
  tocar(id("bateria"));
}
```

```bash
g++ -std=c++23 -Wall -Wextra nomes.cpp -o nomes && ./nomes
```

```text saída
boing
plim
```

A conta se chama FNV-1a, e mistura as letras até virar um número. Graças ao `consteval`, o programa final só conhece os números. E um `switch`, que não aceita texto, passou a funcionar.

Tentar usar com um nome que só se conhece depois dá erro:

```cpp tarde.cpp
consteval int dobro(int x) { return x * 2; }

int main(int quantos, char**) {
  return dobro(quantos);
}
```

```bash
g++ -std=c++23 tarde.cpp -o tarde
```

```text saída
tarde.cpp:4:15: error: call to consteval function ‘dobro(quantos)’ is not a constant expression
tarde.cpp:4:16: error: ‘quantos’ is not a constant expression
```

## constinit: pronta, mas pode mudar

Variáveis globais em arquivos diferentes nascem em uma ordem que a linguagem **não garante**. Se uma depende da outra, pode ler algo que ainda não existe. `constinit` exige que o valor já venha impresso:

```cpp global.cpp
#include <print>

constexpr int volume_de_fabrica() { return 70; }

constinit int volume = volume_de_fabrica();

int main() {
  std::println("{}", volume);
  volume = 30;
  std::println("{}", volume);
}
```

```bash
g++ -std=c++23 -Wall -Wextra global.cpp -o global && ./global
```

```text saída
70
30
```

Diferente de `constexpr`, a variável pode mudar. O que se garante é o começo.

## As quatro palavras

| Palavra | Em quê | Quer dizer |
| --- | --- | --- |
| `const` | Variável | Não muda depois de nascer |
| `constexpr` | Variável | Conhecida ao compilar, e não muda |
| `constexpr` | Função | Pode rodar no compilador |
| `consteval` | Função | Só roda no compilador |
| `constinit` | Variável global ou `static` | Nasce pronta; depois pode mudar |

## O que cabe em uma função constexpr

Quase tudo o que não fala com o mundo: laços, `if`, structs, `std::array`, e, desde o C++20, `std::vector` e `std::string`, com a condição de que a memória seja devolvida antes do fim da conta. Ler arquivo, perguntar a hora ou imprimir, não.

> [!nao] Rodar de verdade no compilador
>
> O compilador percorre o laço passo a passo, e confere tudo no caminho. Ler fora de um array, que rodando seria [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp), aqui vira erro de compilação. É um jeito barato de achar defeitos.

> [!atencao] constexpr não garante que foi antes
>
> `int x = pontos_para(10);`, com `x` comum, deixa o compilador escolher. Para **exigir** a conta antecipada, guarde em uma variável `constexpr` ou torne a função `consteval`.
