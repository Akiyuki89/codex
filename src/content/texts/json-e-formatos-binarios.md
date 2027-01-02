> [!definicao]
>
> Um formato de **texto**, como o **JSON**, escreve os dados com letras que uma pessoa lê. Um formato **binário** escreve os mesmos dados nos bytes que o computador usa por dentro. O primeiro ajuda quem trabalha no jogo. O segundo poupa espaço e tempo de quem joga.

> [!analogia] O preço na etiqueta
>
> No mercado, o produto traz duas coisas: o **nome e o preço por extenso**, para a freguesa, e o **código de barras**, para o caixa. A freguesa não lê barras. A máquina não perde tempo com letras bonitas. As duas dizem qual é o produto.

```animacao
codigo-de-barras-cpp
```

## JSON em C++

O C++ não traz JSON na biblioteca padrão. A escolha mais comum é a **nlohmann/json**, de código aberto (licença MIT) e feita só de cabeçalhos: inclua e use. O macro `NLOHMANN_DEFINE_TYPE_NON_INTRUSIVE` recebe a `struct` e os campos, e escreve as conversões:

```cpp fase.cpp
#include <fstream>
#include <print>
#include <string>
#include <vector>
#include <nlohmann/json.hpp>
using json = nlohmann::json;

struct Inimigo { std::string tipo; float x = 0, y = 0; int vida = 0; };
struct Fase { std::string nome; int tempo = 0; std::vector<Inimigo> inimigos; };

NLOHMANN_DEFINE_TYPE_NON_INTRUSIVE(Inimigo, tipo, x, y, vida)
NLOHMANN_DEFINE_TYPE_NON_INTRUSIVE(Fase, nome, tempo, inimigos)

int main() {
  Fase f{"cozinha", 90, {{"aspirador", 40, 12.5f, 2}, {"vassoura", 80, 12.5f, 1}}};

  std::ofstream("fase.json") << json(f).dump(2);          // struct -> texto, com recuo de 2

  Fase lida = json::parse(std::ifstream("fase.json")).get<Fase>();   // texto -> struct
  std::println("{}: {} inimigos, o primeiro é {}", lida.nome, lida.inimigos.size(), lida.inimigos[0].tipo);
}
```

```bash
g++ -std=c++23 -Wall -Wextra fase.cpp -o fase && ./fase && cat fase.json
```

```text saída
cozinha: 2 inimigos, o primeiro é aspirador
{
  "inimigos": [
    {
      "tipo": "aspirador",
      "vida": 2,
      "x": 40.0,
      "y": 12.5
    },
    {
      "tipo": "vassoura",
      "vida": 1,
      "x": 80.0,
      "y": 12.5
    }
  ],
  "nome": "cozinha",
  "tempo": 90
}
```

Os campos saem em ordem alfabética, porque a biblioteca os guarda em um `std::map`. Para manter a ordem da `struct`, existe o tipo `nlohmann::ordered_json`.

## Quando o arquivo vem errado

Alguém editou à mão e esqueceu uma vírgula, ou escreveu letras onde havia um número. A biblioteca lança uma exceção que diz o lugar:

```cpp erros.cpp
#include <print>
#include <nlohmann/json.hpp>
using json = nlohmann::json;

int main() {
  for (const char* texto : {R"({"vida": 3 "nome": "Nina"})", R"({"vida": "três"})", R"({"nome": "Nina"})"}) {
    try {
      json j = json::parse(texto);
      std::println("vida = {}", j.at("vida").get<int>());
    } catch (const json::exception& e) {
      std::println("{}\n   {}", texto, e.what());
    }
  }
  json j = json::parse(R"({"nome": "Nina"})");
  std::println("com valor padrão: {}", j.value("vida", 3));
}
```

```bash
g++ -std=c++23 -Wall -Wextra erros.cpp -o erros && ./erros
```

```text saída
{"vida": 3 "nome": "Nina"}
   [json.exception.parse_error.101] parse error at line 1, column 17: syntax error while parsing object - unexpected string literal; expected '}'
{"vida": "três"}
   [json.exception.type_error.302] type must be number, but is string
{"nome": "Nina"}
   [json.exception.out_of_range.403] key 'vida' not found
com valor padrão: 3
```

`at` reclama se o campo falta. `value` devolve um padrão. Use `at` para o que é obrigatório e `value` para o que nasceu depois, como verá em [Versões do arquivo de save](/conceitos/versoes-do-arquivo-de-save).

## Quanto custa ser legível

Vamos medir com uma fase de 20 mil objetos. O mesmo conteúdo é guardado de quatro modos. O **CBOR** é um "JSON em bytes": tem os mesmos campos com nome, só que os números vão em binário, e a própria biblioteca grava. O último modo é o nosso, campo por campo, sem nomes:

