> [!definicao]
>
> **Responder** a uma colisão é trocar as velocidades dos dois objetos no ponto em que se tocaram. A **restituição** diz quanto do tranco volta, isto é, se quica. O **atrito** diz quanto o deslize é segurado. Os dois saem de um mesmo tipo de conta: um impulso.

> [!analogia] A bola de tênis e a massa de pão
>
> Solte uma **bola de tênis** no chão da cozinha: ela volta quase à altura da mão. Solte uma **bola de massa de pão**: ela faz "plof" e fica. Agora empurre as duas de lado. A bola sai rolando; a massa raspa e para. São duas perguntas separadas: quanto **volta** e quanto **segura**.

```animacao
bola-de-tenis-e-massa-cpp
```

## Só interessa o que se aproxima

O primeiro passo é medir a velocidade de um em relação ao outro, **na direção da batida** (a normal). Se eles já estão se afastando, não faça nada. Esquecer isso faz os objetos grudarem: o programa "corrige" uma batida que já acabou e puxa os dois de volta.

O impulso que resolve a batida é:

**impulso = -(1 + restituição) × velocidade de aproximação ÷ (invMassaA + invMassaB)**

O `1` da fórmula serve para **parar** a aproximação. A restituição é o que vem a mais, para quicar.

```cpp batida.cpp
#include <print>

struct Bola { const char* nome; float v, invMassa; };        // em uma linha só, para ver a conta

void bater(Bola& a, Bola& b, float restituicao) {
  float aproxima = b.v - a.v;                                // negativo: estão se chegando
  if (aproxima >= 0) return;
  float j = -(1 + restituicao) * aproxima / (a.invMassa + b.invMassa);
  a.v -= j * a.invMassa;
  b.v += j * b.invMassa;
}

int main() {
  struct Caso { const char* nome; float massaB, volta; };
  for (Caso c : {Caso{"iguais, quica tudo", 1, 1}, Caso{"iguais, não quica", 1, 0},
                 Caso{"B é 9 vezes mais pesada", 9, 1}, Caso{"B é uma parede", 0, 0.5f}}) {
    Bola a{"A", 6, 1}, b{"B", 0, c.massaB == 0 ? 0 : 1 / c.massaB};
    bater(a, b, c.volta);
    std::println("{:<24} A: 6 -> {:>4.1f}   B: 0 -> {:>4.1f}", c.nome, a.v, b.v);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra batida.cpp -o batida && ./batida
```

```text saída
iguais, quica tudo       A: 6 ->  0.0   B: 0 ->  6.0
iguais, não quica        A: 6 ->  3.0   B: 0 ->  3.0
B é 9 vezes mais pesada  A: 6 -> -4.8   B: 0 ->  1.2
B é uma parede           A: 6 -> -3.0   B: 0 ->  0.0
```

Leia como mesa de sinuca. Na primeira linha, A para e B sai com toda a velocidade. Na segunda, as duas andam juntas. Na terceira, A volta para trás e a pesada mal se mexe. Na última, a parede não anda e A volta com metade.

## Atrito

O atrito age **ao longo** da superfície, contra o deslize. Ele tem uma regra que surpreende: existe um teto. Aperte a caixa com mais força contra o chão e ele segura mais; alivie, e ele solta. Em conta: o impulso do atrito não passa de **atrito × impulso da normal**.

```cpp atrito.cpp
#include <algorithm>
#include <print>

int main() {
  const float dt = 1.0f / 60, gravidade = 10;
  struct Piso { const char* nome; float atrito; };
  for (Piso p : {Piso{"gelo", 0.05f}, Piso{"madeira", 0.4f}, Piso{"borracha", 1.0f}}) {
    float x = 0, v = 4;
    int q = 0;
    while (v > 0 && q < 600) {
      float aperto = gravidade * dt;             // o que o chão devolve para segurar o peso
      float paraZerar = v;                       // impulso que pararia o deslize de vez
      v -= std::min(paraZerar, p.atrito * aperto);
      x += v * dt;
      ++q;
    }
    std::println("{:<9} parou depois de {:>5.2f} m e {:.1f} s", p.nome, x, q * dt);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra atrito.cpp -o atrito && ./atrito
```

```text saída
gelo      parou depois de 15.97 m e 8.0 s
madeira   parou depois de  1.97 m e 1.0 s
borracha  parou depois de  0.77 m e 0.4 s
```

O `std::min` carrega a física toda: ou o atrito é forte o bastante para zerar o deslize, ou atinge o teto e só freia um pouco. A massa não aparece porque foi cancelada dos dois lados, como na gravidade.

## Em 2D, com giro

Em um jogo, a velocidade que interessa é a do **ponto que encostou**, e o giro entra na conta. A função fica assim, com `cruz` e `velocidadeEm` do artigo de [rotação](/conceitos/rotacao-torque-e-inercia):

```cpp
void resolver(Corpo& a, Corpo& b, Vetor normal, Vetor onde, float volta, float atrito) {
  Vetor ra = onde - a.pos, rb = onde - b.pos;
  Vetor rel = b.velocidadeEm(rb) - a.velocidadeEm(ra);
  float aproxima = escalar(rel, normal);
  if (aproxima >= 0) return;

  auto peso = [&](Vetor d) {                     // o quanto os dois resistem naquela direção
    float ca = cruz(ra, d), cb = cruz(rb, d);
    return a.invMassa + b.invMassa + ca * ca * a.invInercia + cb * cb * b.invInercia;
  };
  float jn = -(1 + volta) * aproxima / peso(normal);
  a.tranco(normal * -jn, ra);
  b.tranco(normal * jn, rb);

  Vetor lado{-normal.y, normal.x};               // ao longo da superfície
  rel = b.velocidadeEm(rb) - a.velocidadeEm(ra);
  float jt = std::clamp(-escalar(rel, lado) / peso(lado), -atrito * jn, atrito * jn);
  a.tranco(lado * -jt, ra);
  b.tranco(lado * jt, rb);
}
```

É o atrito que faz uma bola **rolar** em vez de deslizar: ele puxa a parte de baixo para trás e, com isso, gira o resto. O [motor de física pequeno](/conceitos/pratica-motor-de-fisica-2d-pequeno) usa esta função inteira e roda de verdade.

## Dois materiais, um número

Borracha no gelo usa o atrito de quem? As bibliotecas misturam os dois valores. Na Box2D, o padrão é a raiz quadrada do produto para o atrito, e o **maior** dos dois para a restituição.

| Material | Atrito | Restituição |
| --- | --- | --- |
| Gelo | 0,05 | 0 |
| Madeira | 0,4 | 0,1 |
| Borracha | 1,0 | 0,7 |
| Bola de jogo | 0,3 | 0,9 |

São valores de partida para ajustar com o olho, e não medidas de laboratório.

## Tirar um de dentro do outro

Mexer nas velocidades não desfaz a penetração que já existe. É preciso também afastar as posições, um pouco por quadro, na proporção das massas. Costuma-se deixar uma folga de alguns milímetros: se os objetos forem separados por completo, no próximo quadro o contato some, a caixa cai de novo e começa a tremer.

> [!atencao] Quicar parado
>
> Uma bola apoiada recebe gravidade a cada quadro e "bate" no chão a cada quadro. Com restituição 0,7, ela nunca sossega. Ignore a restituição quando a aproximação é menor que 1 m/s, que é o limite padrão da Box2D.
