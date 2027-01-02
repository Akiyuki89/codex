> [!definicao]
>
> No **motion matching**, o personagem não troca de estado. O jogo guarda **minutos** de movimento gravado e, algumas vezes por segundo, procura nele o trecho que **melhor continua** o que está acontecendo. Depois salta para aquele ponto, com uma passagem curta.

> [!analogia] O próximo passo da dança
>
> Em um baile, quem conduz não segue uma folha com a ordem dos passos. Na cabeça há centenas deles. A cada compasso, olha duas coisas: **como estamos agora**, com que pé, girando para onde, e **para onde quero ir**, porque há um casal à esquerda. Escolhe, entre todos, o passo que **encaixa**. Com poucos passos conhecidos, a dança fica dura. Com muitos, parece que foi ensaiada.

```animacao
proximo-passo-da-danca-cpp
```

## O que cansa na máquina de estados

Correr para a frente, curva aberta, curva fechada, meia-volta com o pé esquerdo, meia-volta com o direito, parar, arrancar... Cada um é um estado, com setas para os outros. Um personagem muito caprichado passa de cem estados. O motion matching troca esse desenho por **uma busca**.

## A ficha de cada pose

Para cada instante gravado, calcula-se antes uma **ficha** de números:

| Parte da ficha | Exemplos |
| --- | --- |
| Como o corpo está | Posição e velocidade dos pés, velocidade do quadril |
| Para onde vai | Onde o corpo estará em 0,3 e 0,6 segundo, na gravação |

Na hora do jogo, monta-se a ficha do **pedido**: os pés como estão agora e o caminho que o direcional pede. Vence a pose cuja ficha tem a menor diferença:

**custo = soma de peso × (gravado − pedido)²**

## Um banco pequeno

Aqui o banco tem três gravações, fabricadas por fórmula: andar reto, correr reto e andar em curva. Cada ficha tem quatro números: a abertura da perna, para que lado ela está indo, a rapidez e o giro.

```cpp combinar.cpp
#include <cmath>
#include <limits>
#include <numbers>
#include <print>
#include <vector>

struct Ficha { float perna, indo, rapidez, giro; };            // indo: velocidade da perna
struct Pose { const char* clipe; int quadro; Ficha f; };

constexpr float VOLTA = 2 * std::numbers::pi_v<float>;

std::vector<Pose> gravar() {
  std::vector<Pose> banco;
  struct { const char* nome; float ciclo, abertura, rapidez, giro; } tomadas[]{
      {"andar", 36, 0.5f, 1.5f, 0}, {"correr", 21, 0.9f, 4, 0}, {"curva", 36, 0.5f, 1.5f, 1}};
  for (auto& [nome, ciclo, abertura, rapidez, giro] : tomadas)
    for (int q = 0; q < 90; ++q) {
      float fase = q / ciclo * VOLTA;
      banco.push_back({nome, q, {abertura * std::sin(fase), abertura * std::cos(fase), rapidez, giro}});
    }
  return banco;
}

float custo(const Ficha& a, const Ficha& b) {
  auto dif = [](float x, float y, float peso) { return peso * (x - y) * (x - y); };
  return dif(a.perna, b.perna, 4) + dif(a.indo, b.indo, 4) + dif(a.rapidez, b.rapidez, 1) + dif(a.giro, b.giro, 3);
}

int main() {
  const std::vector<Pose> banco = gravar();
  int atual = 0;
  for (int q = 0; q < 110; ++q) {
    float rapidez = q < 30 ? 1.5f : q < 60 ? 4.0f : 1.5f, giro = q < 60 ? 0.0f : 1.0f;    // o pedido de quem joga
    if (q % 10 == 0) {                                             // procura a cada 10 quadros
      const Ficha agora = banco[atual].f;
      const Ficha pedido{agora.perna, agora.indo, rapidez, giro};
      int melhor = atual;
      float menor = custo(banco[atual].f, pedido) - 0.05f;         // vantagem para continuar onde está
      if (banco[atual].quadro >= 80) menor = std::numeric_limits<float>::infinity();   // esta acabou: tem de sair
      for (int i = 0; i < int(banco.size()); ++i)
        if (banco[i].quadro < 80)                                  // precisa sobrar gravação pela frente
          if (float c = custo(banco[i].f, pedido); c < menor) menor = c, melhor = i;
      if (melhor != atual)
        std::println("quadro {:>2}: {} {:>2} -> {} {:>2}   perna {:>5.2f} -> {:>5.2f}", q, banco[atual].clipe,
                     banco[atual].quadro, banco[melhor].clipe, banco[melhor].quadro, agora.perna, banco[melhor].f.perna);
      atual = melhor;
    }
    ++atual;                                                       // segue tocando a gravação
  }
  std::println("banco: {} poses, {} bytes de fichas", banco.size(), banco.size() * sizeof(Ficha));
}
```

