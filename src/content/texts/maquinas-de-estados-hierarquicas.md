> [!definicao]
>
> Uma **máquina de estados hierárquica** permite colocar estados **dentro** de outros. "Rotina" contém patrulhar e recarregar. "Combate" contém perseguir e atacar. Uma regra escrita em "Rotina" vale para tudo o que está lá dentro, sem ser repetida.

> [!analogia] O alarme no meio do expediente
>
> Na oficina, cada aprendiz está em uma tarefa: **serrar**, **lixar** ou **pintar**. Todas fazem parte do **expediente**. Se toca o alarme de incêndio, todos saem. Ninguém precisou escrever "se estiver lixando e tocar o alarme, saia" em cada bancada: o aviso vale para o expediente inteiro. Terminada a confusão, cada um volta para a **sua** bancada.

```animacao
alarme-no-expediente-cpp
```

## A repetição que ela corta

O aspirador agora patrulha, recarrega na tomada e limpa manchas. Nas três situações, ver o Faísca deve levar à perseguição. Na tabela plana, são três linhas iguais. Com dez tarefas, dez linhas, e a décima primeira vai ser esquecida.

```arvore
Aspirador
├── Rotina (viu o Faísca: vai para Combate)
│   ├── Patrulhar
│   ├── Recarregar
│   └── Limpar
└── Combate (perdeu o Faísca: volta para Rotina)
    ├── Perseguir
    └── Atacar
```

## Quem responde ao aviso?

Quando algo acontece, a pergunta vai primeiro ao estado **mais de dentro**. Se ele não tem resposta, ela sobe para o de fora. É assim que um estado pode ter uma exceção, sem atrapalhar os irmãos.

```cpp maquina.h
#pragma once
#include <map>
#include <optional>
#include <print>
#include <string>
#include <utility>

class Maquina {
 public:
  // pai vazio: está no topo. inicial: em qual filho entrar na primeira vez.
  void estado(std::string nome, std::string pai = "", std::string inicial = "") {
    nos_[nome] = {std::move(pai), std::move(inicial), ""};
  }
  void troca(const std::string& de, const std::string& aviso, const std::string& para) {
    trocas_[{de, aviso}] = para;
  }
  void comecar(const std::string& nome) { atual_ = descer(nome); }

  void avisar(const std::string& aviso) {
    for (std::string e = atual_; !e.empty(); e = nos_.at(e).pai) {     // de dentro para fora
      auto achou = trocas_.find({e, aviso});
      if (achou == trocas_.end()) continue;
      lembrar();
      std::string antes = std::exchange(atual_, descer(achou->second));
      std::println("{:<14} {:<22} -> {:<20} (respondeu: {})", aviso, caminho(antes), caminho(atual_), e);
      return;
    }
    std::println("{:<14} {:<22} ninguém respondeu", aviso, caminho(atual_));
  }

 private:
  struct No { std::string pai, inicial, ultimo; };

  void lembrar() {                                   // cada pai guarda o último filho ativo
    for (std::string e = atual_; !nos_.at(e).pai.empty(); e = nos_.at(e).pai) nos_.at(nos_.at(e).pai).ultimo = e;
  }
  std::string descer(std::string e) const {          // chegou a uma gaveta: entra no filho certo
    while (!nos_.at(e).inicial.empty()) e = nos_.at(e).ultimo.empty() ? nos_.at(e).inicial : nos_.at(e).ultimo;
    return e;
  }
  std::string caminho(const std::string& e) const {
    const No& n = nos_.at(e);
    return n.pai.empty() ? e : caminho(n.pai) + "/" + e;
  }

  std::map<std::string, No> nos_;
  std::map<std::pair<std::string, std::string>, std::string> trocas_;
  std::string atual_;
};
```

```cpp main.cpp
#include "maquina.h"

int main() {
  Maquina m;
  m.estado("Rotina", "", "Patrulhar");
  m.estado("Patrulhar", "Rotina");
  m.estado("Recarregar", "Rotina");
  m.estado("Combate", "", "Perseguir");
  m.estado("Perseguir", "Combate");
  m.estado("Atacar", "Combate");

  m.troca("Patrulhar", "bateria fraca", "Recarregar");
  m.troca("Recarregar", "bateria cheia", "Patrulhar");
  m.troca("Rotina", "viu", "Combate");               // vale para todos da Rotina
  m.troca("Perseguir", "chegou perto", "Atacar");
  m.troca("Atacar", "ficou longe", "Perseguir");
  m.troca("Combate", "perdeu", "Rotina");            // vale para todos do Combate

  m.comecar("Rotina");
  for (const char* a : {"bateria fraca", "viu", "chegou perto", "bateria cheia", "perdeu", "bateria cheia"})
    m.avisar(a);
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
bateria fraca  Rotina/Patrulhar       -> Rotina/Recarregar    (respondeu: Patrulhar)
viu            Rotina/Recarregar      -> Combate/Perseguir    (respondeu: Rotina)
chegou perto   Combate/Perseguir      -> Combate/Atacar       (respondeu: Perseguir)
bateria cheia  Combate/Atacar         ninguém respondeu
perdeu         Combate/Atacar         -> Rotina/Recarregar    (respondeu: Combate)
bateria cheia  Rotina/Recarregar      -> Rotina/Patrulhar     (respondeu: Recarregar)
```

Acompanhe três momentos:

- **"viu"**: o aspirador estava recarregando. Recarregar não conhece esse aviso, e quem respondeu foi a Rotina.
- **"bateria cheia" durante o ataque**: ninguém no Combate cuida disso. O aviso é ignorado, e está certo.
- **"perdeu"**: ele voltou para **recarregar**, e não para a patrulha inicial.

## O histórico

Essa memória do último filho se chama **histórico**. Sem ela, o aspirador interrompido na tomada sairia patrulhando com a bateria vazia. Nem sempre ela é desejada. Depois de um susto, o guarda pode começar a ronda do zero. Então decida por gaveta:

| Ao voltar para a gaveta | Comportamento |
| --- | --- |
| Com histórico | Continua a tarefa interrompida |
| Sem histórico | Entra sempre no filho inicial |

## Entrar e sair também têm andares

Cada estado pode ter uma ação ao entrar e outra ao sair. Ao ir de Recarregar para Perseguir, a ordem é: sai de Recarregar, sai de Rotina, entra em Combate, entra em Perseguir. De dentro para fora na saída, de fora para dentro na entrada, como quem tira o avental, sai da oficina, entra em casa e põe o chinelo.

Ao ir de Perseguir para Atacar, a gaveta é a mesma: **não** se sai de Combate. A música de combate, ligada na entrada dele, continua tocando sem recomeçar.

## Até onde ela vai

A hierarquia diminui as linhas repetidas, mas cada estado ainda precisa saber para onde ir depois. Se você gasta mais tempo ligando setas do que escrevendo comportamento, experimente uma [árvore de comportamento](/conceitos/arvores-de-comportamento-em-jogos), em que ninguém escolhe o próximo: a ordem da árvore decide.

> [!nao] Nomes no lugar de enum
>
> Aqui os estados são textos, para a saída ficar legível e para poderem vir de um arquivo. Em um jogo com centenas de inimigos, troque os textos por números na hora de carregar e faça a busca por índice.

> [!atencao] Gaveta dentro de gaveta dentro de gaveta
>
> Dois andares resolvem quase tudo. Com quatro, descobrir quem respondeu a um aviso vira investigação. Se precisar de mais, registre a linha "respondeu" da saída acima: ela encurta a busca.
