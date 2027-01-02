> [!definicao]
>
> Uma **camada** de animação toca por cima de outra. A **máscara** é a lista que diz em **quais ossos** ela manda. A camada de baixo corre com as pernas, e a de cima recarrega a arma com os braços, ao mesmo tempo.

> [!analogia] Andar tomando sorvete
>
> Você atravessa a praça com um sorvete na mão. As **pernas** andam, como sempre. O **braço direito** cuida do sorvete. Ninguém precisou treinar "andar com sorvete", "correr com sorvete" e "subir escada com sorvete". As pernas sabem andar, o braço sabe segurar, e a **cintura** faz a ligação entre os dois.

```animacao
andar-tomando-sorvete-cpp
```

## A conta que justifica

Seis jeitos de se mover e oito ações de braço:

| Jeito | Clipes |
| --- | --- |
| Gravar cada combinação | 6 × 8 = **48** |
| Uma camada para cada parte | 6 + 8 = **14** |

## Máscara: um peso por osso

Peso 0: o osso segue a camada de baixo. Peso 1: segue a de cima. No meio, [mistura](/conceitos/mistura-de-animacoes-blending).

```cpp camadas.cpp
#include <array>
#include <print>

enum Osso { Perna, Quadril, Coluna, Peito, Braco, Cabeca, TOTAL };
constexpr const char* NOME[] = {"perna", "quadril", "coluna", "peito", "braço", "cabeça"};
using Pose = std::array<float, TOTAL>;                         // um giro por osso, em graus

Pose substituir(const Pose& baixo, const Pose& cima, const Pose& mascara, float peso = 1) {
  Pose r;
  for (int i = 0; i < TOTAL; ++i) {
    float m = mascara[i] * peso;
    r[i] = baixo[i] * (1 - m) + cima[i] * m;
  }
  return r;
}

Pose somar(const Pose& base, const Pose& diferenca, float peso) {   // camada aditiva
  Pose r;
  for (int i = 0; i < TOTAL; ++i) r[i] = base[i] + diferenca[i] * peso;
  return r;
}

int main() {
  const Pose correr{40, 5, 10, 8, -50, 0};
  const Pose atirar{0, 0, 0, 20, 90, 15};
  const Pose dura{0, 0, 0, 1, 1, 1};                           // do peito para cima, de uma vez
  const Pose suave{0, 0, 0.3f, 0.7f, 1, 1};                    // a coluna divide a passagem
  const Pose cansado{0, 2, 6, 8, 3, 10};                       // só a diferença em relação ao normal

  const Pose a = substituir(correr, atirar, dura), b = substituir(correr, atirar, suave);
  const Pose c = somar(b, cansado, 0.5f);
  std::println("{:<9}{:>8}{:>8}{:>8}{:>8}{:>10}", "osso", "correr", "atirar", "dura", "suave", "+cansado");
  for (int i = 0; i < TOTAL; ++i)
    std::println("{:<9}{:>8}{:>8}{:>8.1f}{:>8.1f}{:>10.1f}", NOME[i], correr[i], atirar[i], a[i], b[i], c[i]);
}
```

```bash
g++ -std=c++23 -Wall -Wextra camadas.cpp -o camadas && ./camadas
```

```text saída
osso       correr  atirar    dura   suave  +cansado
perna          40       0    40.0    40.0      40.0
quadril         5       0     5.0     5.0       6.0
coluna         10       0    10.0     7.0      10.0
peito           8      20    20.0    16.4      20.4
braço         -50      90    90.0    90.0      91.5
cabeça          0      15    15.0    15.0      20.0
```

A perna ficou com 40 nas duas versões: ela corre e não sabe de tiro nenhum. O braço ficou com 90. A diferença está na coluna e no peito. Na máscara **suave**, a passagem é repartida entre eles, e o tronco acompanha a corrida em vez de flutuar sobre ela.

## Substituir ou somar

| | Substituir | Somar (aditiva) |
| --- | --- | --- |
| O que o clipe guarda | A pose inteira | A **diferença** em relação a uma pose de referência |
| Serve para | Recarregar, acenar, mirar | Respirar, mancar, tremer, recuo do tiro |
| Com peso 0,5 | Metade do caminho | Metade do efeito |

A última coluna da tabela somou meio cansaço por cima de tudo. A mesma diferença serve para andar, correr e ficar parado. Para criá-la, grava-se a pose cansada e subtrai-se a pose normal. Em 3D, a "subtração" e a "soma" são feitas com [quaternions](/conceitos/quaternions-em-jogos).

## Mirar para cima e para baixo

Uma aplicação famosa: gravam-se três poses de mira, para cima, reta e para baixo, como diferenças. O ângulo da câmera vira o peso. O herói corre com as pernas e aponta para qualquer altura, com três clipes curtos.

## Ordem das camadas

**De baixo para cima**

```fluxo
Base | Locomoção, no corpo todo
Ação | Golpe ou recarga, com máscara do tronco
Aditivas | Respiração, susto, recuo
Ajustes | Pés no chão e olhar, com cinemática inversa
```

Os [ajustes](/conceitos/cinematica-inversa-ik-em-jogos) vêm por último, porque precisam da pose já pronta.

Cada camada pode ter a própria [máquina de estados](/conceitos/maquina-de-estados-de-animacao): uma para as pernas, outra para os braços. É o mesmo conselho das [duas máquinas do personagem](/conceitos/maquina-de-estados-do-personagem).

> [!nao] Uma ação que pede o corpo todo
>
> Alguns golpes usam as pernas. Parado, a máscara pode valer para o corpo inteiro; correndo, só para o tronco. Troque a máscara conforme a rapidez, com uma passagem suave.

> [!atencao] Camada esquecida ligada
>
> Terminada a recarga, a camada precisa voltar ao peso **zero**. Esquecida em 1, com o clipe parado na última pose, o braço congela no ar durante o resto da fase.
