> [!definicao]
>
> Um **save na nuvem** é uma cópia do save guardada no servidor da loja, para a pessoa continuar em outro aparelho. Um **conflito** acontece quando o aparelho e a nuvem **mudaram os dois**, cada um para um lado, desde a última vez em que eram iguais.

> [!analogia] A lista em duas casas
>
> A família tem uma lista de compras na geladeira de casa e uma cópia na casa da avó. Se só a mãe risca itens, a cópia da avó fica velha, e **copiar por cima** resolve. Se a mãe risca o leite e a avó acrescenta ovos no mesmo dia, copiar por cima apaga o trabalho de alguém.

```animacao
lista-em-duas-casas-cpp
```

## Como as lojas fazem

Tomando o Steam Cloud como exemplo, há dois caminhos na documentação da Valve:

| Caminho | O que você faz | Quando serve |
| --- | --- | --- |
| Auto-Cloud | Indica as pastas do save na página de configuração, sem mexer no código | Jogo pequeno, começo de projeto |
| API (`ISteamRemoteStorage`) | Grava e lê por funções da loja | Escolher o que sobe, ter mais controle |

A sincronização acontece **antes e depois** de cada sessão: desce ao abrir, sobe ao fechar. No Steam Deck, quem ativa a sincronização dinâmica também manda os arquivos quando o aparelho é suspenso. Há um limite de bytes e de arquivos por pessoa, que você define.

Consoles e celulares têm serviços próprios, com a mesma ideia. Este artigo cuida da parte que é sua: **decidir o que fazer** quando os dois lados não batem.

## O relógio não decide

"Fica com o mais recente" parece sensato. Nina joga dez horas no avião, sem internet, no portátil. Em casa, o irmão abre o jogo no computador por dois minutos. O save dele é o mais recente, e ele apagaria as dez horas. Além disso, relógios de aparelhos podem estar errados.

A pergunta certa é: **quem mudou desde o último encontro?** Para isso, cada aparelho guarda a versão que viu na última sincronização:

```cpp nuvem.h
#pragma once
#include <string>

struct Save {
  int revisao = 0;            // sobe 1 a cada gravação
  std::string aparelho;       // quem gravou por último
  int minutos = 0;            // tempo de jogo, para mostrar à pessoa
  bool mesmo(const Save& o) const { return revisao == o.revisao && aparelho == o.aparelho; }
};

enum class Decisao { nada, subir, descer, conflito };

// base: a cópia que este aparelho guardou no último encontro com a nuvem
inline Decisao decidir(const Save& local, const Save& nuvem, const Save& base) {
  bool mudeiEu = !local.mesmo(base);
  bool mudouLa = !nuvem.mesmo(base);
  if (local.mesmo(nuvem) || (!mudeiEu && !mudouLa)) return Decisao::nada;
  if (mudeiEu && !mudouLa) return Decisao::subir;
  if (!mudeiEu && mudouLa) return Decisao::descer;
  return Decisao::conflito;
}
```

```cpp casos.cpp
#include <print>
#include "nuvem.h"

int main() {
  const char* nomes[] = {"nada a fazer", "subir o meu", "descer o da nuvem", "CONFLITO: perguntar"};
  struct Caso { const char* titulo; Save local, nuvem, base; };
  Save juntos{7, "casa", 300};
  const Caso casos[] = {
      {"ninguém jogou", juntos, juntos, juntos},
      {"joguei aqui", {9, "casa", 340}, juntos, juntos},
      {"jogaram em outro lugar", juntos, {8, "portatil", 320}, juntos},
      {"os dois jogaram", {8, "casa", 302}, {12, "portatil", 900}, juntos},
      {"mesmo número, outro lugar", {8, "casa", 302}, {8, "portatil", 330}, juntos},
  };
  for (const auto& c : casos)
    std::println("{:<27}{}", c.titulo, nomes[int(decidir(c.local, c.nuvem, c.base))]);
}
```

```bash
g++ -std=c++23 -Wall -Wextra casos.cpp -o casos && ./casos
```

```text saída
ninguém jogou              nada a fazer
joguei aqui                subir o meu
jogaram em outro lugar     descer o da nuvem
os dois jogaram            CONFLITO: perguntar
mesmo número, outro lugar  CONFLITO: perguntar
```

No último caso, os dois saves têm a revisão 8. Comparar só os números diria "são iguais". O nome do aparelho desfaz a confusão. Na prática, use um número aleatório criado na primeira abertura, e não o nome que a pessoa deu ao computador.

## A tela do conflito

Quando for conflito, a pessoa decide. Ajude com o que ela lembra, e não com nomes de arquivo:

| | Neste computador | Na nuvem |
| --- | --- | --- |
| Tempo de jogo | 5 h 02 min | 15 h 00 min |
| Última fase | Cozinha | Telhado |
| Gravado | Hoje, 19h10 | Ontem, 22h40 |

Guarde o lado que ela **não** escolheu por alguns dias. Escolha errada em uma tela de susto é comum.

## Juntar sem perguntar

Alguns dados aceitam uma regra automática, porque juntar nunca faz mal:

```cpp juntar.cpp
#include <algorithm>
#include <print>
#include <set>
#include <string>

struct Perfil { std::set<std::string> conquistas; int recorde = 0; int minutos = 0; };

Perfil juntar(Perfil a, const Perfil& b) {
  a.conquistas.insert(b.conquistas.begin(), b.conquistas.end());   // a união das duas
  a.recorde = std::max(a.recorde, b.recorde);
  a.minutos = std::max(a.minutos, b.minutos);
  return a;
}

int main() {
  Perfil p = juntar({{"primeira bateria", "sem dano"}, 800, 302}, {{"primeira bateria", "telhado"}, 650, 900});
  for (const auto& c : p.conquistas) std::println("- {}", c);
  std::println("recorde {}", p.recorde);
}
```

```bash
g++ -std=c++23 -Wall -Wextra juntar.cpp -o juntar && ./juntar
```

```text saída
- primeira bateria
- sem dano
- telhado
recorde 800
```

Com moedas isso falha. Se a pessoa gastou 50 em um aparelho e ganhou 30 no outro, o maior valor devolve o que foi gasto. Separe o **perfil**, que se junta sozinho, da **partida**, que pede escolha, em dois arquivos.

## O que fica fora da nuvem

Resolução, qualidade gráfica e teclas pertencem ao aparelho. Se subirem, o portátil recebe as opções do computador potente e engasga. A documentação da Valve dá esse mesmo conselho. Arquivos separados também poupam envio: só sobe o que mudou.

> [!nao] Sem internet
>
> O jogo precisa abrir e salvar sem rede. A nuvem é uma cópia, e o arquivo local continua sendo o de trabalho.

> [!atencao] Save de versão mais nova
>
> O computador atualizou o jogo e subiu um save novo. O portátil, desatualizado, baixa um arquivo que não conhece. Recuse com aviso, como em [Versões do arquivo de save](/conceitos/versoes-do-arquivo-de-save), e nunca o sobrescreva.
