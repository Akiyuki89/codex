> [!definicao]
>
> **Luz global** é a luz que chega a um ponto **depois de bater em outras superfícies**. **Oclusão de ambiente** é uma aproximação dela: quanto mais escondido está o ponto, menos luz espalhada ele recebe, e mais escuro fica. São elas que fazem um canto parecer um canto.

> [!analogia] Atrás do sofá
>
> A lâmpada está no teto, e mesmo assim você enxerga **embaixo da mesa**. A luz bateu na parede, no chão, e foi parar lá. Mas repare **atrás do sofá**, no canto: é sempre mais escuro, mesmo sem nada fazendo sombra. Poucos caminhos levam até ali. E se a parede fosse vermelha, o chão perto dela teria um tom rosado.

```animacao
atras-do-sofa-cpp
```

## O número que mentia

Na conta de [Phong](/conceitos/iluminacao-phong-e-pbr) havia uma parcela "ambiente", igual em toda parte: 0,12. Ela faz as vezes de toda a luz que ricocheteia. O problema é ser **igual**. O chão aberto e o fundo da gaveta recebem o mesmo tanto, e a cena fica chapada.

A oclusão corrige isso com uma pergunta por ponto: olhando em todas as direções, **quanto do céu eu vejo?**

## Contar o céu

Este programa olha de cima um chão com uma parede no alto da figura e uma caixa. De cada ponto do chão saem 400 raios, e ele conta quantos escapam:

```cpp oclusao.cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <print>
#include <string>

struct V3 { float x, y, z; };
enum Alvo { Ceu, Parede, Caixa };

// Parede em z = 0 com 5 de altura; caixa de 8 a 12 em x, 3 a 6 em z, 3 de altura.
Alvo atirar(V3 o, V3 d) {
  float perto = 0, longe = 1e9f;
  auto fatia = [&](float p, float v, float a, float b) {
    float t1 = (a - p) / v, t2 = (b - p) / v;
    perto = std::max(perto, std::min(t1, t2));
    longe = std::min(longe, std::max(t1, t2));
  };
  fatia(o.x, d.x, 8, 12); fatia(o.y, d.y, 0, 3); fatia(o.z, d.z, 3, 6);
  if (perto < longe) return Caixa;
  if (d.z < 0 && o.y - o.z / d.z * d.y < 5) return Parede;
  return Ceu;
}

struct Conta { float ceu = 0, parede = 0; };
Conta olhar(V3 p) {
  constexpr int N = 400;
  Conta c;
  for (int i = 0; i < N; ++i) {                                   // direções espalhadas pelo meio globo de cima
    float y = std::sqrt((i + 0.5f) / N), r = std::sqrt(1 - y * y), a = i * 2.399963f;
    Alvo t = atirar(p, {r * std::cos(a) + 1e-6f, y, r * std::sin(a) + 1e-6f});
    c.ceu += t == Ceu;
    c.parede += t == Parede;
  }
  return {c.ceu / N, c.parede / N};
}

int main() {
  for (float z = 0.25f; z < 9; z += 0.75f) {
    std::string linha;
    for (float x = 0.1f; x < 20; x += 0.33f)
      linha += x > 8 && x < 12 && z > 3 && z < 6 ? 'o' : " .:-=+*#%@"[int(olhar({x, 0, z}).ceu * 9.9f)];
    std::println("{}", linha);
  }

  std::println("\nparede vermelha, chão branco: luz que chega ao chão");
  for (float z : {0.3f, 1.0f, 3.0f, 8.0f}) {
    Conta c = olhar({2, 0, z});
    float vermelho = c.ceu + c.parede * 0.8f, verde = c.ceu + c.parede * 0.1f;   // a parede devolve 80% do vermelho
    std::println("  a {:>3} m: vermelho {:.2f}, verde {:.2f}", z, vermelho, verde);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra oclusao.cpp -o oclusao && ./oclusao
```

```text saída
+++++++++++======================================++++++++++++
+++++++++++++++++++++++===============+++++++++++++++++++++++
******************+++++++===========++++++++*****************
##########***********++++=---------=+++++**********##########
################*****++=ooooooooooooo=++*****################
##################***++=ooooooooooooo=++****#################
%%%%%%%%%%%%#######***+=ooooooooooooo=+***######%%%%%%%%%%%%%
%%%%%%%%%%%%%%%######**+ooooooooooooo+**#####%%%%%%%%%%%%%%%%
%%%%%%%%%%%%%%%%%%%%#####*+++++++++*#####%%%%%%%%%%%%%%%%%%%%
%%%%%%%%%%%%%%%%%%%%%%%######***######%%%%%%%%%%%%%%%%%%%%%%%
@@@@@@@@@@%%%%%%%%%%%%%%%%%######%%%%%%%%%%%%%%%%%@@@@@@@@@@@
@@@@@@@@@@@@@@@@@@%%%%%%%%%%%%%%%%%%%%%%%%@@@@@@@@@@@@@@@@@@@

parede vermelha, chão branco: luz que chega ao chão
  a 0.3 m: vermelho 0.90, verde 0.57
  a   1 m: vermelho 0.91, verde 0.62
  a   3 m: vermelho 0.93, verde 0.76
  a   8 m: vermelho 0.97, verde 0.92
```

Junto à parede e em volta da caixa o chão escurece aos poucos, sem nenhuma lâmpada na conta. Isso é oclusão.

Na segunda parte, a parede deixou de ser um bloqueio e passou a **devolver** luz. Perto dela, o chão branco recebe bem mais vermelho do que verde, e fica rosado. Longe, as duas se igualam. Isso já é luz global, com um ricochete só.

## Como os jogos fazem

Quatrocentos raios por ponto são muita coisa para cada quadro. Há dois caminhos.

**Calcular antes.** Se o prédio não anda, a luz nele também não muda. O editor passa minutos ou horas calculando e grava o resultado:

| Técnica | Guarda | Para |
| --- | --- | --- |
| Lightmap | Uma textura com a luz de cada parede | Cenário parado |
| Light probes | A luz em pontos espalhados pelo ar | Personagens que passam por ali |
| Reflection probes | Uma foto em volta de um ponto | Reflexos em metal e vidro |
| Mapa de oclusão | Os cantos do próprio modelo | Qualquer objeto |

Rodar fica quase de graça. Em troca, derrubar uma parede ou mudar a hora do dia não muda a luz.

**Calcular na hora.** As técnicas de **espaço de tela**, como a SSAO, olham apenas a imagem de profundidade: "meus vizinhos na tela estão mais perto da câmera do que eu? Então estou em um canto". É barato e razoável. Só que o que está fora da tela não existe para elas, e a sombra dos cantos some quando o objeto sai do quadro.

As mais novas usam [ray tracing](/conceitos/ray-tracing-a-ideia) com poucos raios, espalham o trabalho por vários quadros e limpam o ruído. O Lumen, da [Unreal](/conceitos/nanite-e-lumen-na-unreal), é um sistema desse tipo.

## Escolher

```ramos
O cenário muda durante o jogo?
Quase nada se mexe -> Lightmaps e probes: bonito e leve
A hora do dia muda -> Probes recalculados aos poucos
Tudo pode ser destruído -> Luz em tempo real, e placa forte
Estilo desenho -> Cor de ambiente escolhida à mão e oclusão leve
```

> [!atencao] Oclusão em cima do sol
>
> A oclusão mede a luz que vem **de todo lado**. Multiplicar a luz direta do sol por ela cria manchas escuras em pleno meio-dia. Ela deve escurecer somente a parcela do ambiente.
