> [!definicao]
>
> A **SFML** (*Simple and Fast Multimedia Library*) é uma biblioteca para jogos 2D, com cinco partes: sistema, janela, gráficos, som e rede. Ao contrário da raylib e da SDL, que são de C, ela é feita de **classes de C++**.

> [!analogia] O kit com caixa e manual
>
> Duas lojas vendem as mesmas ferramentas. Em uma, elas vêm **soltas**, e você devolve cada uma no lugar. Na outra, vêm em maletas: abre, usa, e ao fechar a tampa tudo **volta para o encaixe**. As ferramentas cortam igual. Muda quem se lembra de guardar.

```animacao
kit-com-maleta-cpp
```

## Um círculo na janela

O exemplo da página oficial, versão 3.1. É para rodar na sua máquina:

```cpp trecho: ola.cpp
#include <SFML/Graphics.hpp>

int main() {
  sf::RenderWindow janela(sf::VideoMode({200, 200}), "Faísca");
  sf::CircleShape robo(100.f);
  robo.setFillColor(sf::Color::Yellow);

  while (janela.isOpen()) {
    while (const std::optional evento = janela.pollEvent())
      if (evento->is<sf::Event::Closed>()) janela.close();

    janela.clear();
    janela.draw(robo);
    janela.display();
  }
}
```

Nenhum `Destroy` no fim: janela e círculo se desfazem ao sair do bloco, pelo [RAII](/conceitos/raii-em-cpp).

Para montar, a página oficial indica começar pelo modelo de projeto `cmake-sfml-project`, que baixa e compila a biblioteca junto com o seu jogo.

## As peças

| Classe | É |
| --- | --- |
| `sf::RenderWindow` | A janela onde se desenha |
| `sf::Texture` | Uma imagem na placa |
| `sf::Sprite` | Um desenho que **usa** uma textura, com lugar, giro e tamanho |
| `sf::Font`, `sf::Text` | Letras |
| `sf::View` | A câmera |
| `sf::SoundBuffer`, `sf::Sound` | Som curto, inteiro na memória |
| `sf::Music` | Música, lida aos poucos |
| `sf::Clock` | `restart()` devolve o tempo desde a última vez |

## O quadrado branco

O defeito mais famoso de quem começa com SFML: no lugar do robô aparece um **quadrado branco**. O sprite guarda só um endereço. Se a textura sumir, ele aponta para o nada:

```cpp trecho: a textura morre antes
sf::Sprite carregar() {
  sf::Texture t("robo.png");
  return sf::Sprite(t);          // t é destruída aqui, e o sprite ficou com o endereço dela
}
```

Dá para ver o mecanismo sem a biblioteca, com um objeto que avisa quando ainda existe:

```cpp dono.cpp
#include <map>
#include <memory>
#include <print>
#include <string>

struct Textura {
  std::string nome;
  explicit Textura(std::string n) : nome(std::move(n)) { std::println("  carrega {}", nome); }
  ~Textura() { std::println("  apaga {}", nome); }
};
struct Figura { std::weak_ptr<Textura> t; void desenhar() const { auto p = t.lock(); std::println("  desenha {}", p ? p->nome : "um quadrado branco"); } };

Figura ruim() { auto t = std::make_shared<Textura>("robo.png"); return {t}; }

class Estante {                                          // vive o jogo inteiro
  std::map<std::string, std::shared_ptr<Textura>> itens;
public:
  Figura figura(const std::string& n) {
    auto& t = itens[n];
    if (!t) t = std::make_shared<Textura>(n);
    return {t};
  }
};

int main() {
  std::println("textura dentro da função:");
  ruim().desenhar();
  std::println("textura na estante:");
  Estante estante;
  auto a = estante.figura("robo.png"), b = estante.figura("robo.png");
  a.desenhar(); b.desenhar();
  std::println("fim");
}
```

O resultado:

```text saída
textura dentro da função:
  carrega robo.png
  apaga robo.png
  desenha um quadrado branco
textura na estante:
  carrega robo.png
  desenha robo.png
  desenha robo.png
fim
  apaga robo.png
```

A saída é um [gerenciador de recursos](/conceitos/gerenciador-de-recursos-em-jogos): alguém que vive o jogo todo, guarda as texturas e carrega cada arquivo **uma** vez.

## Da versão 2 para a 3

| Na 2 | Na 3 |
| --- | --- |
| `sf::Event e; while (janela.pollEvent(e))` | `while (const std::optional e = janela.pollEvent())` |
| `e.type == sf::Event::Closed` | `e->is<sf::Event::Closed>()` |
| `setPosition(10, 20)` | `setPosition({10, 20})` |
| `sf::Sprite s;` e depois a textura | O sprite já nasce **com** a textura |

O último item fecha uma parte do problema do quadrado branco: não existe mais sprite sem textura. A que some depois continua possível.

## SFML, SDL ou raylib

| Você quer | Use |
| --- | --- |
| Classes de C++, 2D, código arrumado | SFML |
| Chegar a celular e console | SDL |
| Começar rápido, e brincar também com 3D | raylib |

> [!atencao] Tutorial da versão 2
>
> A 3 saiu no fim de 2024, e boa parte das aulas é anterior. Se o exemplo declara `sf::Event event;` solto, é da 2: o compilador vai reclamar, e a tabela acima traduz.
