> [!definicao]
>
> A **entrada** é tudo o que a pessoa faz com as mãos. O trabalho do gameplay é transformar esse movimento em **intenção**: "quer pular", "quer andar devagar para a esquerda". Um bom tratamento de entrada é invisível; um ruim faz a pessoa dizer "mas eu apertei!".

> [!analogia] O controle remoto da sala
>
> Na casa da avó há um controle só, que serve à TV e ao aparelho de som. O botão **+** aumenta o volume da TV se ela está escolhida, e o do som se a escolha é ele. O botão é o mesmo. Quem decide o que ele faz é **quem está ouvindo agora**. E quando o menu da TV está aberto, a seta não muda de canal: ela anda pelo menu.

```animacao
controle-remoto-da-sala-cpp
```

A tabela que liga tecla a ação já foi montada em [Ações no lugar de teclas](/conceitos/acoes-no-lugar-de-teclas). Aqui vem o que fica entre essa tabela e o herói.

## Apertou, segurou, soltou

| Momento | Pergunta | Uso |
| --- | --- | --- |
| Apertou | Começou **agora**? | Pular, atirar uma vez, confirmar |
| Segurado | Continua embaixo? | Correr, atirar sem parar, carregar um golpe |
| Soltou | Acabou **agora**? | Soltar a flecha, cortar o pulo |

"Apertou" dura um instante, e aí mora um defeito sorrateiro. Com [passo fixo](/conceitos/passo-de-tempo-fixo-e-variavel), um quadro da tela pode ter **zero** passos de jogo, ou dois. Se o aperto só vale naquele quadro, no primeiro caso ele se perde. No segundo, conta duas vezes. A saída é guardar o aperto até alguém usá-lo:

```cpp botao.cpp
#include <print>
#include <string_view>

struct Botao {
  bool segurado = false;
  bool pendente = false;                         // apertou, e ninguém usou ainda

  void lerQuadro(bool embaixo) {                 // uma vez por quadro da tela
    if (embaixo && !segurado) pendente = true;
    segurado = embaixo;
  }
  bool usarAperto() {                            // dentro do passo do jogo
    bool tinha = pendente;
    pendente = false;
    return tinha;
  }
};

int main() {
  // 'X' = botão embaixo naquele quadro. Ao lado, quantos passos de jogo couberam no quadro.
  const std::string_view dedo = "..X..XX..X.";
  const int passos[] = {1, 1, 0, 1, 2, 2, 1, 1, 1, 0, 1};
  int ingenuo = 0, guardado = 0;
  Botao b;
  bool antes = false;
  for (size_t q = 0; q < dedo.size(); ++q) {
    bool embaixo = dedo[q] == 'X';
    b.lerQuadro(embaixo);
    for (int p = 0; p < passos[q]; ++p) {
      if (embaixo && !antes) ++ingenuo;          // olha só para este quadro
      if (b.usarAperto()) ++guardado;
    }
    antes = embaixo;
  }
  std::println("a pessoa apertou 3 vezes");
  std::println("olhando só o quadro: {} pulos", ingenuo);
  std::println("guardando o aperto:  {} pulos", guardado);
}
```

```bash
g++ -std=c++23 -Wall -Wextra botao.cpp -o botao && ./botao
```

```text saída
a pessoa apertou 3 vezes
olhando só o quadro: 2 pulos
guardando o aperto:  3 pulos
```

O jeito ingênuo perdeu dois apertos e contou um em dobro. O total dele parece quase certo, e é isso que torna o defeito difícil de achar.

## A alavanca que nunca descansa

A alavanca do controle devolve um número de -1 a 1 em cada eixo. Solta, ela não marca 0: marca 0,03, ou -0,07 em um controle gasto. Sem cuidado, o herói anda sozinho. A **zona morta** ignora o miolo.

Faça a conta com o **tamanho** do empurrão, não com cada eixo separado. E reaproveite o resto da faixa, para o movimento começar do zero e não de um salto:

