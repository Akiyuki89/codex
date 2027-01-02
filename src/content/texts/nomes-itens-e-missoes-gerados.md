> [!definicao]
>
> Nomes, itens e missões podem ser **montados por regras** a partir de listas curtas. Vinte começos, vinte meios e vinte fins já dão oito mil combinações. O trabalho do programador é fazer com que elas **soem bem**, respeitem a gramática e façam sentido no mundo.

> [!analogia] O livro de bichos fatiado
>
> Há um livro infantil com as páginas **cortadas em três tiras**. Em cima, cabeças. No meio, barrigas. Embaixo, pés. Virando as tiras, surgem um leão de bailarina e um pinguim de patins. Com dez páginas, são **mil bichos**. Funciona porque o pescoço de todos está desenhado **no mesmo lugar**: sem essa regra, as tiras não encaixariam.

```animacao
livro-de-bichos-cpp
```

## Nomes: imitar sem copiar

Uma [cadeia de Markov](/conceitos/cadeias-de-markov) lê exemplos e anota: depois destas duas letras, quais costumam vir? Para criar, começa no início e vai sorteando a próxima. O resultado tem o **som** dos exemplos.

Os itens usam tabelas com pesos, e o gênero anda junto com a palavra. As missões só usam o que o mundo tem:

```cpp gerador.cpp
#include <algorithm>
#include <format>
#include <map>
#include <print>
#include <random>
#include <ranges>
#include <set>
#include <string>
#include <vector>

class Sorte {
  std::mt19937 motor;
 public:
  explicit Sorte(unsigned semente) : motor(semente) {}
  int ate(int n) { return int(motor() % unsigned(n)); }
  template <class T> const T& um(const std::vector<T>& v) { return v[std::size_t(ate(int(v.size())))]; }
};

class Nomes {
  std::map<std::string, std::string> depois;                    // "ar" -> letras que já vieram depois de "ar"
  std::set<std::string> exemplos;
 public:
  explicit Nomes(const std::vector<std::string>& lista) : exemplos(lista.begin(), lista.end()) {
    for (const auto& n : lista) {
      const std::string s = "^^" + n + "$";                     // marcas de início e fim
      for (std::size_t i = 2; i < s.size(); ++i) depois[s.substr(i - 2, 2)] += s[i];
    }
  }
  std::string criar(Sorte& sorte) const {
    for (int tentativa = 0; tentativa < 100; ++tentativa) {
      std::string s = "^^";
      while (s.back() != '$' && s.size() < 14) {
        const std::string& op = depois.at(s.substr(s.size() - 2));
        s += op[std::size_t(sorte.ate(int(op.size())))];
      }
      if (s.back() != '$') continue;                            // comprido demais
      s = s.substr(2, s.size() - 3);
      if (s.size() >= 4 && !exemplos.contains(s)) { s[0] = char(s[0] - 'a' + 'A'); return s; }
    }
    return "Vila Nova";                                         // reserva
  }
};

struct Base { std::string nome; bool feminino; int valor; };
struct Qualidade { std::string masculino, feminino; int peso, multiplica; };

std::string item(Sorte& sorte) {
  static const std::vector<Base> bases{{"parafuso", false, 2}, {"engrenagem", true, 5}, {"bateria", true, 9}, {"motor", false, 20}};
  static const std::vector<Qualidade> qualidades{{"gasto", "gasta", 60, 1}, {"polido", "polida", 30, 3}, {"dourado", "dourada", 9, 10}, {"lendário", "lendária", 1, 50}};
  static const std::vector<std::string> finais{"", "", "", " do sótão", " da chuva", " que canta"};
  const Base& b = sorte.um(bases);
  int n = sorte.ate(100);                                       // os pesos somam 100
  std::size_t q = 0;
  while (n >= qualidades[q].peso) n -= qualidades[q++].peso;
  const std::string& fim = sorte.um(finais);
  return std::format("{} {}{} ({} moedas)", b.nome, b.feminino ? qualidades[q].feminino : qualidades[q].masculino, fim, b.valor * qualidades[q].multiplica);
}

struct Lugar { std::string nome; bool alcancavel; std::vector<std::string> temos; };
struct Pessoa { std::string nome, precisa; };

std::vector<std::string> missoes(const std::vector<Lugar>& mundo, const std::vector<Pessoa>& gente) {
  std::vector<std::string> r;
  for (const auto& p : gente)
    for (const auto& l : mundo | std::views::filter(&Lugar::alcancavel))
      if (std::ranges::contains(l.temos, p.precisa))
        r.push_back(std::format("{} precisa de {}. Dizem que há em {}.", p.nome, p.precisa, l.nome));
  return r;
}

int main() {
  const Nomes nomes({"borborema", "paranapiacaba", "itabira", "mantiqueira", "araripe", "caparao", "bocaina", "ibitipoca",
                     "itatiaia", "canastra", "maracaja", "parati", "ubatuba", "araruama", "cananeia", "piracicaba"});
  Sorte sorte(2027);
  std::print("lugares:");
  for (int i = 0; i < 8; ++i) std::print(" {}", nomes.criar(sorte));
  std::println("\nitens:");
  for (int i = 0; i < 7; ++i) std::println("  {}", item(sorte));

  const std::vector<Lugar> mundo{{nomes.criar(sorte), true, {"corda", "óleo"}}, {nomes.criar(sorte), false, {"lanterna"}}, {nomes.criar(sorte), true, {"óleo"}}};
  const std::vector<Pessoa> gente{{"Dona Cida", "óleo"}, {"Léo", "lanterna"}, {"Seu Tião", "corda"}};
  std::println("missões possíveis agora:");
  for (const auto& m : missoes(mundo, gente)) std::println("  {}", m);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra gerador.cpp -o gerador && ./gerador
```

