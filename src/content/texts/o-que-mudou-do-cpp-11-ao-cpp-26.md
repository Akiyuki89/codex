> [!definicao]
>
> Entre 2011 e 2026 o C++ mudou tanto que o código de antes parece **outra linguagem**. Este artigo junta as novidades que você usa na trilha, edição por edição, pelo problema que cada uma resolve.

> [!analogia] A reforma da oficina
>
> De três em três anos, seu Tião fecha a oficina por uma semana e reforma um canto. Não troca tudo. Ele pergunta aos aprendizes **onde mais machucam a mão** e conserta aquilo. Um ano foi a serra sem proteção. No outro, a falta de luz na bancada. As ferramentas velhas continuam na parede, para consertar brinquedo antigo.

```animacao
reforma-da-oficina-cpp
```

## O mesmo programa, duas épocas

O problema: de uma lista de inimigos, pegar os nomes dos que estão vivos. Primeiro, como se escrevia antes de 2011:

```cpp antes.cpp
#include <iostream>
#include <string>
#include <vector>

struct Inimigo {
  std::string nome;
  int vida;
  Inimigo(const std::string& n, int v) : nome(n), vida(v) {}
};

int main() {
  std::vector<Inimigo*> fase;
  fase.push_back(new Inimigo("drone", 10));
  fase.push_back(new Inimigo("caixa", 0));
  fase.push_back(new Inimigo("chefe", 500));

  for (std::vector<Inimigo*>::iterator it = fase.begin(); it != fase.end(); ++it) {
    if ((*it)->vida > 0) std::cout << (*it)->nome << std::endl;
  }
  for (std::size_t i = 0; i < fase.size(); ++i) delete fase[i];
}
```

```bash
g++ -std=c++98 -Wall -Wextra antes.cpp -o antes && ./antes
```

```text saída
drone
chefe
```

E hoje:

```cpp hoje.cpp
#include <print>
#include <ranges>
#include <string>
#include <vector>

struct Inimigo {
  std::string nome;
  int vida = 0;
};

int main() {
  std::vector<Inimigo> fase{{"drone", 10}, {"caixa", 0}, {"chefe", 500}};

  auto vivo = [](const Inimigo& e) { return e.vida > 0; };
  for (const auto& e : fase | std::views::filter(vivo)) std::println("{}", e.nome);
}
```

```bash
g++ -std=c++23 -Wall -Wextra hoje.cpp -o hoje && ./hoje
```

```text saída
drone
chefe
```

Some o `new`, some o `delete`, some o nome comprido do iterador. Não há mais como esquecer de apagar.

## C++11: a virada

| Onde doía | O que veio |
| --- | --- |
| Esquecer o `delete` | [unique_ptr e shared_ptr](/conceitos/unique-ptr-em-cpp) |
| Copiar listas enormes à toa | [Movimentação](/conceitos/copia-e-movimentacao-em-cpp) |
| Repetir tipos compridos | [auto](/conceitos/auto-e-inferencia-de-tipos-em-cpp) e `for (x : lista)` |
| Criar uma classe para uma conta de uma linha | [Lambdas](/conceitos/lambdas-em-cpp) |
| `override` esquecido, `NULL` que é zero | [override](/conceitos/override-final-e-destrutor-virtual-em-cpp) e `nullptr` |
| Cada sistema com as suas threads | `std::thread`, `std::mutex`, `std::atomic` |

## C++14 e C++17: acabamento

| Onde doía | O que veio |
| --- | --- |
| `new` ainda aparecia ao criar ponteiros | `std::make_unique` (C++14) |
| `-1` para dizer "não achei" | [optional e variant](/conceitos/optional-variant-e-expected-em-cpp) |
| Copiar textos só para ler | [std::string_view](/conceitos/string-e-string-view-em-cpp) |
| `.first` e `.second` por toda parte | [Structured bindings](/conceitos/desestruturar-com-structured-bindings-em-cpp) |
| Pastas e arquivos diferentes em cada sistema | [std::filesystem](/conceitos/filesystem-em-cpp) |
| Templates com um truque por tipo | [if constexpr](/conceitos/if-constexpr-e-decisoes-na-compilacao-em-cpp) |

## C++20: a segunda virada

| Onde doía | O que veio |
| --- | --- |
| Erros de template com três páginas | [Concepts](/conceitos/concepts-em-cpp) |
| `begin()` e `end()` em toda chamada | [Ranges](/conceitos/ranges-e-views-em-cpp) |
| Seis funções para comparar | [A nave espacial](/conceitos/comparar-com-o-operador-nave-espacial-em-cpp) |
| `printf` perigoso e `cout` comprido | [std::format](/conceitos/format-e-a-formatacao-de-texto-em-cpp) |
| Incluir o mesmo arquivo mil vezes | [Módulos](/conceitos/modulos-do-cpp-20) |
| Funções que precisam pausar e voltar | [Corrotinas](/conceitos/corrotinas-em-cpp) |

## C++23: a edição desta trilha

`std::print`, [std::expected](/conceitos/optional-variant-e-expected-em-cpp), [std::flat_map](/conceitos/flat-map-e-flat-set-em-cpp), [std::mdspan](/conceitos/mdspan-grades-e-matrizes-em-cpp), vários índices em `operator[]` e o [`this` como parâmetro](/conceitos/o-ponteiro-this-e-metodos-encadeados-em-cpp).

## C++26: o que está chegando

O texto foi terminado em março de 2026. A publicação oficial ainda estava pendente em janeiro de 2027. Os destaques:

- **Reflexão:** o programa pergunta a si mesmo que campos uma struct tem. Gravar e carregar um objeto sem listar campo por campo passa a ser possível.
- **Contratos:** exigências escritas na assinatura da função, com `pre` e `post`.
- **Menos armadilhas:** ler uma variável sem valor deixa de ser comportamento indefinido e passa a ser um erro com limites.

O GCC 15 desta trilha já tem alguns pedaços menores. Este programa pede `-std=c++26`:

```cpp novo.cpp
#include <print>
#include <utility>

std::pair<int, int> posicao() { return {3, 7}; }

template <typename... Ts>
auto ultimo(Ts... valores) { return valores...[sizeof...(valores) - 1]; }

void salvar(int) = delete("use salvar_jogo, que confere o disco");

int main() {
  auto [x, _] = posicao();
  std::println("{} {}", x, ultimo("a", 2, 3.5));
}
```

```bash
g++ -std=c++26 -Wall -Wextra novo.cpp -o novo && ./novo
```

```text saída
3 3.5
```

O `_` diz "não vou usar este". `valores...[n]` pega um item do [pacote](/conceitos/templates-variadicos-e-fold-expressions-em-cpp). E uma função apagada pode agora **explicar o motivo** a quem tentar usar. Já reflexão e contratos pedem o GCC 16, segundo a documentação dele.

## Modernizar um projeto antigo

**Uma ordem que não quebra tudo**

```fluxo
Compile com a edição nova | Antes de mudar qualquer linha, só troque o -std
Ligue os avisos | -Wall -Wextra apontam o que já estava frágil
Dê donos à memória | new e delete viram unique_ptr, um arquivo por vez
Troque o resto ao passar | Mexeu na função? Aproveite e modernize aquela
```

> [!nao] O que some
>
> Quase nada é retirado. As exceções são `std::auto_ptr`, que saiu no C++17, e alguns restos pouco usados. É por isso que código de 1998 ainda compila.

> [!atencao] Novidade não é obrigação
>
> Um projeto com vinte pessoas em C++17 funciona melhor do que um em que cada uma escreve em uma edição. Combine com a equipe quais recursos entram, e anote.
