> [!definicao]
>
> O **console de depuração** é uma linha em que a equipe digita **comandos** para o jogo que está rodando: `ir 40 12`, `dar bateria 3`, `noite`. Cada comando é uma função do jogo registrada com um nome. Chegar à fase nove com três baterias passa a levar dois segundos.

> [!analogia] O walkie-talkie na obra
>
> O mestre de obras fica no chão e fala no rádio: "**Guindaste, sobe dois metros**". Há um jeito combinado: quem, o quê, quanto. Se ele disser "sobe azul", o outro responde "não entendi, **quantos metros?**". Ninguém precisa subir lá para mexer na alavanca.

```animacao
walkie-talkie-na-obra-cpp
```

## Variável ou comando?

Em [Configuração e variáveis de console](/conceitos/configuracao-e-variaveis-de-console), cada nome guardava um **valor**. Um comando **faz** algo, e recebe argumentos. A maioria dos jogos põe os dois na mesma linha.

## O registro

Queremos registrar uma função comum, sem escrever a leitura do texto toda vez. Os tipos já estão na assinatura dela, e o compilador os conta para nós:

```cpp console.h
#pragma once
#include <algorithm>
#include <charconv>
#include <format>
#include <functional>
#include <map>
#include <sstream>
#include <string>
#include <string_view>
#include <tuple>
#include <vector>

template <class T> constexpr const char* nomeDoTipo() {
  if constexpr (std::is_same_v<T, std::string>) return "texto";
  else if constexpr (std::is_same_v<T, bool>) return "sim/nao";
  else if constexpr (std::is_integral_v<T>) return "inteiro";
  else return "numero";
}
template <class T> bool ler(const std::string& s, T& v) {
  if constexpr (std::is_same_v<T, std::string>) { v = s; return true; }
  else if constexpr (std::is_same_v<T, bool>) { v = s == "sim"; return s == "sim" || s == "nao"; }
  else { auto [fim, erro] = std::from_chars(s.data(), s.data() + s.size(), v); return erro == std::errc{} && fim == s.data() + s.size(); }
}

class Console {
  struct Comando { std::string uso, ajuda; std::function<std::string(const std::vector<std::string>&)> rodar; };
  std::map<std::string, Comando, std::less<>> comandos;
public:
  std::vector<std::string> historico;

  template <class... A>
  void registrar(const std::string& nome, const std::string& ajuda, std::function<std::string(A...)> f) {
    std::string uso = nome;
    ((uso += std::format(" <{}>", nomeDoTipo<A>())), ...);
    comandos[nome] = {uso, ajuda, [f, uso](const std::vector<std::string>& p) -> std::string {
      if (p.size() != sizeof...(A)) return std::format("faltou ou sobrou coisa; uso: {}", uso);
      std::tuple<A...> valores;
      std::string erro;
      std::size_t i = 0;
      std::apply([&](A&... v) {
        ((erro.empty() && !ler(p[i], v) ? void(erro = std::format("\"{}\" não é {}; uso: {}", p[i], nomeDoTipo<A>(), uso)) : void(), ++i), ...);
      }, valores);
      return erro.empty() ? std::apply(f, valores) : erro;
    }};
  }
  // O compilador descobre os tipos a partir da função.
  template <class F> void registrar(const std::string& nome, const std::string& ajuda, F f) { registrar(nome, ajuda, std::function(f)); }

  std::vector<std::string> sugerir(std::string_view comeco) const {
    std::vector<std::string> s;
    for (auto it = comandos.lower_bound(comeco); it != comandos.end() && it->first.starts_with(comeco); ++it) s.push_back(it->first);
    return s;
  }
  std::string rodar(const std::string& linha) {
    std::istringstream e(linha);
    std::string nome, p;
    std::vector<std::string> partes;
    if (!(e >> nome)) return "";
    while (e >> p) partes.push_back(p);
    if (historico.empty() || historico.back() != linha) historico.push_back(linha);
    if (nome == "ajuda") {
      std::string t;
      for (const auto& [n, c] : comandos) t += std::format("{:<24}{}\n", c.uso, c.ajuda);
      return t.substr(0, t.size() - 1);
    }
    auto it = comandos.find(nome);
    if (it != comandos.end()) return it->second.rodar(partes);
    auto parecidos = sugerir(nome.substr(0, 1));
    return std::format("não conheço \"{}\"{}", nome, parecidos.empty() ? "" : "; seria \"" + parecidos.front() + "\"?");
  }
};
```

