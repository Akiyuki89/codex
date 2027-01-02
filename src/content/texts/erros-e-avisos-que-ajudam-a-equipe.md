> [!definicao]
>
> Quem mais lê mensagens de erro em um jogo **não** é quem programa: é a artista, o músico, quem monta a fase. Uma mensagem que ajuda diz **onde** foi, **o que** está errado e **como consertar**, com palavras de quem vai ler.

> [!analogia] A placa do degrau
>
> No corredor há um degrau escondido. Uma placa na portaria, "cuidado neste prédio", não serve para nada. A que funciona fica **em cima do degrau**, amarela, e diz "**degrau: levante o pé**". Está no lugar certo, conta qual é o perigo e o que fazer. E há uma só: se cada piso tivesse a sua, ninguém leria.

```animacao
placa-do-degrau-cpp
```

## Antes e depois

| O que o programa dizia | O que a artista precisava |
| --- | --- |
| `assert(tex != 0)` | porta.json, campo "textura": não existe "maderia.png". Você quis dizer "madeira.png"? |
| `Error 0x80070002` | Não achei sons/plin.ogg. Ele foi movido ou renomeado? |
| `invalid value` | robo.json, "vida": 500 passa do limite, que é 100 |

## Um conferidor que conversa

Este programa confere um arquivo de inimigos. Ele **não para** no primeiro problema, para a pessoa consertar tudo de uma vez:

```cpp relatorio.h
#pragma once
#include <algorithm>
#include <map>
#include <print>
#include <string>
#include <vector>

enum class Peso { aviso, erro };
struct Problema { Peso peso; std::string onde, oque, conserto; };

class Relatorio {
  std::vector<Problema> lista;
public:
  void erro(std::string onde, std::string oque, std::string conserto) { lista.push_back({Peso::erro, onde, oque, conserto}); }
  void aviso(std::string onde, std::string oque, std::string conserto) { lista.push_back({Peso::aviso, onde, oque, conserto}); }
  bool grave() const { return std::ranges::contains(lista, Peso::erro, &Problema::peso); }
  void mostrar() const {
    std::map<std::pair<std::string, std::string>, std::vector<const Problema*>> grupos;     // iguais ficam juntos
    for (const auto& p : lista) grupos[{p.oque, p.conserto}].push_back(&p);
    for (Peso peso : {Peso::erro, Peso::aviso})              // primeiro o que impede
      for (const auto& [chave, ps] : grupos) {
        if (ps[0]->peso != peso) continue;
        std::print("{} {}", peso == Peso::erro ? "ERRO " : "aviso", ps[0]->onde);
        if (ps.size() > 1) std::print(" e mais {}", ps.size() - 1);
        std::println(": {}\n      -> {}", chave.first, chave.second);
      }
    auto erros = std::ranges::count(lista, Peso::erro, &Problema::peso);
    std::println("erros: {}, avisos: {}", erros, std::ssize(lista) - erros);
  }
};

// Quantas letras é preciso trocar, pôr ou tirar.
inline int diferenca(const std::string& a, const std::string& b) {
  std::vector<int> linha(b.size() + 1);
  for (std::size_t j = 0; j <= b.size(); ++j) linha[j] = int(j);
  for (std::size_t i = 1; i <= a.size(); ++i) {
    int canto = std::exchange(linha[0], int(i));
    for (std::size_t j = 1; j <= b.size(); ++j) {
      int troca = canto + (a[i - 1] != b[j - 1]);
      canto = std::exchange(linha[j], std::min({linha[j] + 1, linha[j - 1] + 1, troca}));
    }
  }
  return linha[b.size()];
}

inline std::string quisDizer(const std::string& s, const std::vector<std::string>& validos) {
  auto melhor = std::ranges::min_element(validos, {}, [&](const auto& v) { return diferenca(s, v); });
  if (melhor != validos.end() && diferenca(s, *melhor) <= (int(s.size()) + 2) / 3) return "você quis dizer \"" + *melhor + "\"?";
  std::string t = "use um destes:";
  for (const auto& v : validos) t += " " + v;
  return t;
}
```

A conta das letras está explicada em [Distância de edição](/conceitos/distancia-de-edicao). O limite, de um terço das letras, evita palpites absurdos: se nada se parece, mostramos a lista.

```json inimigos.json
{
  "rato":      { "vida": 20,  "velocidade": 90, "som": "guincho" },
  "aspirador": { "vida": 500, "velocidad": 30, "som": "motor" },
  "gato":      { "velocidade": 120, "som": "miado" },
  "vassoura":  { "vida": "dez", "velocidade": 10, "som": "motro" },
  "espanador": { "vida": 5, "velocidade": 15, "som": "trovoada" }
}
```