```cpp alavanca.cpp
#include <algorithm>
#include <cmath>
#include <print>

struct Vetor { float x, y; };

Vetor tratar(Vetor bruto, float morta = 0.2f, float cheia = 0.95f) {
  float t = std::hypot(bruto.x, bruto.y);
  if (t < morta) return {0, 0};
  float forca = std::min((t - morta) / (cheia - morta), 1.0f);     // de 0 a 1, sem salto
  forca = forca * forca;                                           // curva: mais precisão no começo
  return {bruto.x / t * forca, bruto.y / t * forca};
}

int main() {
  for (Vetor v : {Vetor{0.03f, -0.07f}, Vetor{0.25f, 0}, Vetor{0.6f, 0}, Vetor{0.15f, 0.9f}, Vetor{1, 0}}) {
    Vetor r = tratar(v);
    std::println("({:>5.2f}, {:>5.2f})  ->  ({:.2f}, {:.2f})", v.x, v.y, r.x, r.y);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra alavanca.cpp -o alavanca && ./alavanca
```

```text saída
( 0.03, -0.07)  ->  (0.00, 0.00)
( 0.25,  0.00)  ->  (0.00, 0.00)
( 0.60,  0.00)  ->  (0.28, 0.00)
( 0.15,  0.90)  ->  (0.15, 0.89)
( 1.00,  0.00)  ->  (1.00, 0.00)
```

Veja a quarta linha. O empurrão é quase todo para cima, com um desvio pequeno de lado. Se a zona morta fosse por eixo, o 0,15 sumiria, e a alavanca "grudaria" nas quatro direções retas.

## Quem está ouvindo

Espaço pula, confirma no menu e avança o diálogo. Empilhe os **contextos**: o de cima recebe o botão primeiro e diz se ele continua descendo.

```cpp contexto.cpp
#include <functional>
#include <print>
#include <string>
#include <vector>

struct Contexto {
  std::string nome;
  std::function<bool(const std::string&)> tratar;            // true: usei, não passe adiante
};

int main() {
  std::vector<Contexto> pilha;
  auto apertar = [&](const std::string& acao) {
    for (size_t i = pilha.size(); i-- > 0;)
      if (pilha[i].tratar(acao)) { std::println("{:<8} -> {}", acao, pilha[i].nome); return; }
    std::println("{:<8} -> ninguém", acao);
  };

  pilha.push_back({"jogo", [](const std::string& a) { return a == "botao_a" || a == "mapa"; }});
  apertar("botao_a");
  pilha.push_back({"diálogo", [](const std::string& a) { return a == "botao_a"; }});
  apertar("botao_a");
  apertar("mapa");                                           // o diálogo deixa passar
  pilha.push_back({"pausa", [](const std::string&) { return true; }});      // engole tudo
  apertar("mapa");
  pilha.pop_back();
  apertar("mapa");
}
```

```bash
g++ -std=c++23 -Wall -Wextra contexto.cpp -o contexto && ./contexto
```

```text saída
botao_a  -> jogo
botao_a  -> diálogo
mapa     -> jogo
mapa     -> pausa
mapa     -> jogo
```

Ao trocar de contexto, **descarte os apertos pendentes**. Sem isso, o espaço que fechou o diálogo também faz o herói pular.

## Direções opostas

No teclado dá para segurar esquerda e direita juntas, coisa que a alavanca não faz. Há duas respostas comuns: anular as duas, ou valer a **última apertada**. A segunda costuma agradar mais em plataforma, porque a troca de lado não tem um quadro parado no meio. Em jogos de luta competitivos a regra é definida pelo torneio.

| Cuidado | Por quê |
| --- | --- |
| Leia a entrada uma vez, no começo do quadro | Duas leituras podem discordar |
| Guarde a entrada em uma [struct](/conceitos/o-laco-do-jogo-na-pratica) | Dá para testar e gravar a partida |
| Mostre o botão do aparelho em uso | "Aperte A" não diz nada a quem está no teclado |
| Ao perder o foco da janela, solte tudo | O herói continuaria correndo sozinho |

> [!atencao] Tecla fantasma
>
> Muitos teclados não registram certas combinações de três teclas ao mesmo tempo. Se alguém reclama que não consegue correr, pular e atirar juntos, o culpado pode ser o teclado. Ofereça o [remapeamento](/conceitos/acoes-no-lugar-de-teclas) e evite comandos que peçam três teclas vizinhas.
