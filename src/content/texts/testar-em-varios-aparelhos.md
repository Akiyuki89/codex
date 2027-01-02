> [!definicao]
>
> **Testar em vários aparelhos** é jogar a mesma versão em máquinas diferentes de propósito, com um roteiro fixo. Como o número de combinações é enorme, o trabalho está em **escolher** quais aparelhos dizem mais.

> [!analogia] O balanço da pracinha
>
> Antes de entregar um balanço, seu Tião não chama as duzentas crianças do bairro. Chama **três**: a menor, para ver se alcança; a maior, para ver se a corda aguenta; e uma do tamanho comum, para ver se é gostoso. Se as três balançam bem, o resto do bairro também balança.

```animacao
balanco-da-pracinha-cpp
```

## A conta que não fecha

Três sistemas, três marcas de placa de vídeo, três formatos de tela e dois tipos de controle dão 3 × 3 × 3 × 2 = **54** combinações. Com uma hora cada, são quase sete dias de trabalho **por versão**.

A experiência mostra que a maioria dos defeitos depende de **uma** condição ("só no Linux") ou de **duas juntas** ("AMD com tela ultralarga"). Defeitos que pedem três ao mesmo tempo são raros. Então não é preciso testar tudo: cada **par** precisa aparecer ao menos uma vez.

Este programa escolhe as rodadas. Ele pega, a cada vez, a combinação que cobre mais pares novos:

```cpp pares.cpp
#include <array>
#include <cstddef>
#include <print>
#include <set>
#include <string>
#include <vector>

int main() {
  const std::vector<std::vector<std::string>> opcoes{
      {"Windows", "Linux", "macOS"}, {"NVIDIA", "AMD", "Intel"},
      {"16:9", "16:10", "21:9"}, {"teclado", "controle"}};

  std::vector<std::array<std::size_t, 4>> todas;
  for (std::size_t a = 0; a < 3; ++a) for (std::size_t b = 0; b < 3; ++b)
    for (std::size_t c = 0; c < 3; ++c) for (std::size_t d = 0; d < 2; ++d) todas.push_back({a, b, c, d});

  using Par = std::array<std::size_t, 4>;                       // item, valor, item, valor
  auto paresDe = [](const auto& t) {
    std::vector<Par> p;
    for (std::size_t i = 0; i < 4; ++i) for (std::size_t j = i + 1; j < 4; ++j) p.push_back({i, t[i], j, t[j]});
    return p;
  };

  std::set<Par> faltam;
  for (auto& t : todas) for (auto& p : paresDe(t)) faltam.insert(p);
  std::println("{} combinações, {} pares", todas.size(), faltam.size());

  for (int rodada = 1; !faltam.empty(); ++rodada) {
    std::size_t melhor = 0, ganho = 0;
    for (std::size_t k = 0; k < todas.size(); ++k) {
      std::size_t novos = 0;
      for (auto& p : paresDe(todas[k])) novos += faltam.count(p);
      if (novos > ganho) { ganho = novos; melhor = k; }
    }
    for (auto& p : paresDe(todas[melhor])) faltam.erase(p);
    const auto& t = todas[melhor];
    std::println("{}: {} + {} + {} + {}", rodada, opcoes[0][t[0]], opcoes[1][t[1]], opcoes[2][t[2]], opcoes[3][t[3]]);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra pares.cpp -o pares && ./pares
```

```text saída
54 combinações, 45 pares
1: Windows + NVIDIA + 16:9 + teclado
2: Windows + AMD + 16:10 + controle
3: Linux + NVIDIA + 21:9 + controle
4: Linux + Intel + 16:10 + teclado
5: macOS + AMD + 21:9 + teclado
6: macOS + Intel + 16:9 + controle
7: Windows + Intel + 21:9 + teclado
8: Linux + AMD + 16:9 + teclado
9: macOS + NVIDIA + 16:10 + teclado
```

De 54 para essas poucas linhas. Na vida real, risque as que não existem, como um Mac novo com placa NVIDIA, e acrescente as que você sabe que são comuns.

## Escolher os aparelhos

| Papel | O que procurar | O que costuma revelar |
| --- | --- | --- |
| O mínimo | A máquina que a loja anuncia como mínima | Falta de memória, lentidão |
| O comum | O que a maioria dos jogadores tem | O que mais gente vai sentir |
| O novo | Sistema e driver recém-lançados | Avisos e funções retiradas |
| O estranho | Tela ultralarga, três monitores, teclado de outro país | Interface e entrada |

A Steam publica todo mês uma pesquisa de hardware dos jogadores. Ela diz o que é "comum" com dados, e não com palpite.

Não precisa comprar tudo: notebooks usados, computadores de amigos e lojas que alugam celulares pela internet resolvem bastante. Máquina virtual serve para instalação e arquivos, e serve mal para gráficos.

## Um roteiro de quinze minutos

**A mesma volta em todo aparelho**

```fluxo
Instalar do zero | Em uma conta nova, sem as ferramentas de programador
Abrir, trocar idioma e resolução | Em janela e em tela cheia
Jogar a fase de referência | Sempre a mesma, com tempo e memória anotados
Interromper | Tirar o controle, trocar de programa, suspender
Salvar, fechar e abrir de novo | O progresso está lá?
Desinstalar | O que ficou para trás?
```

Escreva o resultado sempre na mesma tabela, com a versão do jogo. Um aparelho que fazia 60 quadros e agora faz 48 conta uma história, desde que o 60 esteja anotado.

A fase de referência pode jogar sozinha, com uma [partida gravada](/conceitos/gravar-e-repetir-uma-partida). Aí o computador faz a parte chata, e as pessoas ficam com a parte que pede olhos.

## O que só o mundo mostra

Algum jogador vai ter acento no nome da conta, a data errada no relógio ou um antivírus que segura arquivos. Um teste aberto, com cem pessoas, traz isso em um dia. Para aproveitar, o jogo precisa contar o que houve: veja [Relatórios de falha](/conceitos/relatorios-de-falha-crash-dumps) e [Telemetria](/conceitos/telemetria-do-jogo).

> [!atencao] O computador que tem tudo
>
> A máquina de quem programa já tem as bibliotecas, as fontes e os pacotes instalados. Por isso o jogo abre nela e falha na do jogador com "faltou a DLL". Pelo menos uma rodada precisa ser em um sistema **limpo**, recém-instalado.
