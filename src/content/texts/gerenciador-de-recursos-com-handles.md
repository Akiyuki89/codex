> [!definicao]
>
> Neste gerenciador, quem pede uma imagem recebe um **handle**: um número pequeno que diz **qual** recurso, e não onde ele está na memória. O dono é sempre o gerenciador. Ele pode recarregar, mudar de lugar ou soltar, e ninguém fica com um ponteiro velho na mão.

> [!analogia] A chapelaria do baile
>
> Na entrada do baile, você entrega o casaco e recebe uma **ficha com número**. Se a moça mudar os casacos de arara para passar um cano, sua ficha continua valendo. Se o casaco caiu no molho, ela manda lavar, e na saída você recebe o mesmo, limpo. E ninguém leva casaco com a ficha do baile do ano passado, porque a **cor mudou**.

```animacao
chapelaria-do-baile-cpp
```

## O que muda em relação ao ponteiro

A versão com [`shared_ptr`](/conceitos/gerenciador-de-recursos-em-jogos) solta o recurso quando o último usuário some. Esta deixa a decisão com a engine. Em troca, pede duas coisas: uma tabela e um pouco de disciplina.

A ideia de lugar mais geração está em [Identificadores](/conceitos/identificadores-handles-guid-e-hash-de-nome). Aqui ela ganha um **tipo**, para a compilação recusar trocas:

```cpp recursos.h
#pragma once
#include <cstdint>
#include <functional>
#include <map>
#include <memory>
#include <string>
#include <utility>
#include <vector>

namespace bancada {
template <class T>
struct Alca {                                       // "handle": uma por tipo de recurso
  std::uint32_t lugar = 0, geracao = 0;             // geração 0: nenhum
  bool operator==(const Alca&) const = default;
};

template <class T>
class Recursos {
  struct Vaga { std::string nome; std::unique_ptr<T> coisa; std::uint32_t geracao = 1; int usos = 0; };
  using Carregar = std::function<std::unique_ptr<T>(const std::string&)>;    // nulo se falhar

  std::vector<Vaga> vagas;
  std::map<std::string, std::uint32_t> ondeEsta;
  Carregar carregar;
  T substituto;

  bool vale(Alca<T> a) const { return a.lugar < vagas.size() && vagas[a.lugar].geracao == a.geracao; }

public:
  Recursos(Carregar c, T s) : carregar(std::move(c)), substituto(std::move(s)) {}

  Alca<T> pegar(const std::string& nome) {          // mais um usuário
    auto it = ondeEsta.find(nome);
    if (it == ondeEsta.end()) {
      std::uint32_t i = 0;
      while (i < vagas.size() && !vagas[i].nome.empty()) ++i;                // procura um lugar vazio
      if (i == vagas.size()) vagas.emplace_back();
      vagas[i].nome = nome;
      vagas[i].coisa = carregar(nome);              // pode ser nulo: o lugar fica reservado
      it = ondeEsta.emplace(nome, i).first;
    }
    Vaga& v = vagas[it->second];
    ++v.usos;
    return {it->second, v.geracao};
  }
  const T& ver(Alca<T> a) const {                   // nunca falha
    return vale(a) && vagas[a.lugar].coisa ? *vagas[a.lugar].coisa : substituto;
  }
  void largar(Alca<T> a) { if (vale(a) && vagas[a.lugar].usos > 0) --vagas[a.lugar].usos; }

  bool recarregar(const std::string& nome) {        // mesma vaga, mesma geração, conteúdo novo
    auto it = ondeEsta.find(nome);
    if (it == ondeEsta.end()) return false;
    auto novo = carregar(nome);
    if (!novo) return false;                        // arquivo quebrado: fica o antigo
    vagas[it->second].coisa = std::move(novo);
    return true;
  }
  int limpar() {                                    // solta o que ninguém usa
    int soltos = 0;
    for (Vaga& v : vagas) {
      if (v.nome.empty() || v.usos > 0) continue;
      ondeEsta.erase(v.nome);
      v = Vaga{"", nullptr, v.geracao + 1, 0};      // alças antigas deixam de valer
      ++soltos;
    }
    return soltos;
  }
};
}
```

Três escolhas que valem para qualquer engine:

- **`ver` nunca falha.** Devolve o substituto se a alça for velha ou se o arquivo não abriu. Quem desenha não precisa de um `if` em cada linha.
- **`largar` não solta.** Só diminui a conta. A memória volta em `limpar`, chamada na troca de fase, longe do combate.
- **O lugar fica reservado mesmo quando a carga falha.** Assim, criar o arquivo que faltava e recarregar conserta tudo sem reiniciar.

