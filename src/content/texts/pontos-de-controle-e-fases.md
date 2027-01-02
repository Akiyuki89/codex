> [!definicao]
>
> Um **ponto de controle** (*checkpoint*) é um lugar da fase a partir do qual se recomeça depois de errar. Tecnicamente, é uma **foto de parte do estado** do jogo. A decisão importante é qual parte.

> [!analogia] Os grampos do alpinista
>
> O alpinista sobe e, de tempos em tempos, prende um **grampo** na rocha. Se escorregar, cai só até o último. Ele não recomeça do chão, e também não fica onde caiu. Pôr grampo demais cansa e tira a emoção. Pôr de menos faz um escorregão custar a manhã. E ninguém prende o grampo em uma pedra solta: o ponto precisa ser **seguro**.

```animacao
grampos-do-alpinista-cpp
```

## Três grupos

Ao recomeçar, cada informação do jogo tem um destino:

| Grupo | Exemplos | Ao errar |
| --- | --- | --- |
| **Volta** ao que era na foto | Posição, vida, munição, inimigos do trecho | Copia da foto |
| **Fica** como está | Segredos achados, número de tentativas, falas já ouvidas | Não mexe |
| **É refeito** | Partículas, sons, balas no ar, tremor da câmera | Apaga |

Quase todo defeito de recomeço é algo no grupo errado. A bateria pega depois do ponto conta duas vezes porque o total ficou e ela voltou ao chão.

Se o estado do jogo é uma struct separada do desenho, como em [O laço do jogo](/conceitos/o-laco-do-jogo-na-pratica), a foto é uma cópia:

```cpp fase.cpp
#include <optional>
#include <print>
#include <set>
#include <vector>

struct Trecho {                                  // o que volta
  float x = 0;
  int vida = 3;
  std::set<int> bateriasPegas;
};

struct Diario { int quedas = 0; std::set<int> segredos; };   // o que fica

struct Fase {
  Trecho agora, foto;
  Diario diario;
  int ultimoPonto = -1;
  const std::vector<float> pontos{20, 50, 80};
  const std::vector<float> baterias{10, 30, 40, 60};

  void andar(float passo) {
    const float antes = agora.x;
    agora.x += passo;
    for (int i = 0; i < int(baterias.size()); ++i)
      if (antes < baterias[size_t(i)] && agora.x >= baterias[size_t(i)]) agora.bateriasPegas.insert(i);
    for (int i = ultimoPonto + 1; i < int(pontos.size()); ++i)           // só para a frente: voltar não reativa
      if (antes < pontos[size_t(i)] && agora.x >= pontos[size_t(i)]) marcar(i);
  }
  void marcar(int i) {
    ultimoPonto = i;
    agora.vida = 3;                              // um presente por ter chegado
    foto = agora;                                // a foto é uma cópia da struct
    foto.x = pontos[size_t(i)];                  // no lugar marcado, e não onde a pessoa estava
    std::println("  ponto {} marcado, baterias: {}", i + 1, foto.bateriasPegas.size());
  }
  void cair() {
    ++diario.quedas;
    agora = foto;
    std::println("  caiu! volta para x={}, baterias: {}, vida: {}", agora.x, agora.bateriasPegas.size(), agora.vida);
  }
};

int main() {
  Fase f;
  auto ate = [&](float alvo) { while (f.agora.x < alvo) f.andar(3); std::println("x={} baterias: {}", f.agora.x, f.agora.bateriasPegas.size()); };
  ate(44);                                       // passou pelo ponto 1 e pegou 3 baterias
  f.diario.segredos.insert(7);
  f.cair();
  ate(44);
  ate(64);
  f.cair();
  std::println("quedas: {}, segredos achados: {}", f.diario.quedas, f.diario.segredos.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra fase.cpp -o fase && ./fase
```

```text saída
  ponto 1 marcado, baterias: 1
x=45 baterias: 3
  caiu! volta para x=20, baterias: 1, vida: 3
x=44 baterias: 3
  ponto 2 marcado, baterias: 3
x=65 baterias: 4
  caiu! volta para x=50, baterias: 3, vida: 3
quedas: 2, segredos achados: 1
```

Ao cair, o total de baterias voltou para 1, e as duas do trecho voltaram ao chão, prontas para serem pegas de novo. O segredo achado continuou achado, e a queda foi contada.

Note o detalhe de `foto.x`: a pessoa renasce no lugar **marcado** na fase, e não no ponto exato em que cruzou a linha, que podia ser no ar.

## Quando é seguro marcar

Se o jogo marca sozinho em qualquer lugar, um dia ele marca meio segundo antes de o herói cair no abismo, e a pessoa fica presa renascendo para cair. Só marque se:

- o herói está no chão;
- não está levando dano nem envenenado;
- não há inimigo a poucos metros;
- os requisitos do trecho seguinte ainda podem ser cumpridos: tem a chave? tem munição?

## Recomeçar depressa

Entre errar e tentar de novo, o ideal é menos de **um segundo**. Não recarregue a fase do disco: copie a foto de volta. Jogos difíceis só são suportáveis porque recomeçar é instantâneo. Uma tela de "você perdeu" com quatro segundos de animação, vista cinquenta vezes, são mais de três minutos de castigo.

## Trocar de fase

**Da fase 1 para a fase 2**

```fluxo
Gatilho | O herói entra na área de saída
Pedido | A troca é anotada, e a fase atual continua viva até o fim do quadro
Carregar | Os arquivos vêm em segundo plano, atrás de um corredor ou de uma cortina
Levar | Só o que atravessa: vida, mochila, marcas do mundo
Trocar | Entre dois quadros: descarta a velha, começa a nova
Marcar | O começo da fase nova é o primeiro ponto de controle
```

Apagar a fase **dentro** do gatilho é tirar o chão enquanto o código ainda pisa nele: o laço que percorre os objetos está no meio do caminho. Anote o pedido e troque no fim.

Para saber qual é a próxima, use uma lista em arquivo (`"fase1": {"saida_norte": "fase2"}`), e não um número somado a mais um. Assim, uma saída secreta ou uma fase nova não pedem código.

## Foto e arquivo

O ponto de controle vive na memória; o **jogo salvo** vai para o disco. Muitos jogos fazem os dois juntos: marcou, grava. Gravar exige cuidado para não deixar um arquivo pela metade se faltar luz, assunto de [Salvar sem corromper](/conceitos/salvar-sem-corromper-em-jogos).

> [!nao] Distância entre pontos
>
> Meça em **minutos**, e não em metros. Entre 1 e 3 minutos de jogo novo por ponto é uma faixa confortável. E ponha um logo **antes** da luta difícil, depois da conversa e da caminhada: ninguém quer ouvir o discurso do chefe pela décima vez.

> [!atencao] Ponteiros na foto
>
> Copiar a struct só funciona se ela guarda **valores**. Se `Trecho` tem um ponteiro para o inimigo, a foto guarda o endereço de alguém que talvez não exista mais. Guarde identificadores, e refaça a ligação ao voltar.
