> [!definicao]
>
> Um **espaço de coordenadas** é um jeito de medir: onde fica o zero e para que lado vão os eixos. A antena do Faísca está a 1 metro **do centro dele**, a 4 metros **do chão da fase** e no pixel 144 **da janela**. É o mesmo ponto, medido por três pessoas.

> [!analogia] O endereço do livro
>
> O livro está na **segunda gaveta**. De qual armário? Do que fica **ao lado da porta**. De que sala? Da **12**. Cada pedaço do endereço só faz sentido dentro do seguinte. Quem está na rua precisa de todos, na ordem.

```animacao
endereco-do-livro-cpp
```

## As paradas

| Espaço | O zero fica | Quem usa |
| --- | --- | --- |
| **Local** | No centro do objeto | O artista, ao modelar |
| **Mundo** | No centro da fase | Física, regras, inimigos |
| **Câmera** | Na lente, olhando para a frente | Luz e ordem de desenho |
| **Recorte** (NDC) | No meio da imagem, de -1 a 1 | A placa de vídeo |
| **Tela** | No canto da janela, em pixels | Mouse e placar |

As três passagens do meio são as matrizes **modelo**, **visão** e **projeção**, conhecidas pela sigla MVP.

## Um ponto, do começo ao fim

Vamos levar a ponta da antena até a tela de 640 por 360, na mão.

1. **Local:** (0, 1, 0), um metro acima do centro do robô.
2. **Mundo:** o robô tem escala 2 e está em (3, 2, 0). A ponta fica em (0, 2, 0) + (3, 2, 0) = **(3, 4, 0)**.
3. **Câmera:** ela está em (0, 2, 10), olhando reto para a fase. Visto dela: (3 − 0, 4 − 2, 0 − 10) = **(3, 2, -10)**. Três para a direita, dois acima, **dez à frente**. A frente da câmera é o z negativo.
4. **Recorte:** divide-se pela distância, 10. Com ângulo de visão de 90 graus, y = 2 ÷ 10 = **0,2**. No x entra também a forma da janela, 640 ÷ 360 = 1,78: 3 ÷ 10 ÷ 1,78 = **0,169**.
5. **Tela:** de -1..1 para pixels. x = (0,169 + 1) ÷ 2 × 640 = **374**. y = (1 − 0,2) ÷ 2 × 360 = **144**.

O passo 4 é o segredo da perspectiva. Um robô duas vezes mais longe é dividido por 20 em vez de 10 e aparece com **metade** do tamanho.

## O mesmo com a raylib

As matrizes da raylib fazem essas contas. O programa mostra cada parada e compara com a função pronta:

```cpp caminho.cpp
#include <raylib.h>
#include <raymath.h>
#include <print>

void mostrar(const char* nome, Vector3 p) { std::println("{:<8} ({:.3f}, {:.3f}, {:.3f})", nome, p.x, p.y, p.z); }

int main() {
  const float larg = 640, alt = 360;
  Camera3D cam{.position = {0, 2, 10}, .target = {0, 2, 0}, .up = {0, 1, 0}, .fovy = 90,
               .projection = CAMERA_PERSPECTIVE};

  Matrix modelo = MatrixMultiply(MatrixScale(2, 2, 2), MatrixTranslate(3, 2, 0));
  Matrix visao = GetCameraMatrix(cam);
  Matrix projecao = MatrixPerspective(90 * DEG2RAD, larg / alt, 0.1, 100);

  Vector3 local{0, 1, 0};
  Vector3 mundo = Vector3Transform(local, modelo);
  Vector3 camera = Vector3Transform(mundo, visao);
  Quaternion r = QuaternionTransform({camera.x, camera.y, camera.z, 1}, projecao);   // quatro números
  Vector3 recorte{r.x / r.w, r.y / r.w, r.z / r.w};                                  // a divisão
  Vector2 tela{(recorte.x + 1) / 2 * larg, (1 - recorte.y) / 2 * alt};

  mostrar("local", local);
  mostrar("mundo", mundo);
  mostrar("câmera", camera);
  mostrar("recorte", recorte);
  std::println("tela     ({:.1f}, {:.1f})   dividiu por {}", tela.x, tela.y, r.w);
  Vector2 pronta = GetWorldToScreenEx(mundo, cam, larg, alt);
  std::println("raylib   ({:.1f}, {:.1f})", pronta.x, pronta.y);
}
```

```bash
g++ -std=c++23 caminho.cpp -o caminho -lraylib && ./caminho
```

```text saída
local    (0.000, 1.000, 0.000)
mundo    (3.000, 4.000, 0.000)
câmera   (3.000, 2.000, -10.000)
recorte  (0.169, 0.200, 0.982)
tela     (374.0, 144.0)   dividiu por 10
raylib   (374.0, 144.0)
```

Bateu com a conta feita à mão. Repare em `MatrixMultiply(escala, translação)`: na raylib, a **primeira** da lista age primeiro, ao contrário da escrita `A * B` da GLM. É o tipo de combinado que se confere na documentação de cada biblioteca.

A terceira coordenada do recorte, perto de 1, diz a profundidade. Ela vai para o [buffer de profundidade](/conceitos/buffer-de-profundidade-em-jogos), que decide quem fica na frente.

## O erro de misturar espaços

"O inimigo enxerga o herói a menos de 5 metros?" Se uma posição é local e a outra é do mundo, a conta roda e a resposta é lixo. O compilador não percebe: as duas são `Vector3`.

Um hábito barato: ponha o espaço no nome.

```cpp
Vector3 maoLocal, maoMundo;
Vector2 mouseTela, alvoMundo;
```

Quem lê `distancia(maoLocal, alvoMundo)` vê o erro na hora.

> [!nao] E no 2D?
>
> É a mesma escada com menos degraus: local, mundo, tela. A câmera 2D só desconta a posição e multiplica pelo zoom, sem dividir pela distância.

> [!atencao] O y virou de novo
>
> No mundo 3D o y cresce para cima; na tela, para baixo. A troca acontece no último passo, naquele `1 - recorte.y`. Se a sua mira fica espelhada de cima para baixo, falta ou sobra uma dessas trocas.