```cpp medir.cpp
#include <chrono>
#include <cstring>
#include <print>
#include <random>
#include <vector>
#include <zlib.h>
#include <nlohmann/json.hpp>
using json = nlohmann::json;

struct Objeto { int tipo; float x, y, giro; int vida; };
NLOHMANN_DEFINE_TYPE_NON_INTRUSIVE(Objeto, tipo, x, y, giro, vida)

std::size_t comprimido(const void* dados, std::size_t n) {
  uLongf saida = compressBound(n);
  std::vector<Bytef> caixa(saida);
  compress2(caixa.data(), &saida, static_cast<const Bytef*>(dados), n, 6);
  return saida;
}

template <class F> double ms(F f) {                        // o melhor de cinco
  double melhor = 1e9;
  for (int i = 0; i < 5; ++i) {
    auto t = std::chrono::steady_clock::now();
    f();
    melhor = std::min(melhor, std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t).count());
  }
  return melhor;
}

int main() {
  std::mt19937 dado(7);
  std::vector<Objeto> fase(20'000);
  for (auto& o : fase) o = {int(dado() % 12), float(dado() % 40000) / 10, float(dado() % 8000) / 10, float(dado() % 360), int(dado() % 5)};

  json j = fase;
  std::string bonito = j.dump(2), curto = j.dump();
  auto cbor = json::to_cbor(j);
  std::vector<char> cru(fase.size() * sizeof(Objeto));     // só números, sem buracos
  std::memcpy(cru.data(), fase.data(), cru.size());

  std::vector<Objeto> v;
  double lerJson = ms([&] { v = json::parse(curto).get<std::vector<Objeto>>(); });
  double lerCbor = ms([&] { v = json::from_cbor(cbor).get<std::vector<Objeto>>(); });
  double lerCru = ms([&] { v.assign(fase.size(), {}); std::memcpy(v.data(), cru.data(), cru.size()); });

  auto linha = [&](const char* nome, const auto& d, double t) {
    std::println("{:<14}{:>6} KB {:>6} KB comprimido   ler: {:.2f} ms", nome, d.size() / 1024, comprimido(d.data(), d.size()) / 1024, t);
  };
  linha("JSON bonito", bonito, ms([&] { v = json::parse(bonito).get<std::vector<Objeto>>(); }));
  linha("JSON curto", curto, lerJson);
  linha("CBOR", cbor, lerCbor);
  linha("binário nosso", cru, lerCru);
}
```

```bash
g++ -std=c++23 -O2 medir.cpp -o medir -lz && ./medir
```

```text saída
JSON bonito     2117 KB    256 KB comprimido   ler: 20.03 ms
JSON curto      1413 KB    234 KB comprimido   ler: 19.28 ms
CBOR             722 KB    213 KB comprimido   ler: 18.32 ms
binário nosso    390 KB    193 KB comprimido   ler: 0.02 ms
```

Os tempos mudam de uma máquina para outra. Olhe a proporção. O nosso binário ocupa pouco mais de um quarto do JSON curto, e a leitura quase some, porque é uma cópia de memória. O CBOR economiza espaço, mas a leitura continua cara: ele ainda monta a mesma árvore de objetos antes de virar `struct`.

Compare também a segunda coluna. Comprimido, o JSON chega perto do binário, porque os nomes dos campos se repetem milhares de vezes. Se o problema é só o **tamanho**, comprimir já resolve. Se é o **tempo de abrir**, não.

## Qual usar

| | JSON | Binário |
| --- | --- | --- |
| Abrir em um editor de texto | Sim | Não |
| Ver o que mudou no Git | Sim, linha por linha | Só "mudou" |
| Consertar à mão | Sim | Precisa de ferramenta |
| Tamanho e tempo de leitura | Maiores | Menores |
| Campo novo | Aparece com nome | Precisa de número de versão |

Para um save pequeno, de alguns KB, o JSON serve até o fim do projeto. Para fases, modelos e texturas, o caminho comum é: a equipe edita em texto, uma ferramenta converte, e o jogo entregue só lê o binário. É o tema de [O caminho de um asset até o jogo](/conceitos/o-caminho-de-um-asset-ate-o-jogo).

> [!nao] JSON não aceita comentário
>
> O formato oficial não tem comentários. A nlohmann/json aceita ignorá-los se você pedir: `json::parse(texto, nullptr, true, true)`. Combine isso com a equipe, porque outros programas vão recusar o arquivo.

> [!atencao] Números muito grandes
>
> Muitos leitores de JSON tratam todo número como `double`, que é exato até 2⁵³. Um identificador de 64 bits pode voltar com o final trocado. Grave identificadores como **texto**.
