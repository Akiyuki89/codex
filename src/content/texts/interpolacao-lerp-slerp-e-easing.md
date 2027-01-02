> [!definicao]
>
> **Interpolar** é achar um valor **entre** dois outros. **Lerp**, abreviação de interpolação linear, faz isso em linha reta: diga o começo, o fim e quanto do caminho já foi andado, de 0 a 1, e ele devolve o ponto.

> [!analogia] Misturar duas latas de tinta
>
> Uma lata branca, uma lata azul. Com **nada** de azul, a mistura é branca. Com **um quarto** de azul, um azul bem clarinho. Com **tudo** azul, azul. A quantidade é o t. Qualquer coisa que se mede em número pode ser misturada assim.

```animacao
duas-latas-de-tinta-cpp
```

## Na mão

De 10 até 30, com t = 0,25:

1. O caminho inteiro: 30 − 10 = **20**.
2. Um quarto dele: 20 × 0,25 = **5**.
3. Somado ao começo: 10 + 5 = **15**.

A fórmula é **a + (b − a) × t**. Duas contas vizinhas resolvem metade dos problemas de interface:

| Conta | Pergunta | Exemplo |
| --- | --- | --- |
| Lerp | Com t, qual é o valor? | 10 a 30, t 0,25 → 15 |
| Lerp ao contrário | Com o valor, qual é o t? | 15 entre 10 e 30 → 0,25 |
| Remapear | Trocar de escala | Vida 15 de 10 a 30 vira 50 pontos em uma barra de 200 |

O C++ tem `std::lerp`, no cabeçalho `<cmath>`.

## Andar no mesmo ritmo é sem graça

Uma porta que abre em 1 segundo pode usar `t = tempo / 1`. Ela sai de repente, anda sempre igual e para de repente, como um robô barato. As coisas reais aceleram e freiam. **Easing** é passar o t por uma função antes de usar:

```cpp ritmos.cpp
#include <cmath>
#include <print>
#include <string>

float linear(float t) { return t; }
float entrar(float t) { return t * t; }                          // começa devagar
float sair(float t) { return 1 - (1 - t) * (1 - t); }            // termina devagar
float suave(float t) { return t * t * (3 - 2 * t); }             // os dois
float passar(float t) {                                          // passa do ponto e volta
  float u = t - 1;
  return 1 + 2.7f * u * u * u + 1.7f * u * u;
}

int main() {
  struct { const char* nome; float (*f)(float); } ritmos[]{
      {"linear", linear}, {"entrar", entrar}, {"sair", sair}, {"suave", suave}, {"passar", passar}};
  for (auto [nome, f] : ritmos) {
    std::string trilho(56, ' ');
    for (int i = 0; i <= 10; ++i) trilho[std::size_t(std::lerp(0.0f, 50.0f, f(i / 10.0f)))] = 'o';
    std::println("{:<7}|{}", nome, trilho);
  }
}
```

```bash
g++ -std=c++23 ritmos.cpp -o ritmos && ./ritmos
```

```text saída
linear |o    o    o    o    o    o    o    o    o    o    o     
entrar |o o o   o   o     o     o       o       o         o     
sair   |o        o       o       o      o    o    o  o  ooo     
suave  |oo   o    o      o       o      o      o    o   o o     
passar |o                   o              o         o    ooo o 
```

Cada `o` é a porta depois de mais um décimo do tempo. Onde as bolinhas estão **juntas**, ela anda devagar; onde estão **longe**, depressa. Todas saem do mesmo lugar e chegam no mesmo instante. Em `passar`, repare que a porta vai além do fim e volta um pouquinho.

| Ritmo | Combina com |
| --- | --- |
| Entrar | Algo que cai ou parte para sempre |
| Sair | Menu que chega, moeda que vai para o placar |
| Suave | Portas, elevadores, câmera |
| Passar | Botão, prêmio, algo com personalidade |

## Uma porta de verdade

```cpp
struct Porta {
  float tempo = 0;
  static constexpr float DURACAO = 0.6f;
  bool abrindo = false;

  void atualizar(float dt) {
    tempo = std::clamp(tempo + (abrindo ? dt : -dt), 0.0f, DURACAO);
  }
  float altura() const { return std::lerp(0.0f, 120.0f, suave(tempo / DURACAO)); }
};
```

O tempo anda para a frente ou para trás. Se a pessoa mudar de ideia no meio, a porta volta de onde está, sem salto.

## Slerp: para giros

Misturar duas **direções** com lerp dá um atalho por dentro do círculo. O meio do caminho entre (1, 0) e (0, 1) é (0,5, 0,5), que tem tamanho 0,71, e não 1. O ponteiro encolhe no meio e gira mais depressa ali.

O **slerp** (o s é de *spherical*) anda pela **borda**:

```cpp slerp.cpp
#include <cmath>
#include <print>

struct V2 { float x, y; };

V2 slerp(V2 a, V2 b, float t) {
  float angulo = std::acos(a.x * b.x + a.y * b.y);          // entre os dois, com tamanho 1
  if (angulo < 0.001f) return a;                            // quase iguais: evita dividir por zero
  float pa = std::sin((1 - t) * angulo) / std::sin(angulo);
  float pb = std::sin(t * angulo) / std::sin(angulo);
  return {a.x * pa + b.x * pb, a.y * pa + b.y * pb};
}

int main() {
  const V2 a{1, 0}, b{0, 1};
  for (float t : {0.0f, 0.25f, 0.5f, 1.0f}) {
    V2 l{std::lerp(a.x, b.x, t), std::lerp(a.y, b.y, t)}, s = slerp(a, b, t);
    std::println("t {:.2f} | lerp tamanho {:.2f}, {:>2.0f} graus | slerp tamanho {:.2f}, {:>4.1f} graus", t,
                 std::hypot(l.x, l.y), std::atan2(l.y, l.x) * 57.2958f,
                 std::hypot(s.x, s.y), std::atan2(s.y, s.x) * 57.2958f);
  }
}
```

```bash
g++ -std=c++23 slerp.cpp -o slerp && ./slerp
```

```text saída
t 0.00 | lerp tamanho 1.00,  0 graus | slerp tamanho 1.00,  0.0 graus
t 0.25 | lerp tamanho 0.79, 18 graus | slerp tamanho 1.00, 22.5 graus
t 0.50 | lerp tamanho 0.71, 45 graus | slerp tamanho 1.00, 45.0 graus
t 1.00 | lerp tamanho 1.00, 90 graus | slerp tamanho 1.00, 90.0 graus
```

Um quarto do tempo, um quarto do giro: 22,5 graus. O lerp, no mesmo instante, estava em 18. Para [quatérnions](/conceitos/quaternions-em-jogos) a conta é a mesma com quatro números, e as bibliotecas já trazem. Em ângulos pequenos, o atalho com o resultado normalizado, chamado **nlerp**, fica quase igual e custa menos.

> [!nao] Misturar cores
>
> Lerp funciona canal por canal: vermelho com vermelho, verde com verde. Entre cores opostas, o meio fica acinzentado. Se incomodar, passe por uma terceira cor no caminho.

> [!atencao] Lerp com o valor atual
>
> `x = std::lerp(x, alvo, 0.1f)` a cada quadro é muito usado e **não** é a mesma coisa: o começo muda toda vez. Ele dá uma chegada bonita, mas depende dos quadros por segundo. O conserto é o [próximo artigo](/conceitos/lerp-que-nao-depende-dos-quadros-por-segundo).