## Trocar com o jogo aberto

Para testar, um "disco" de mentira, em um `map`:

```cpp usar.cpp
#include <print>
#include "recursos.h"

using namespace bancada;
struct Imagem { std::string pontos; };
struct Som { int duracao = 0; };

int main() {
  std::map<std::string, std::string> disco{{"faisca", "amarelo"}, {"aspirador", "cinza"}};
  Recursos<Imagem> imagens(
      [&](const std::string& n) -> std::unique_ptr<Imagem> {
        return disco.contains(n) ? std::make_unique<Imagem>(disco[n]) : nullptr;
      },
      Imagem{"XADREZ ROSA"});

  const Alca<Imagem> heroi = imagens.pegar("faisca"), heroiNoMenu = imagens.pegar("faisca");
  const Alca<Imagem> inimigo = imagens.pegar("aspirador"), porta = imagens.pegar("porta");
  auto mostra = [&](const char* quando) {
    std::println("{:<22} faisca={} aspirador={} porta={}", quando, imagens.ver(heroi).pontos,
                 imagens.ver(inimigo).pontos, imagens.ver(porta).pontos);
  };
  std::println("mesma alça? {}", heroi == heroiNoMenu ? "sim" : "não");
  mostra("fase carregada");

  disco["faisca"] = "amarelo com boné";             // a artista salvou por cima
  disco["porta"] = "azul";                          // e lembrou do arquivo que faltava
  imagens.recarregar("faisca");
  imagens.recarregar("porta");
  mostra("depois de recarregar");

  imagens.largar(inimigo);                          // a fase nova não tem aspirador
  std::println("soltos: {}", imagens.limpar());
  const Alca<Imagem> gato = imagens.pegar("gato");
  std::println("gato: lugar {} geração {}; aspirador: lugar {} geração {}", gato.lugar, gato.geracao, inimigo.lugar, inimigo.geracao);
  mostra("alça velha");
  std::println("tamanho: {} bytes", sizeof heroi);
}
```

```bash
g++ -std=c++23 -Wall -Wextra usar.cpp -o usar && ./usar
```

```text saída
mesma alça? sim
fase carregada         faisca=amarelo aspirador=cinza porta=XADREZ ROSA
depois de recarregar   faisca=amarelo com boné aspirador=cinza porta=azul
soltos: 1
gato: lugar 1 geração 2; aspirador: lugar 1 geração 1
alça velha             faisca=amarelo com boné aspirador=XADREZ ROSA porta=azul
tamanho: 8 bytes
```

O boné apareceu sem ninguém pedir a imagem de novo. O gato ocupou o lugar do aspirador, e quem ainda segurava a alça antiga viu o xadrez rosa em vez de desenhar um gato por engano.

E se alguém tentar passar uma imagem para quem espera um som?

```cpp
Alca<Som> s = heroi;      // tipos diferentes
```

```text saída
erro do compilador: could not convert ‘heroi’ from ‘Alca<Imagem>’ to ‘Alca<Som>’
```

O compilador recusa. Com um `int` para tudo, o erro apareceria como um chiado no alto-falante.

## Quem chama largar?

Esquecer de largar mantém a memória ocupada. Largar duas vezes solta cedo demais. Para não depender da memória de ninguém, prenda a alça a algo que já tem fim:

| Dono | Quando larga |
| --- | --- |
| A fase | Guarda uma lista com todas as alças e larga ao sair |
| Um componente do [ECS](/conceitos/ecs-proprio-em-jogos) | Quando a entidade é apagada |
| Uma classe com [RAII](/conceitos/raii-em-cpp) | No destrutor |

A primeira resolve a maioria dos jogos, e é a que a Bancada usa.

> [!nao] O jeito de dentro pode mudar
>
> `pegar` procura um lugar vazio andando pela lista. Com centenas de recursos, ninguém nota. Com milhares, guarde os livres em outra lista. Como ninguém de fora vê as vagas, a mudança não aparece em mais nenhum arquivo.

> [!atencao] Guardar o que ver devolveu
>
> `const Imagem& i = imagens.ver(a)` é para usar **agora**. Se ela virar membro de uma classe, a próxima recarga destrói a imagem e a referência aponta para o nada. Guarde a alça e chame `ver` a cada uso: é uma soma e uma comparação.