```cpp conferir.cpp
#include <format>
#include <fstream>
#include <nlohmann/json.hpp>
#include "relatorio.h"

int main() {
  const std::vector<std::string> campos{"vida", "velocidade", "som"}, sons{"guincho", "motor", "miado"};
  Relatorio r;
  auto j = nlohmann::ordered_json::parse(std::ifstream("inimigos.json"));
  for (const auto& [nome, i] : j.items()) {
    auto onde = [&](const std::string& campo) { return std::format("inimigos.json, {}, \"{}\"", nome, campo); };
    for (const auto& [campo, v] : i.items())
      if (!std::ranges::contains(campos, campo)) r.erro(onde(campo), "campo desconhecido", quisDizer(campo, campos));
    if (!i.contains("vida")) r.aviso(onde("vida"), "não foi dita", "vai valer 10; escreva o número para ter certeza");
    else if (!i["vida"].is_number()) r.erro(onde("vida"), std::format("esperava um número e veio {}", i["vida"].dump()), "escreva sem aspas, como 10");
    else if (i["vida"] > 100) r.erro(onde("vida"), std::format("{} passa do limite", i["vida"].dump()), "o máximo é 100");
    if (i.contains("som") && !std::ranges::contains(sons, i["som"].get<std::string>()))
      r.erro(onde("som"), std::format("não existe o som {}", i["som"].dump()), quisDizer(i["som"], sons));
  }
  r.mostrar();
  for (int f = 1; f <= 40; ++f) r.aviso(std::format("fase{}.json", f), "sem música", "escolha uma em \"musica\" ou escreva \"silencio\"");
  std::println("--- depois de conferir também as 40 fases");
  r.mostrar();
  return r.grave() ? 1 : 0;
}
```

```bash
g++ -std=c++23 -Wall -Wextra conferir.cpp -o conferir && ./conferir
```

```text saída
ERRO  inimigos.json, aspirador, "vida": 500 passa do limite
      -> o máximo é 100
ERRO  inimigos.json, aspirador, "velocidad": campo desconhecido
      -> você quis dizer "velocidade"?
ERRO  inimigos.json, vassoura, "vida": esperava um número e veio "dez"
      -> escreva sem aspas, como 10
ERRO  inimigos.json, vassoura, "som": não existe o som "motro"
      -> você quis dizer "motor"?
ERRO  inimigos.json, espanador, "som": não existe o som "trovoada"
      -> use um destes: guincho motor miado
aviso inimigos.json, gato, "vida": não foi dita
      -> vai valer 10; escreva o número para ter certeza
erros: 5, avisos: 1
--- depois de conferir também as 40 fases
ERRO  inimigos.json, aspirador, "vida": 500 passa do limite
      -> o máximo é 100
ERRO  inimigos.json, aspirador, "velocidad": campo desconhecido
      -> você quis dizer "velocidade"?
ERRO  inimigos.json, vassoura, "vida": esperava um número e veio "dez"
      -> escreva sem aspas, como 10
ERRO  inimigos.json, vassoura, "som": não existe o som "motro"
      -> você quis dizer "motor"?
ERRO  inimigos.json, espanador, "som": não existe o som "trovoada"
      -> use um destes: guincho motor miado
aviso inimigos.json, gato, "vida": não foi dita
      -> vai valer 10; escreva o número para ter certeza
aviso fase1.json e mais 39: sem música
      -> escolha uma em "musica" ou escreva "silencio"
erros: 5, avisos: 41
```

As quarenta fases sem música ocuparam duas linhas. Se fossem oitenta, os erros de verdade teriam subido para fora da tela.

## Erro, aviso ou silêncio

| Situação | O que fazer |
| --- | --- |
| O jogo não pode seguir | Erro; não abre, e diz por quê |
| Dá para seguir com um substituto | Aviso, e o substituto **chama a atenção** |
| Está certo, e só é incomum | Nada, ou uma nota no painel |

O substituto clássico é a **textura rosa-choque**. Ninguém a confunde com arte pronta. Já uma textura cinza discreta chega à loja.

## Onde o aviso aparece

O melhor aviso é o que chega mais cedo:

**Quanto antes, mais barato**

```fluxo
No próprio painel | O campo fica vermelho ao digitar
Ao salvar o arquivo | Um minuto depois
Ao enviar para o repositório | No mesmo dia, para quem errou
Ao abrir o jogo | Alguém para o que fazia
No jogador | Tarde demais
```

E um clique na mensagem deve abrir o arquivo, no objeto certo.

## Escrever a frase

- Diga o nome do arquivo e do campo **como a pessoa os vê**.
- Mostre o valor que veio e o que se esperava.
- Evite "inválido", "falhou" e "erro desconhecido" sozinhos.
- Não acuse. "Não achei o arquivo" ajuda mais que "você passou um arquivo errado".
- Ofereça o próximo passo, mesmo que seja "**mostre isto a quem cuida do som**".

> [!nao] Meça as suas mensagens
>
> Quando alguém perguntar "o que é isso?" no chat, a mensagem falhou. Conserte a **mensagem** naquele dia, e não só o problema. Em poucas semanas, as perguntas diminuem.

> [!atencao] O aviso de todo dia
>
> Se a equipe abre o jogo e sempre vê 312 avisos, ninguém notará o 313º. Zere a lista uma vez, com uma tarde de trabalho, e depois trate aviso novo como novidade.
