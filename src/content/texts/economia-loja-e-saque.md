> [!definicao]
>
> A **economia** de um jogo é o caminho do que se ganha e se gasta: moedas, baterias, itens. As **fontes** colocam recursos no mundo. Os **ralos** tiram. O **saque** (*loot*) é o sorteio do que um inimigo ou baú deixa.

> [!analogia] A banheira, a torneira e o ralo
>
> A torneira aberta enche a banheira, o ralo aberto esvazia. Se a torneira ganha, ela **transborda**, e ninguém mais dá valor à água. Se o ralo ganha, fica **seca**, e ninguém consegue tomar banho. Não adianta olhar quanta água há agora: é preciso olhar as duas vazões. E quem abre a torneira pela manhã pode só perceber o estrago à noite.

```animacao
banheira-torneira-e-ralo-cpp
```

## Fontes e ralos

| Fontes | Ralos |
| --- | --- |
| Inimigos derrotados | Consertar equipamento |
| Missões | Poções e munição |
| Vender itens | Melhorias e enfeites |
| Prêmio diário | Taxa de viagem, aposta, erro |

Ponha tudo em uma conta por hora de jogo. Este programa simula dez horas de duas versões da mesma economia:

```cpp economia.cpp
#include <algorithm>
#include <print>
#include <string>

struct Plano { const char* nome; double ganhoBase, ganhoPorHora, gastoBase, gastoPorHora; };

int main() {
  for (const Plano& p : {Plano{"só cresce o ganho", 300, 60, 200, 0}, Plano{"os dois crescem", 300, 60, 220, 62}}) {
    double moedas = 0;
    std::println("{}", p.nome);
    for (int h = 1; h <= 10; ++h) {
      moedas += p.ganhoBase + p.ganhoPorHora * h;
      moedas -= std::min(moedas, p.gastoBase + p.gastoPorHora * h);
      if (h % 3 == 1) std::println("  hora {:>2}: {:>5.0f} moedas {}", h, moedas, std::string(size_t(moedas / 120), '$'));
    }
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra economia.cpp -o economia && ./economia
```

```text saída
só cresce o ganho
  hora  1:   160 moedas $
  hora  4:  1000 moedas $$$$$$$$
  hora  7:  2380 moedas $$$$$$$$$$$$$$$$$$$
  hora 10:  4300 moedas $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
os dois crescem
  hora  1:    78 moedas 
  hora  4:   300 moedas $$
  hora  7:   504 moedas $$$$
  hora 10:   690 moedas $$$$$
```

No primeiro plano, na hora 10 a pessoa pode comprar tudo, e a próxima recompensa de 300 moedas não significa nada. No segundo, sobra sempre um pouco: o suficiente para uma escolha.

## Sortear com pesos

Escrever porcentagens obriga a refazer a tabela toda quando entra um item novo, para somar 100. Com **pesos**, cada item tem um número, e a chance é o peso dividido pela soma:

```cpp saque.cpp
#include <map>
#include <print>
#include <random>
#include <string>
#include <vector>

struct Linha { std::string item; int peso; };

class Tabela {
 public:
  explicit Tabela(std::vector<Linha> l) : linhas_(std::move(l)) { for (const auto& x : linhas_) total_ += x.peso; }

  const std::string& sortear(std::mt19937& g) const {
    int n = int(g() % unsigned(total_));                     // um número entre 0 e total-1
    for (const auto& l : linhas_) { if (n < l.peso) return l.item; n -= l.peso; }
    return linhas_.back().item;
  }
  double chance(const std::string& item) const { for (const auto& l : linhas_) if (l.item == item) return 100.0 * l.peso / total_; return 0; }

 private:
  std::vector<Linha> linhas_;
  int total_ = 0;
};

int main() {
  const Tabela aspirador({{"nada", 50}, {"bateria", 35}, {"parafuso", 12}, {"motor raro", 3}});
  std::mt19937 g(2027);
  std::map<std::string, int> caiu;
  for (int i = 0; i < 10000; ++i) ++caiu[aspirador.sortear(g)];
  for (const auto& [item, n] : caiu) std::println("{:<11} esperado {:>4.1f}%  saiu {:>4.1f}%", item, aspirador.chance(item), n / 100.0);

  // Quantas tentativas até o motor raro? Mil pessoas, com e sem garantia.
  for (int garantia : {0, 60}) {
    int pior = 0, acimaDe100 = 0;
    for (int pessoa = 0; pessoa < 1000; ++pessoa) {
      int n = 1;
      while (aspirador.sortear(g) != "motor raro" && n != garantia) ++n;
      pior = std::max(pior, n);
      acimaDe100 += n > 100;
    }
    std::println("{}: o mais azarado precisou de {}, e {} de 1000 pessoas passaram de 100", garantia ? "com garantia em 60" : "sem garantia", pior, acimaDe100);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra saque.cpp -o saque && ./saque
```