```text saída
lugares: Caja Paripocaja Cainanastra Itiqueia Paruama Paranana Paruamara Arao
itens:
  parafuso polido (6 moedas)
  motor dourado que canta (200 moedas)
  bateria gasta (9 moedas)
  engrenagem polida (15 moedas)
  motor gasto (20 moedas)
  engrenagem gasta do sótão (5 moedas)
  engrenagem gasta da chuva (5 moedas)
missões possíveis agora:
  Dona Cida precisa de óleo. Dizem que há em Arao.
  Dona Cida precisa de óleo. Dizem que há em Paruama.
  Seu Tião precisa de corda. Dizem que há em Arao.
```

Os nomes não existem na lista, e mesmo assim soam como serras e cidades daqui. Com outra lista, de nomes nórdicos ou de remédios, mudaria o sotaque inteiro.

A lanterna de Léo não virou missão. O lugar que a tem está **fora de alcance**, e o gerador percebeu.

## Cuidados com o texto

- **Gênero e número.** "Bateria gasta", "motor gasto". Guarde a forma junto da palavra. Para vários idiomas, guarde frases inteiras com lacunas, porque a ordem das palavras muda.
- **Palavra infeliz.** Letras sorteadas um dia formam um palavrão. Tenha uma lista de termos proibidos e confira também **pedaços** do nome.
- **Nome repetido.** Guarde os já usados no mundo.
- **Nome de verdade.** Evite juntar nome e sobrenome comuns em um vilão.

## Pesos e a sorte do jogador

Com peso 1 em 100, um item sai **em média** uma vez a cada cem. Mas 37 de cada 100 jogadores abrem cem caixas e não veem nenhum. Muitos jogos aumentam a chance a cada tentativa sem sorte, e ela volta ao normal quando o item sai. O jogador sente como justo.

Se as caixas custam dinheiro de verdade, o assunto muda, como mostra [Preço, modelos de receita e loot boxes](/conceitos/preco-modelos-de-receita-e-loot-boxes). Há regras próprias em vários países sobre mostrar as chances e sobre menores de idade. Consulte alguém da área antes.

## Missões com motivo

"Traga dez parafusos" cansa na terceira vez. Trocar "parafusos" por "molas" não resolve. O que dá vida:

**De onde vem uma boa missão gerada**

```fluxo
Estado | O moinho de Itabira quebrou: isso aconteceu no mundo
Quem sofre | O padeiro está sem farinha, e reclama
O que falta | Uma engrenagem, que existe em um lugar alcançável
Tarefa | Buscar, comprar ou convencer alguém a emprestar
Consequência | O pão volta à venda, e o padeiro se lembra de você
```

A última etapa é a que mais falta. Se o mundo fica igual depois, o jogador percebe que a missão era um enfeite.

## Modelos de linguagem

Dá para pedir textos a um modelo de linguagem, a IA que escreve. Durante a partida, ela traz custo, espera e o risco de dizer o que não deve. Um uso mais seguro é **na produção**: gerar centenas de frases, uma pessoa escolher e corrigir, e o jogo levar só as aprovadas.

> [!atencao] Dez mil tigelas de mingau
>
> A pesquisadora e criadora de jogos Kate Compton fala em dez mil tigelas de mingau: cada uma é única, grão por grão, e ninguém nota diferença. Antes de somar combinações, pergunte o que o jogador vai **perceber**. Cinco itens que mudam o jeito de jogar valem mais que mil com outro adjetivo.
