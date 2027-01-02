> [!definicao]
>
> O **editor** de uma engine é a ferramenta em que a equipe monta o jogo: põe objetos, ajusta números, liga peças. Por baixo, ele faz uma coisa só: **escreve os arquivos** que o jogo vai ler. Tudo o que você vê nele serve para mudar esses dados sem decorar formatos.

> [!analogia] A casa de bonecas aberta
>
> Na casa de bonecas, a **parede da frente abre**. Você enxerga todos os cômodos de uma vez, pega a mesa com a mão e põe na sala. Quando fecha a parede, a casa volta a ser a da história, e as bonecas só usam o que ficou lá dentro. Ninguém muda o sofá com a casa fechada.

```animacao
casa-de-bonecas-cpp
```

## Dois programas, um código

O erro clássico é fazer o editor à parte, com o próprio jeito de ler e desenhar. Em um mês os dois discordam, e a fase fica diferente no jogo. O certo é os dois dividirem a mesma base. Veja o menor exemplo possível. A base:

```cpp cena.h
#pragma once
#include <fstream>
#include <print>
#include <string>
#include <vector>
#include <nlohmann/json.hpp>

struct Objeto { std::string tipo; int x = 0, y = 0; };
struct Cena { int largura = 16, altura = 5; std::vector<Objeto> objetos; };
NLOHMANN_DEFINE_TYPE_NON_INTRUSIVE(Objeto, tipo, x, y)
NLOHMANN_DEFINE_TYPE_NON_INTRUSIVE(Cena, largura, altura, objetos)

inline Cena abrir(const std::string& arquivo) {
  std::ifstream e(arquivo);
  return e ? nlohmann::json::parse(e).get<Cena>() : Cena{};
}
inline void salvar(const Cena& c, const std::string& arquivo) { std::ofstream(arquivo) << nlohmann::json(c).dump(2) << '\n'; }

inline void desenhar(const Cena& c) {                        // a mesma função para os dois
  for (int y = 0; y < c.altura; ++y) {
    std::string linha(std::size_t(c.largura), '.');
    for (const auto& o : c.objetos) if (o.y == y) linha[std::size_t(o.x)] = o.tipo[0];
    std::println("{}", linha);
  }
}
```

O **jogo** abre e desenha:

```cpp jogo.cpp
#include "cena.h"
int main() { desenhar(abrir("cozinha.json")); }
```

O **editor** abre, muda, confere e grava:

```cpp editor.cpp
#include "cena.h"

int main(int argc, char** argv) {
  if (argc != 4) { std::println("uso: editor TIPO X Y"); return 2; }
  Cena c = abrir("cozinha.json");
  Objeto novo{argv[1], std::stoi(argv[2]), std::stoi(argv[3])};
  if (novo.x < 0 || novo.x >= c.largura || novo.y < 0 || novo.y >= c.altura) {
    std::println("({}, {}) fica fora da cena de {} por {}", novo.x, novo.y, c.largura, c.altura);
    return 1;
  }
  c.objetos.push_back(novo);
  salvar(c, "cozinha.json");
}
```

```bash
g++ -std=c++23 editor.cpp -o editor && g++ -std=c++23 jogo.cpp -o jogo
./editor faisca 1 4
./editor porta 14 4
./editor aspirador 8 4
./editor bateria 20 1 || echo "nada foi gravado"
./jogo
```

```text saída
(20, 1) fica fora da cena de 16 por 5
nada foi gravado
................
................
................
................
.f......a.....p.
```

Isto já é um editor. Falta conforto: clicar em vez de digitar, ver a mudança na hora, desfazer. É disso que trata este módulo. Repare no que ele já tem de certo: confere antes de gravar e usa o mesmo `desenhar` do jogo.

## As partes de um editor completo

| Parte | Para quê | Artigo |
| --- | --- | --- |
| Visão da cena | Ver e arrastar objetos | [Gizmos](/conceitos/gizmos-mover-girar-e-escalar) |
| Hierarquia | A lista de tudo que existe, em árvore | [Hierarquia e inspetor](/conceitos/hierarquia-de-cena-e-inspetor) |
| Inspetor | Os campos do objeto escolhido | O mesmo artigo |
| Navegador de arquivos | Achar modelos, sons e fases | [O caminho de um asset](/conceitos/o-caminho-de-um-asset-ate-o-jogo) |
| Botão de jogar | Testar sem sair | [Rodar o jogo no editor](/conceitos/rodar-o-jogo-dentro-do-editor) |
| Console | Mensagens e comandos | [Console de depuração](/conceitos/console-e-comandos-de-depuracao) |
| Desfazer | Errar sem medo | [Desfazer e refazer](/conceitos/desfazer-e-refazer-em-jogos) |

## Três jeitos de organizar

| Desenho | Como é | Exemplo |
| --- | --- | --- |
| Editor dentro do jogo | Uma tecla abre os painéis por cima | Muitos jogos com engine própria |
| Editor que contém o jogo | Um programa grande com um quadro onde o jogo roda | Unity, Unreal, Godot |
| Ferramentas separadas | Um editor de mapas, um de materiais | Tiled, LDtk, Blender |

Para uma pessoa só, o primeiro rende mais: o desenho, a câmera e a carga já existem. Os painéis saem com o [Dear ImGui](/conceitos/interface-com-dear-imgui).

## O que o editor precisa prometer

1. **Nunca perder trabalho.** Salva sozinho, guarda a versão anterior, sobrevive a uma queda.
2. **O que se vê é o que se joga.** Mesma luz, mesma física, mesma escala.
3. **Resposta rápida.** Mudou, apareceu. Cada segundo de espera é uma ideia que não foi testada.
4. **Arquivo que se junta.** Texto em ordem fixa, para duas pessoas trabalharem no Git.

```ramos
Preciso escrever um editor?
Uso Unity, Unreal ou Godot -> Não; escreva pequenas extensões para o deles
O jogo é 2D com mapas de quadradinhos -> Não; use Tiled ou LDtk
A equipe edita JSON à mão e erra toda semana -> Sim, um painel pequeno para aquele arquivo
Tenho engine própria e várias fases -> Sim, aos poucos, dentro do jogo
```

> [!atencao] O editor que nunca acaba
>
> Editor é divertido de programar e não tem fim. Conte as horas que cada painel poupa por semana. Se ele custou um mês e poupa dez minutos, o jogo ficou parado por nada.
