> [!definicao]
>
> Uma **variável de console** (em inglês, *cvar*) é um valor do jogo que tem **nome** e pode ser mudado sem recompilar: no arquivo de configuração, antes de abrir, ou em uma linha digitada durante a partida. Volume, altura do pulo e mostrar caixas de colisão são bons exemplos.

> [!analogia] A mesa de som do show
>
> O técnico não para a banda para consertar o volume do baixo. Ele tem uma mesa com **um botão para cada coisa**, com nome embaixo e um fim de curso. Gira e escuta. Ao achar o ponto, anota na folha, e amanhã a mesa já começa daquele jeito.

```animacao
mesa-de-som-cpp
```

## Por que não uma constante

Ajustar um pulo é tentar trinta vezes. Com `constexpr float pulo = 600;`, cada tentativa pede fechar, compilar, abrir e andar até o buraco. Digitando `pulo 620` com o jogo aberto, leva dois segundos.

Serve também para quem não programa. A pessoa que desenha as fases ajusta a velocidade do aspirador sem pedir nada a ninguém.

## O registro

Cada variável mora no sistema que a usa e se apresenta ao registro com nome, valor inicial, limites e descrição:

```cpp console.h
#pragma once
#include <charconv>
#include <format>
#include <map>
#include <sstream>
#include <string>

struct Variavel {
  float valor, padrao, minimo, maximo;
  std::string ajuda;
  bool trapaca = false;
  operator float() const { return valor; }               // usar como um número comum
};

class Console {
  std::map<std::string, Variavel*> registro;
public:
  bool permiteTrapaca = false;

  void registrar(const std::string& nome, Variavel& v) { registro[nome] = &v; }

  // Aceita "nome" (mostra) ou "nome valor" (muda). Devolve a resposta em texto.
  std::string executar(const std::string& linha) {
    std::istringstream l(linha);
    std::string nome, texto;
    l >> nome >> texto;
    if (nome.empty() || nome[0] == '#') return "";

    auto it = registro.find(nome);
    if (it == registro.end()) return std::format("não conheço \"{}\"", nome);
    Variavel& v = *it->second;
    if (texto.empty()) return std::format("{} = {} (padrão {}) | {}", nome, v.valor, v.padrao, v.ajuda);
    if (v.trapaca && !permiteTrapaca) return std::format("{} só funciona em modo de teste", nome);

    float novo = 0;
    auto [fim, erro] = std::from_chars(texto.data(), texto.data() + texto.size(), novo);
    if (erro != std::errc{} || fim != texto.data() + texto.size())
      return std::format("\"{}\" não é um número", texto);
    if (!(novo >= v.minimo && novo <= v.maximo))
      return std::format("{} vai de {} a {}", nome, v.minimo, v.maximo);
    v.valor = novo;
    return std::format("{} = {}", nome, v.valor);
  }

  std::string mudadas() const {                          // o que vale a pena gravar
    std::string t;
    for (const auto& [nome, v] : registro)
      if (v->valor != v->padrao && !v->trapaca) t += std::format("{} {}\n", nome, v->valor);
    return t;
  }
};
```

Um arquivo de configuração é uma lista de linhas que alguém digitaria. Não é preciso outro leitor:

```text faisca.cfg
# ajustes da Ana
volume 0.4
pulo 620
gravdade 1700
```

```cpp jogo.cpp
#include <fstream>
#include <print>
#include "console.h"

Variavel volume{0.8f, 0.8f, 0, 1, "volume geral"};
Variavel pulo{600, 600, 100, 1500, "velocidade do pulo"};
Variavel gravidade{1800, 1800, 0, 5000, "puxão para baixo"};
Variavel invencivel{0, 0, 0, 1, "1 = não perde vida", true};

int main() {
  Console c;
  c.registrar("volume", volume);
  c.registrar("pulo", pulo);
  c.registrar("gravidade", gravidade);
  c.registrar("invencivel", invencivel);

  auto dizer = [](const std::string& r) { if (!r.empty()) std::println("   {}", r); };

  std::println("lendo faisca.cfg");
  std::ifstream arquivo("faisca.cfg");
  for (std::string linha; std::getline(arquivo, linha);) dizer(c.executar(linha));

  for (const char* digitado : {"pulo", "pulo alto", "pulo 9999", "invencivel 1", "gravidade 1500"}) {
    std::println("> {}", digitado);
    dizer(c.executar(digitado));
  }

  std::println("altura do pulo: {:.0f}", pulo * pulo / (2 * gravidade));
  std::print("para gravar:\n{}", c.mudadas());
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

```text saída
lendo faisca.cfg
   volume = 0.4
   pulo = 620
   não conheço "gravdade"
> pulo
   pulo = 620 (padrão 600) | velocidade do pulo
> pulo alto
   "alto" não é um número
> pulo 9999
   pulo vai de 100 a 1500
> invencivel 1
   invencivel só funciona em modo de teste
> gravidade 1500
   gravidade = 1500
altura do pulo: 128
para gravar:
gravidade 1500
pulo 620
volume 0.4
```

A linha com `gravdade`, sem um i, não derrubou nada e foi apontada. Um leitor que ignora em silêncio o que não conhece faz a pessoa passar a tarde mudando um valor que nunca é lido.

`std::from_chars` converte sem depender do idioma do computador: o ponto é sempre ponto, mesmo em um Windows em português. O assunto está em [Converter entre texto e número](/conceitos/converter-entre-texto-e-numero-em-cpp).

Os valores são lidos direto pela variável, `pulo * pulo`, sem procurar o nome. O nome só é usado quando alguém digita.

## De onde vem o valor

Vários lugares podem querer dar o valor. A ordem comum, do mais fraco ao mais forte:

**Quem manda no valor**

```fluxo
Padrão no código | O jogo abre mesmo sem arquivo nenhum
Arquivo do jogo | O que a equipe decidiu
Arquivo da pessoa | O que o jogador escolheu no menu
Linha de comando | Para testes: --pulo 620
Console | Vale até fechar
```

Como o de baixo é aplicado depois, ele ganha. Grave só o que **mudou** em relação ao padrão. Assim, se a equipe melhorar um padrão, quem nunca mexeu recebe a melhora.

## O que mostrar ao jogador

| Tipo | Exemplo | Versão final |
| --- | --- | --- |
| Opção | Volume, idioma, tela cheia | No menu |
| Ajuste fino | Altura do pulo | Vira dado da fase, fora do console |
| Depuração | Mostrar colisões | Desligado ou escondido |
| Trapaça | Ficar invencível | Bloqueado, sobretudo em partidas em rede |

Em jogo em rede, quem decide é o servidor. Bloquear o comando no computador do jogador ajuda contra curiosos, e não contra quem altera o programa.

> [!nao] O console de verdade
>
> Aqui só existe a parte que entende a linha. A janelinha que desce com a tecla de aspas, com histórico e sugestão de nomes, está em [Console e comandos de depuração](/conceitos/console-e-comandos-de-depuracao).

> [!atencao] Mudar na hora errada
>
> Trocar a resolução ou a qualidade das sombras no meio do desenho pode usar uma textura que acabou de ser apagada. Variáveis desse tipo marcam "mudou", e o sistema dono aplica no começo do quadro seguinte.