```bash
g++ -std=c++23 -Wall -Wextra combinar.cpp -o combinar && ./combinar
```

```text saída
quadro 30: andar 30 -> correr 59   perna -0.43 -> -0.84
quadro 60: correr 89 -> curva  9   perna  0.90 ->  0.50
banco: 270 poses, 4320 bytes de fichas
```

Ninguém escreveu "ao sair de andar para correr, entre no quadro tal". A busca achou, no correr, um instante em que a perna está no **mesmo ponto do passo**: para trás, e indo para o mesmo lado. Veja a coluna "perna". O sinal não muda. O tamanho muda, porque correr abre mais as pernas que andar. Na segunda troca, as duas estão no ponto mais aberto.

Há um pequeno desconto para continuar onde está. Sem ele, o personagem fica pulando entre trechos parecidos.

## Três passos a cada busca

**Dez vezes por segundo**

```fluxo
Perguntar | Pose atual e caminho pedido viram uma ficha
Procurar | A ficha mais parecida no banco
Passar | Uma passagem curta até o trecho novo
```

Nos quadros entre uma busca e outra, a gravação segue tocando. O deslocamento costuma vir dela, com ajuste para obedecer ao controle, assunto de [Root motion](/conceitos/root-motion-em-jogos).

## Quanto custa

Cinco minutos gravados a 30 poses por segundo são 9.000 fichas. Comparar todas, com 20 a 30 números cada, são poucas centenas de milhares de contas por busca. Cabe bem no processador, porque os dados estão em sequência e a conta aceita [SIMD](/conceitos/simd-em-cpp). Com muitos personagens, usa-se uma árvore de busca.

O peso maior é a **memória** das gravações e o trabalho de **gravar**. É preciso um roteiro de movimentos, a *dance card*, que passe por curvas, paradas e arrancadas.

## Vale para o seu jogo?

| Situação | Escolha |
| --- | --- |
| Jogo 2D ou estilizado | Máquina de estados |
| Equipe pequena, sem captura de movimento | Máquina de estados com [blend space](/conceitos/mistura-de-animacoes-blending) |
| Personagem realista, muito tempo na tela | Motion matching |
| Golpes e ações com regra própria | Clipes comuns, por cima |

A Unreal traz uma versão pronta. A técnica ficou conhecida com o jogo *For Honor*, de 2017, da Ubisoft.

> [!nao] Redes neurais no lugar do banco
>
> Há uma variação em que uma rede aprende a responder no lugar do banco, e a memória cai muito. Chama-se *learned motion matching*. É um bom exemplo de [aprendizado de máquina](/conceitos/aprendizado-de-maquina-em-jogos) em que dá para conferir o resultado com os olhos.

> [!atencao] Números em escalas diferentes
>
> A rapidez vai de 0 a 6, e a posição do pé, de 0 a 0,4. Sem ajuste, a rapidez manda em tudo, e os pés são ignorados. Divida cada coluna do banco pelo tamanho típico da variação dela, e só depois aplique os pesos.
