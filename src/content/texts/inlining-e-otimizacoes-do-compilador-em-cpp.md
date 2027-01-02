> [!definicao]
>
> **Inlining** (embutir) é quando o compilador, em vez de **chamar** uma função, **copia o corpo dela** para o lugar da chamada. É a otimização mais importante do C++, porque depois dela o compilador enxerga tudo junto e consegue simplificar.

> [!analogia] Uma colher de sal
>
> A receita diz: "vá à vizinha e peça uma colher de sal". Calçar o sapato, atravessar, tocar a campainha, voltar. Se a receita já trouxesse **o sal ali, em cima da mesa**, a ida sumia. E tem mais: com o sal à vista, você percebe que a massa já era salgada, e pula o passo inteiro.

```animacao
colher-de-sal-cpp
```

## Ver a função sumir

```cpp sal.cpp
#include <print>

static int dobro(int x) { return x * 2; }
static int quadrado(int x) { return x * x; }

int conta() { return dobro(quadrado(7)) + 2; }

int main() { std::println("{}", conta()); }
```

Vamos olhar o que virou a função `conta` no programa pronto. O `objdump` mostra as instruções:

```bash
g++ -std=c++23 -fcf-protection=none -O0 sal.cpp -o sal0
g++ -std=c++23 -fcf-protection=none -O2 sal.cpp -o sal2
objdump -d --no-show-raw-insn -M intel -C sal0 | grep -A12 "<conta()>:"
objdump -d --no-show-raw-insn -M intel -C sal2 | grep -A2 "<conta()>:"
```

```text saída
sem otimizar
  push   rbp
  mov    rbp,rsp
  mov    edi,0x7
  call   44a7 <quadrado(int)>
  mov    edi,eax
  call   4499 <dobro(int)>
  add    eax,0x2
  pop    rbp
  ret
com -O2
  mov    eax,0x64
  ret
```

A opção `-fcf-protection=none` tira uma instrução de segurança que o Ubuntu põe no começo de cada função, para a lista ficar mais curta.

Sem otimizar, há duas chamadas (`call`). Com `-O2`, o compilador embutiu as duas funções, viu que o 7 era conhecido e fez a conta: 7 × 7 × 2 + 2 = 100, ou `0x64` na base 16. Sobrou "devolva 100".

Como ler essas linhas é o assunto de [Ler o assembly](/conceitos/ler-o-assembly-no-compiler-explorer-em-cpp).

## As outras que vêm junto

| Nome | O que faz | Exemplo |
| --- | --- | --- |
| Dobrar constantes | Faz a conta na compilação | `60 * 60 * 24` vira `86400` |
| Apagar código morto | Some com o que ninguém usa | Uma variável calculada e esquecida |
| Juntar contas repetidas | Calcula uma vez | `a[i * 4] + b[i * 4]` |
| Tirar do laço | Calcula antes o que não muda | `v[i] * std::cos(angulo)`, em alguns casos |
| Trocar por uma mais barata | Muda a conta | `x * 8` vira deslocar bits |
| Desenrolar e [vetorizar](/conceitos/simd-em-cpp) | Trata vários itens por volta | Somar duas listas |

Não escreva `x << 3` no lugar de `x * 8` "para ajudar". O compilador faz essa troca, e o leitor perde a clareza.

## Quanto vale

Um laço que chama uma função pequena dez milhões de vezes, com e sem permissão para embutir:

```cpp vale.cpp
#include <print>
#include "medir.h"

[[gnu::noinline]] float passoChamado(float x, float v) { return x + v * 0.016f; }
float passoEmbutido(float x, float v) { return x + v * 0.016f; }

int main() {
  std::vector<float> x(10'000, 1), v(10'000, 2);
  double a = medianaMs([&] { for (int r = 0; r < 1000; ++r) for (int i = 0; i < 10'000; ++i) x[i] = passoChamado(x[i], v[i]); });
  double b = medianaMs([&] { for (int r = 0; r < 1000; ++r) for (int i = 0; i < 10'000; ++i) x[i] = passoEmbutido(x[i], v[i]); });
  std::println("chamando:  {:5.1f} ms", a);
  std::println("embutindo: {:5.1f} ms ({:.0f} vezes menos)", b, a / b);
}
```

```bash
g++ -std=c++23 -O2 vale.cpp -o vale && ./vale
```

```text saída
chamando:    5.1 ms
embutindo:   1.1 ms (5 vezes menos)
```

O ganho grande não vem da chamada economizada. Embutida, a conta ficou à vista, e o compilador tratou quatro números por instrução.

## O que impede

- A função está em **outro `.cpp`**: o compilador só vê o nome dela. Funções pequenas e muito usadas podem ir no `.h`, com a palavra `inline`, ou o projeto pode usar [LTO](/conceitos/lto-e-pgo-em-cpp).
- A chamada é **virtual** ou por ponteiro: só na hora se sabe quem é. Marcar a classe com [`final`](/conceitos/override-final-e-destrutor-virtual-em-cpp) às vezes resolve.
- `std::function` esconde o alvo. Um parâmetro `template` o deixa à vista: é por isso que `std::ranges::sort` com uma [lambda](/conceitos/lambdas-em-cpp) é tão rápido.
- A função é enorme. Copiá-la em todo lugar encheria o cache de instruções.

> [!nao] E a palavra inline?
>
> Ela nasceu como sugestão, mas hoje quer dizer outra coisa: "esta função pode aparecer em vários arquivos sem dar conflito". Quem decide embutir é o compilador. A história está em [Variáveis static e funções inline](/conceitos/variaveis-static-e-funcoes-inline-em-cpp).

> [!atencao] Otimizar não conserta programa errado
>
> O compilador pode mudar tudo, desde que um programa **válido** dê o mesmo resultado. Com [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp), não há resultado a preservar, e um erro escondido no `-O0` aparece no `-O2`. O defeito já estava lá.
