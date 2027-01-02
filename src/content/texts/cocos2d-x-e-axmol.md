> [!definicao]
>
> **Cocos2d-x** é uma engine 2D em C++, com código aberto, usada em milhares de jogos de celular na década de 2010. **Axmol** é uma continuação dela, criada a partir da versão 4 e mantida pela comunidade.

> [!analogia] O armazém do avô
>
> O armazém do avô atendia o bairro inteiro. Ele se aposentou e abriu outra loja, mais moderna, do outro lado da cidade. Dois fregueses ficaram com **o ponto antigo**: mesma prateleira, mesmo caderno, e luz nova no teto. Quem já comprava ali nem precisou aprender o caminho.

```animacao
armazem-do-avo-cpp
```

## Em que pé está cada um

| | Situação em janeiro de 2027 |
| --- | --- |
| **Cocos2d-x** | A página do projeto diz que não recomenda mais para quem começa |
| **Cocos Creator** | A indicação dos autores: editor visual, código em TypeScript |
| **Axmol** | Ativo. A linha 2.x é a estável, e a 3 está em desenvolvimento |

O Axmol tem licença MIT e chega a Windows, Linux, macOS, Android, iOS e navegador. A linha 2.x pede C++20.

Você pode encontrar Cocos2d-x em um emprego: muito jogo antigo ainda recebe atualização.

## Como se programa

A tela é uma **cena**, e tudo nela é um **nó** pendurado em outro. Nós recebem **ações**. Um trecho no estilo do Cocos2d-x, para ler, não para rodar aqui:

```cpp trecho: a cara do código
auto robo = Sprite::create("robo.png");
robo->setPosition(100, 200);
cena->addChild(robo);

robo->runAction(Sequence::create(
    MoveBy::create(1.0f, Vec2(200, 0)),
    FadeOut::create(0.5f),
    RemoveSelf::create(),
    nullptr));
```

"Ande, suma, retire-se." A lista de ações diz o que antes pediria três estados e um relógio.

## A regra de memória que confunde

Não há `new` nem `delete` ali. `create` devolve um objeto com **conta de donos**, como em um [shared_ptr](/conceitos/shared-ptr-e-weak-ptr-em-cpp) antigo, e com uma promessa: "no fim do quadro, se ninguém me quis, pode jogar fora". Uma imitação do mecanismo:

```cpp conta.cpp
#include <print>
#include <string>
#include <vector>

class No {
  int donos = 1;
  std::vector<No*> filhos;
  static inline std::vector<No*> fim_do_quadro;
  explicit No(std::string n) : nome(std::move(n)) {}
  ~No() { std::println("    some: {}", nome); for (auto* f : filhos) f->release(); }
public:
  std::string nome;
  static No* create(std::string n) { auto* p = new No(std::move(n)); fim_do_quadro.push_back(p); return p; }
  void retain() { ++donos; }
  void release() { if (--donos == 0) delete this; }
  void addChild(No* f) { f->retain(); filhos.push_back(f); }
  static void fechar_quadro() { for (auto* p : fim_do_quadro) p->release(); fim_do_quadro.clear(); }
};

int main() {
  No* cena = No::create("cena");
  cena->retain();                                // a engine segura a cena em uso
  cena->addChild(No::create("robô"));
  No* guardado = No::create("chefe da fase 2");  // ninguém o pendurou
  std::println("fim do quadro 1");
  No::fechar_quadro();
  (void)guardado;                                // daqui em diante aponta para o nada
  std::println("fim do jogo");
  cena->release();
}
```

O resultado:

```text saída
fim do quadro 1
    some: chefe da fase 2
fim do jogo
    some: cena
    some: robô
```

O chefe sumiu no fim do **primeiro** quadro. Usá-lo na fase 2 é acesso a memória devolvida, e costuma cair longe dali. Quem guarda um nó fora da árvore chama `retain()` ao guardar e `release()` ao largar. Ou usa `RefPtr`, que faz as duas coisas.

## Sair do Cocos2d-x

```ramos
Qual é o seu caso?
Jogo no ar, poucas mudanças -> fique, e atualize só o que a loja exigir
Jogo no ar, com anos pela frente -> Axmol, que tem guia de migração
Jogo novo, equipe de C++ -> Axmol ou SDL
Jogo novo, equipe qualquer -> Godot, Unity ou Cocos Creator
```

> [!atencao] Aula antiga, versão nova
>
> A maioria dos tutoriais é de 2014 a 2018. Entre a versão 3 e a 4, e de novo no Axmol, mudaram nomes e a montagem. Olhe a **data** antes de copiar.
