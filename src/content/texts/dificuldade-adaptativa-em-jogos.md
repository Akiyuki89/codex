> [!definicao]
>
> **Dificuldade adaptativa** é o jogo **medir** como a pessoa está indo e mexer no desafio: menos inimigos, mais baterias, golpes mais lentos. A ideia é ficar entre o tédio de quem vence sempre e a raiva de quem nunca consegue.

> [!analogia] A mão no banco da bicicleta
>
> O pai tira as rodinhas e corre atrás, com a **mão no banco**. A criança balança, ele segura mais firme. Ela se equilibra, ele afrouxa. Um dia ela percebe que já pedalava sozinha havia três quarteirões. Se ele nunca soltasse, ela não aprenderia. Se soltasse no primeiro dia, ela guardaria a bicicleta.

```animacao
mao-no-banco-cpp
```

## O alvo é uma taxa

Não existe dificuldade certa em números. Existe uma **taxa de sucesso** que agrada. Para muitos jogos de ação, algo como 70% das tentativas dando certo é um bom começo, e cada jogo precisa descobrir a sua com [testes](/conceitos/prototipo-rapido-e-teste-com-jogadores).

O ajuste é uma linha:

**dificuldade += passo × (resultado − meta)**

Com meta 0,7 e passo 0,4:

- venceu (resultado 1): + 0,4 × 0,3 = **+0,12**. Fica um pouco mais difícil.
- perdeu (resultado 0): + 0,4 × (−0,7) = **−0,28**. Alivia mais depressa.

Os dois tamanhos se equilibram exatamente quando a pessoa acerta sete em dez. É por isso que a conta **encontra** o ponto sozinha.

## Três pessoas, um jogo

Simulamos três jogadores. A chance de vencer cai quando a dificuldade passa da habilidade, com a mesma curva suave da [Utility AI](/conceitos/utility-ai-em-jogos):

```cpp adaptar.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <random>

class Dificuldade {
 public:
  void registrar(bool venceu) {
    valor_ = std::clamp(valor_ + PASSO * (float(venceu) - META), 1.0f, 10.0f);
  }
  float valor() const { return valor_; }

 private:
  static constexpr float META = 0.7f, PASSO = 0.4f;
  float valor_ = 5;                                          // todos começam no meio
};

int main() {
  std::mt19937 sorte(2);
  std::uniform_real_distribution<float> moeda(0, 1);
  struct { const char* nome; float habilidade; } pessoas[]{{"iniciante", 3}, {"costumeira", 6}, {"veterana", 9}};

  std::println("{:<12}{:>8}{:>8}{:>8}{:>8}   {}", "fase", 10, 20, 40, 80, "venceu, da 41 em diante");
  for (auto& [nome, habilidade] : pessoas) {
    Dificuldade d;
    int vitorias = 0;
    std::print("{:<12}", nome);
    for (int fase = 1; fase <= 200; ++fase) {
      float chance = 1 / (1 + std::exp(d.valor() - habilidade));
      bool venceu = moeda(sorte) < chance;
      d.registrar(venceu);
      if (fase > 40) vitorias += venceu;
      if (fase == 10 || fase == 20 || fase == 40 || fase == 80) std::print("{:>8.1f}", d.valor());
    }
    std::println("   {:.0f}%", 100.0f * vitorias / 160);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra adaptar.cpp -o adaptar && ./adaptar
```

```text saída
fase              10      20      40      80   venceu, da 41 em diante
iniciante        3.4     3.0     2.2     1.8   69%
costumeira       4.6     4.6     4.6     5.8   70%
veterana         6.2     7.0     7.8     8.6   71%
```

A dificuldade de cada uma se acomodou em um lugar, e a taxa de vitória ficou parecida para as três. Ninguém perguntou "você é iniciante?".

Repare que o valor continua balançando. É normal: a sorte entra em cada partida. Um `PASSO` menor balança menos e demora mais para chegar.

## No que mexer

| Ajuste | A pessoa percebe? |
| --- | --- |
| Quantas baterias aparecem quando a vida está baixa | Quase nunca |
| Tempo de reação dos inimigos | Pouco |
| Quantas [fichas de ataque](/conceitos/comportamento-de-grupo-em-jogos) o grupo tem | Pouco |
| Vida do inimigo | Sim: "ontem ele caía com três golpes" |
| Dano da arma da pessoa | Sim, e irrita |

Prefira o que está em volta a mexer nas regras que a pessoa já aprendeu. E mude **entre** as lutas, nunca durante.

## Corrida com elástico

Em jogos de corrida, quem está atrás ganha um pouco de velocidade e quem está na frente perde. O nome é *rubber banding*, elástico. Mantém todos juntos, e incomoda quando fica evidente: "não adianta correr bem". Aplique longe dos olhos e com limite baixo.

## Quando não usar

- **Jogo competitivo**: a regra precisa ser igual para todos. Ali se escolhe o adversário certo, com [salas por habilidade](/conceitos/matchmaking-e-salas-em-jogos).
- **Jogo cujo prazer é vencer o muro**: quem lutou três noites contra um chefe quer saber que ele **não** amoleceu.
- **Recordes e tabelas**: pontos feitos em dificuldades diferentes não se comparam.

## Conte a verdade

Há quem goste do ajuste automático e quem se sinta enganado. Ponha no menu, com uma frase: "o jogo se adapta ao seu ritmo", e deixe desligar. Junto, ofereça opções diretas, como "inimigos mais lentos". Para muita gente, isso é [acessibilidade](/conceitos/acessibilidade-em-jogos), e não preferência.

E há um limite de respeito: não use esse conhecimento para empurrar compras no momento de frustração.

> [!nao] E o diretor?
>
> O [diretor](/conceitos/diretor-de-jogo-e-ritmo) cuida da próxima meia hora, com subidas e descansos. A dificuldade adaptativa cuida do nível geral. Os dois podem conviver, desde que só um mexa em cada botão.

> [!atencao] Perder de propósito
>
> Se errar deixa o jogo mais generoso, alguém vai errar para juntar baterias. Ponha limites no ajuste, e confira se a melhor recompensa continua sendo de quem joga bem.
