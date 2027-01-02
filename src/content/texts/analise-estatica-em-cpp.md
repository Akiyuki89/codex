> [!definicao]
>
> **Análise estática** é procurar erros **lendo** o código, sem executar. A ferramenta segue os caminhos possíveis ("e se este ponteiro for nulo?") e avisa quando um deles termina mal. É o contrário dos [sanitizers](/conceitos/sanitizers-endereco-thread-e-comportamento-indefinido), que só veem o que de fato rodou.

> [!analogia] A revisora do convite
>
> O convite de casamento vai para a gráfica: quinhentas cópias. Antes, uma **revisora** lê. Ela não vai à festa nem prova o bolo. Só de ler, nota que o dia 12 não cai em um sábado e que falta o número da rua. Às vezes ela implica com o nome da tia, que se escreve **daquele jeito mesmo**.

```animacao
revisora-do-convite-cpp
```

## Um erro que o teste não viu

O teste sempre achou o inimigo. O caminho em que ele **não** existe nunca rodou:

```cpp alvo.cpp
#include <cstdio>

struct Inimigo { int id; int vida; };

Inimigo* procurar(Inimigo* grupo, int quantos, int id) {
  for (int i = 0; i < quantos; ++i)
    if (grupo[i].id == id) return &grupo[i];
  return nullptr;
}

int vidaDoAlvo(Inimigo* grupo, int quantos, int id) {
  Inimigo* alvo = procurar(grupo, quantos, id);
  if (alvo == nullptr) std::puts("alvo sumiu");
  return alvo->vida;
}

int danoTotal(bool critico) {
  int bonus;
  if (critico) bonus = 10;
  return 5 + bonus;
}

void abrirFase(const char* nome) {
  std::FILE* f = std::fopen(nome, "r");
  if (!f) return;
  if (std::fgetc(f) != 'F') return;
  std::fclose(f);
}
```

Há três defeitos aí. O compilador, com os avisos de sempre:

```bash
g++ -std=c++23 -O2 -Wall -Wextra -c alvo.cpp && echo "compilou"
```

```text saída
compilou
```

Nenhum aviso. Para o compilador, está tudo bem.

## cppcheck

Não compila nada: lê o texto com regras próprias. Por isso roda em qualquer projeto, mesmo incompleto.

```bash
cppcheck --enable=warning,performance,portability alvo.cpp
```

```text saída
alvo.cpp:26:29: error: Resource leak: f [resourceLeak]
alvo.cpp:14:10: warning: Either the condition 'alvo==nullptr' is redundant or there is possible null pointer dereference: alvo. [nullPointerRedundantCheck]
alvo.cpp:20:14: warning: Uninitialized variable: bonus [uninitvar]
```

Ele raciocinou: "se você **testou** se é nulo, então acha que pode ser. E na linha seguinte usou assim mesmo". E percebeu o arquivo que fica aberto quando a primeira letra não é `F`.

## Clang, seguindo o caminho

O analisador do Clang vem dentro do [clang-tidy](/conceitos/clang-format-e-clang-tidy), na família `clang-analyzer`. Ele simula o código passo a passo e mostra **como** se chega ao erro:

```bash
clang-tidy --checks='-*,clang-analyzer-*' alvo.cpp -- -std=c++23
```

```text saída
alvo.cpp:20:12: warning: The right operand of '+' is a garbage value [clang-analyzer-core.UndefinedBinaryOperatorResult]
alvo.cpp:18:3: note: 'bonus' declared without an initial value
alvo.cpp:19:7: note: Assuming 'critico' is false
alvo.cpp:19:3: note: Taking false branch
alvo.cpp:20:12: note: The right operand of '+' is a garbage value
alvo.cpp:26:29: warning: Opened stream never closed. Potential resource leak [clang-analyzer-unix.Stream]
alvo.cpp:24:18: note: Stream opened here
alvo.cpp:24:18: note: Assuming that 'fopen' is successful
alvo.cpp:25:8: note: 'f' is non-null
alvo.cpp:25:8: note: 'f' is non-null
alvo.cpp:25:3: note: Taking false branch
alvo.cpp:26:3: note: Taking true branch
alvo.cpp:26:29: note: Opened stream never closed. Potential resource leak
```

As linhas `note` são o passo a passo: `bonus` nasceu sem valor, `critico` era falso, o `if` foi pulado e a soma usou o lixo. Isso vale mais do que o aviso em si, porque mostra se o caminho é possível de verdade.

Repare que ele **não** falou do ponteiro nulo, que o cppcheck viu. É normal: cada ferramenta tem os seus pontos cegos, e duas juntas enxergam mais.

## As outras

| Ferramenta | Como se usa | Observação |
| --- | --- | --- |
| GCC `-fanalyzer` | Uma opção a mais ao compilar | Pensada para C; em C++ o suporte ainda é parcial |
| MSVC `/analyze` | Nas propriedades do projeto | Entende anotações como `_In_` e `_Out_` |
| PVS-Studio | Paga, com opção para projetos abertos | Conhecida em estúdios de jogos |
| SonarQube | Servidor com painel e histórico | Há uma [trilha sobre ela](/conceitos/github-actions-com-sonarqube) |
| CodeQL | No GitHub | Focada em segurança |

As três primeiras têm regras diferentes, e uma acha o que a outra deixa passar. As linhas desta tabela vêm das documentações.

## Falso alarme

Nenhuma delas entende o jogo. Vão reclamar de um caso que **nunca** acontece, porque uma regra em outro arquivo impede. Três respostas, nesta ordem de preferência:

1. **Escreva a certeza no código.** Um `assert(alvo != nullptr);` ensina a ferramenta e o próximo leitor.
2. **Mude o código para não haver dúvida.** Receber uma referência no lugar do ponteiro, por exemplo.
3. **Cale só aquela linha**, com o motivo: `// cppcheck-suppress nullPointerRedundantCheck`.

## Em um projeto que já existe

Na primeira rodada vêm dois mil avisos, e a equipe fecha a janela. Um plano que funciona:

**Entrar aos poucos**

```fluxo
Ligar só as regras de erro certo | Ponteiro nulo, variável sem valor, recurso aberto
Consertar esses | São poucos, e costumam ser defeitos reais
Gravar o resto como linha de base | Aviso antigo não trava ninguém
Cobrar no servidor só o arquivo mudado | O código novo nasce limpo
Apertar uma regra por vez | Com a equipe combinando
```

> [!atencao] Consertar o aviso, e não o defeito
>
> O analisador diz "pode ser nulo", e a pressa escreve `if (alvo) return alvo->vida; return 0;`. O aviso some. Agora um inimigo inexistente tem vida zero, conta como morto e dá pontos. Antes de calar, pergunte o que **deveria** acontecer naquele caminho.