```text saída
bateria     esperado 35.0%  saiu 35.4%
motor raro  esperado  3.0%  saiu  2.9%
nada        esperado 50.0%  saiu 49.6%
parafuso    esperado 12.0%  saiu 12.2%
sem garantia: o mais azarado precisou de 221, e 57 de 1000 pessoas passaram de 100
com garantia em 60: o mais azarado precisou de 60, e 0 de 1000 pessoas passaram de 100
```

Com 3% de chance, muita gente pensa que em 33 tentativas o item "tem de sair". Não tem. Perto de 5 em cada 100 pessoas passam de **cem** tentativas, e essas desistem e reclamam, com razão.

A **garantia** (*pity*) resolve: depois de tantas falhas, o prêmio vem. Outra forma é aumentar a chance um pouco a cada falha. A tabela continua honesta na média, e o pior caso deixa de ser cruel.

## Tabelas dentro de tabelas

Um baú costuma sortear em dois tempos: primeiro a **raridade**, depois o item daquela raridade. Assim, acrescentar cinquenta itens comuns não diminui a chance dos raros. E nunca sorteie peça de missão: entregue direto.

## A loja

- **Preço em tempo.** "Custa meia hora de jogo" é uma medida que funciona; "custa 800" não diz nada.
- **Comprar e vender.** Quem compra por 100 deve vender por bem menos, uns 30 a 50. Se um desconto deixar o preço de compra abaixo do de venda, nasce uma máquina de dinheiro.
- **Descontos multiplicam.** 20% de vendedor mais 30% de talento mais 50% de promoção deixam o item por 28% do preço. Confira o pior caso contra o preço de venda.
- **Estoque.** Quantidade limitada, que muda a cada dia, dá motivo para voltar.

Um teste que percorre todos os itens e compara compra, venda e [fabricação](/conceitos/fabricacao-e-receitas-em-jogos) acha essas brechas antes dos jogadores.

## Dinheiro de verdade

Se algo no jogo se compra com dinheiro real, a conversa muda. Caixas pagas com conteúdo sorteado são restritas ou proibidas em vários países. No Brasil, a Lei 15.211, de 2025, em vigor desde março de 2026, proíbe essas caixas em jogos voltados a crianças e adolescentes ou de acesso provável por eles. Mostre as chances, nunca venda vitória, e consulte alguém da área jurídica antes de lançar.

> [!nao] Anote o saldo
>
> Registre, sem identificar ninguém, quanto cada pessoa ganha e gasta por hora, e de que fonte. Uma barra que dobra de uma versão para a outra mostra a brecha em um dia. Veja [Telemetria do jogo](/conceitos/telemetria-do-jogo).

> [!atencao] O sorteio no computador de quem joga
>
> Em jogo em rede, sortear o saque na máquina do jogador é entregar a ele a escolha. O sorteio e o saldo moram no servidor. E guarde o saldo em **inteiros**: moedas com vírgula geram frações que somem ou aparecem do nada.