O trecho que espanta é `sizeof...(A)` e `std::apply`. O primeiro conta os argumentos da função. O segundo a chama com os valores já lidos, na ordem.

```cpp jogo.cpp
#include <print>
#include "console.h"

struct Jogo { float x = 0, y = 0; int baterias = 0; bool imortal = false; std::string fase = "cozinha"; };

void registrarTudo(Console& c, Jogo& j) {
  c.registrar("ir", "leva o Faísca a um ponto", [&j](float x, float y) { j.x = x; j.y = y; return std::format("Faísca em ({}, {})", x, y); });
  c.registrar("dar-bateria", "soma baterias", [&j](int n) { j.baterias += n; return std::format("baterias: {}", j.baterias); });
  c.registrar("imortal", "liga ou desliga o dano", [&j](bool b) { j.imortal = b; return std::string(b ? "nada o machuca" : "volta a se machucar"); });
  c.registrar("fase", "abre uma fase", [&j](std::string nome) { j.fase = nome; return "abrindo " + nome; });
}

int main() {
  Jogo j;
  Console c;
  registrarTudo(c, j);
  for (const char* linha : {"ajuda", "ir 40 12.5", "ir 40", "dar-bateria tres", "dar-bateria 3", "imortal sim", "imotal nao", "fase sotao"})
    std::println("> {}\n{}", linha, c.rodar(linha));
  std::print("Tab depois de \"i\":");
  for (const auto& s : c.sugerir("i")) std::print(" {}", s);
  std::println("\nno histórico: {} linhas; agora x={} baterias={} fase={}", c.historico.size(), j.x, j.baterias, j.fase);
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

```text saída
> ajuda
dar-bateria <inteiro>   soma baterias
fase <texto>            abre uma fase
imortal <sim/nao>       liga ou desliga o dano
ir <numero> <numero>    leva o Faísca a um ponto
> ir 40 12.5
Faísca em (40, 12.5)
> ir 40
faltou ou sobrou coisa; uso: ir <numero> <numero>
> dar-bateria tres
"tres" não é inteiro; uso: dar-bateria <inteiro>
> dar-bateria 3
baterias: 3
> imortal sim
nada o machuca
> imotal nao
não conheço "imotal"; seria "imortal"?
> fase sotao
abrindo sotao
Tab depois de "i": imortal ir
no histórico: 8 linhas; agora x=40 baterias=3 fase=sotao
```

A ajuda se escreveu sozinha, com os tipos certos. Ninguém vai esquecer de atualizá-la.

## Na tela

Com o [Dear ImGui](/conceitos/interface-com-dear-imgui), o console é um texto rolante e um `InputText` com as opções de **Enter para enviar**, de **histórico** nas setas e de **completar** no Tab. A tecla de costume é a que fica abaixo do Esc. Abra com o jogo pausado ou não, conforme o que estiver testando.

## Comandos que pagam a conta

| Comando | Quando salva o dia |
| --- | --- |
| `ir`, `fase` | Repetir um erro no fim do jogo |
| `dar`, `imortal` | Testar o chefe sem treinar |
| `tempo 0.1` | Ver um golpe em câmera lenta |
| `mostrar colisao` | Descobrir por que a porta prende |
| `salvar-estado`, `voltar-estado` | Tentar a mesma cena dez vezes |
| `quebrar` | Conferir se o relatório de queda chega |

Como tudo é texto, uma lista de comandos em um arquivo vira um **roteiro de teste**, e um relato de erro pode trazer as linhas exatas que o repetem.

## Fora da versão do jogador

Tire os comandos de trapaça na **compilação**, com `#ifdef` ou com um arquivo que só entra no projeto da equipe. Esconder atrás de uma senha não adianta: os nomes aparecem dentro do programa, e alguém vai procurar.

Muitos jogos de PC mantêm um console para todos, de propósito, com comandos inofensivos. Aí, marque a partida em que uma trapaça foi usada, para não valer recorde.

> [!atencao] Comando em partida pela rede
>
> Se o console do cliente muda a vida na própria máquina, ele diz uma coisa e o servidor outra. Comandos que mudam o jogo devem ser **pedidos ao servidor**, que confere se quem pede pode.
