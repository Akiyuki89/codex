> [!definicao]
>
> O **gerenciador de recursos** é a parte da engine que carrega imagens, sons e modelos. Ele garante que cada arquivo entre na memória **uma vez só**, empresta esse mesmo exemplar a todos que pedirem e decide quando jogar fora.

> [!analogia] O livro da biblioteca da escola
>
> Trinta alunos precisam do mesmo atlas. A bibliotecária não compra trinta. Ela tem **um**, na mesa de consulta, e todos olham o mesmo. Se alguém pede um livro que ainda não chegou, ela encomenda e anota. Quando a turma muda de assunto e ninguém procura mais o atlas, ele volta para o depósito.

```animacao
atlas-da-biblioteca-cpp
```

## O problema

Cinquenta aspiradores, cada um chamando `LoadTexture("aspirador.png")` no construtor. São cinquenta leituras do disco e cinquenta cópias da mesma imagem na placa de vídeo. Uma imagem de 1024 × 1024, com 4 bytes por ponto, ocupa 4 MB. Cinquenta delas são **200 MB** para mostrar uma figura só.

O modelo é comum, e a posição é de cada um: é a ideia do [Flyweight](/conceitos/flyweight-mil-arvores-um-modelo-em-cpp). Falta quem administre a parte comum.

## Um cache que não segura

O C++ tem a peça certa. [`std::shared_ptr`](/conceitos/shared-ptr-e-weak-ptr-em-cpp) conta quantos usam e destrói quando o último sai. `std::weak_ptr` **lembra** do objeto sem contar como usuário. O gerenciador guarda os fracos e entrega os fortes:

```cpp recursos.h
#pragma once
#include <functional>
#include <map>
#include <memory>
#include <print>
#include <string>
#include <utility>

template <class T>
class Recursos {
  std::map<std::string, std::weak_ptr<T>> cache;
  std::function<std::unique_ptr<T>(const std::string&)> carregar;   // devolve nulo se falhar
  std::shared_ptr<T> substituto;
public:
  Recursos(decltype(carregar) c, std::shared_ptr<T> s) : carregar(std::move(c)), substituto(std::move(s)) {}

  std::shared_ptr<T> pegar(const std::string& nome) {
    if (auto vivo = cache[nome].lock()) return vivo;                 // já está na memória
    std::shared_ptr<T> novo = carregar(nome);
    if (!novo) {
      std::println("  aviso: {} não abriu, usando o substituto", nome);
      return substituto;
    }
    cache[nome] = novo;
    return novo;
  }
};
```

Para testar sem placa de vídeo, a "textura" aqui só conta que nasceu e morreu:

```cpp fase.cpp
#include <vector>
#include "recursos.h"

struct Textura {
  std::string nome;
  explicit Textura(std::string n) : nome(std::move(n)) { std::println("  + carregou {}", nome); }
  ~Textura() { std::println("  - soltou {}", nome); }
};

struct Objeto { std::shared_ptr<Textura> imagem; };

int main() {
  auto doDisco = [](const std::string& n) -> std::unique_ptr<Textura> {
    return n.starts_with("img/") ? std::make_unique<Textura>(n) : nullptr;
  };
  Recursos<Textura> texturas(doDisco, std::make_shared<Textura>("xadrez-rosa"));

  std::println("fase 1:");
  std::vector<Objeto> fase;
  for (int i = 0; i < 50; ++i) fase.push_back({texturas.pegar("img/aspirador")});
  fase.push_back({texturas.pegar("img/faisca")});
  fase.push_back({texturas.pegar("imagem/porta")});              // nome errado
  std::println("  {} objetos, aspirador usado por {}", fase.size(), fase[0].imagem.use_count());

  std::println("fase 2:");
  std::vector<Objeto> nova;
  nova.push_back({texturas.pegar("img/faisca")});                // ainda está na memória
  nova.push_back({texturas.pegar("img/chefe")});
  fase = std::move(nova);                                        // a fase 1 some aqui
  std::println("fim:");
}
```

```bash
g++ -std=c++23 -Wall -Wextra fase.cpp -o fase && ./fase
```

```text saída
  + carregou xadrez-rosa
fase 1:
  + carregou img/aspirador
  + carregou img/faisca
  aviso: imagem/porta não abriu, usando o substituto
  52 objetos, aspirador usado por 50
fase 2:
  + carregou img/chefe
  - soltou img/aspirador
fim:
  - soltou img/faisca
  - soltou img/chefe
  - soltou xadrez-rosa
```

Siga o que aconteceu. Cinquenta pedidos, **uma** carga. O Faísca atravessou de uma fase para a outra sem ser relido. O aspirador foi solto quando o último objeto que o usava sumiu.

Isso só funciona porque a fase 2 foi montada **antes** de a fase 1 ser jogada fora. Na ordem contrária, tudo seria relido. O preço é ter as duas na memória por um instante, e em aparelhos apertados é preciso escolher.

## O substituto

Um nome errado não pode derrubar o jogo na frente do jogador. Também não pode passar despercebido para a equipe. A saída clássica é uma imagem **feia e chamativa**, xadrez rosa e preto, que se enxerga de longe. Para som, um bipe. Para modelo, um cubo.

## Quem carrega, quando

| Momento | Vantagem | Cuidado |
| --- | --- | --- |
| Ao pedir, no meio do jogo | Nada para organizar | Engasgo no primeiro uso |
| Ao entrar na fase, com uma lista | Partida lisa | Tela de carregamento |
| Em segundo plano | Mundo grande sem parar | Pedir antes e mostrar algo enquanto não chega |

Uma lista por fase, com tudo que ela usa, resolve a maioria dos jogos. O caminho em segundo plano está em [Carregamento assíncrono](/conceitos/carregamento-assincrono-em-jogos).

## Por que as engines usam números

`shared_ptr` conta em todo lugar, e uma cópia esquecida em um menu segura uma textura de 20 MB para sempre. Por isso muitas engines entregam um **número** (em inglês, *handle*) no lugar do ponteiro: o dono é sempre o gerenciador, e o número diz qual é.

| | `shared_ptr` | Número (handle) |
| --- | --- | --- |
| Quem decide soltar | O último usuário | O gerenciador |
| Recurso trocado com o jogo aberto | Quem tem o ponteiro vê o velho | Todos passam a ver o novo |
| Gravar em arquivo | Não dá | Dá |

Comece com `shared_ptr`. Quando quiser a segunda coluna, siga para [Gerenciador de recursos com handles](/conceitos/gerenciador-de-recursos-com-handles).

> [!nao] O mesmo nome, escrito igual
>
> Para o `map`, `img/Faisca.png` e `img/faisca.png` são dois recursos, e no Windows os dois abrem o mesmo arquivo. Escolha uma regra (tudo minúsculo, sempre com barra normal) e normalize o nome antes de procurar.

> [!atencao] Soltar antes de fechar a janela
>
> Uma textura precisa ser devolvida com a janela ainda aberta. Se o gerenciador for uma variável global, ele morre **depois** do `main`, tarde demais. Ele é um membro do motor, declarado depois da janela, como em [Inicialização e encerramento](/conceitos/inicializacao-e-encerramento-dos-subsistemas).
