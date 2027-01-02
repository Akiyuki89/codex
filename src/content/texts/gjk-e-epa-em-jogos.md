> [!definicao]
>
> O **GJK** é um método que diz se duas formas convexas se tocam, **seja qual for a forma**: bola, caixa, cápsula, pedra. As letras são as iniciais de Gilbert, Johnson e Keerthi, que o publicaram em 1988. O **EPA** é o companheiro que entra em seguida para medir a profundidade da batida.

> [!analogia] Cercar a galinha
>
> Uma galinha está parada em algum lugar do quintal. Você tem estacas e barbante. Finca uma estaca o mais longe que der **na direção da galinha**, depois outra, depois mais uma, e fecha um triângulo. Ela ficou dentro? Achou. Ficou fora? Arranca a estaca inútil e finca outra, de novo para o lado dela. Se em algum momento a estaca **não consegue passar da galinha**, ela está além da cerca do quintal, e pode parar de procurar.

```animacao
cercar-a-galinha-cpp
```

## Uma pergunta só

Para entrar no GJK, uma forma só precisa responder: "qual é o seu ponto **mais longe** nesta direção?". Chama-se **função de suporte**.

| Forma | O ponto mais longe na direção d |
| --- | --- |
| Círculo | centro + raio × d |
| Polígono | O canto com maior produto escalar com d |
| Cápsula | A ponta do segmento que fica mais para lá, mais raio × d |

Três linhas por forma, e qualquer uma delas conversa com qualquer outra. Com o SAT, seria preciso escrever um teste por par.

## A subtração que vira outra forma

Pegue todo ponto de A e subtraia todo ponto de B. O resultado é uma forma nova, a **diferença de Minkowski**. Ela tem uma propriedade que resolve o problema:

- se A e B dividem algum ponto, esse ponto menos ele mesmo dá **(0, 0)**, e o zero está dentro da forma nova;
- se não dividem nenhum, o zero está fora.

"Estas duas se tocam?" virou "esta aqui contém o zero?". O zero é a galinha. E não é preciso calcular a forma inteira: o ponto mais longe dela em uma direção sai das duas funções de suporte.

```cpp gjk.cpp
#include <functional>
#include <print>
#include <vector>
#include <cmath>

struct Vetor { float x, y; };
Vetor operator-(Vetor a, Vetor b) { return {a.x - b.x, a.y - b.y}; }
Vetor operator-(Vetor a) { return {-a.x, -a.y}; }
float escalar(Vetor a, Vetor b) { return a.x * b.x + a.y * b.y; }

using Suporte = std::function<Vetor(Vetor)>;     // direção -> ponto mais longe

Suporte circulo(Vetor c, float r) {
  return [=](Vetor d) { float t = std::hypot(d.x, d.y); return Vetor{c.x + d.x / t * r, c.y + d.y / t * r}; };
}
Suporte poligono(std::vector<Vetor> p) {
  return [=](Vetor d) {
    Vetor melhor = p[0];
    for (Vetor v : p) if (escalar(v, d) > escalar(melhor, d)) melhor = v;
    return melhor;
  };
}

// A perpendicular ao trecho a-b que aponta para o lado onde está a origem.
Vetor paraOZero(Vetor a, Vetor b) {
  Vetor n{b.y - a.y, a.x - b.x};
  return escalar(n, a) > 0 ? -n : n;
}

bool gjk(const Suporte& A, const Suporte& B, int& voltas) {
  auto estaca = [&](Vetor d) { return A(d) - B(-d); };       // ponto da diferença de Minkowski
  Vetor c = estaca({1, 0});
  Vetor d = -c;
  Vetor b = estaca(d);
  if (escalar(b, d) < 0) return false;                       // não passou do zero: separados
  d = paraOZero(b, c);
  for (voltas = 1; voltas <= 20; ++voltas) {
    Vetor a = estaca(d);
    if (escalar(a, d) < 0) return false;
    Vetor ab = paraOZero(a, b), ac = paraOZero(a, c);
    if (escalar(ab, c - a) < 0) { c = b; b = a; d = ab; }    // o zero está além do lado a-b
    else if (escalar(ac, b - a) < 0) { b = a; d = ac; }      // além do lado a-c
    else return true;                                        // cercado
  }
  return true;
}

int main() {
  Suporte pedra = poligono({{0, 0}, {2, -0.5f}, {3, 1}, {1.5f, 2.2f}, {0, 1.5f}});
  struct Caso { const char* nome; Suporte s; };
  for (const Caso& c : {Caso{"bola na quina", circulo({3.2f, 1.4f}, 0.5f)},
                        Caso{"bola longe", circulo({5, 4}, 0.5f)},
                        Caso{"bola quase lá", circulo({2.8f, 2.1f}, 0.5f)},
                        Caso{"triângulo cravado", poligono({{1, 1}, {4, 1}, {2, 4}})}}) {
    int voltas = 0;
    bool toca = gjk(pedra, c.s, voltas);
    std::println("{:<18} {:<9} {} volta(s)", c.nome, toca ? "toca" : "não toca", voltas);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra gjk.cpp -o gjk && ./gjk
```

```text saída
bola na quina      toca      2 volta(s)
bola longe         não toca  0 volta(s)
bola quase lá      não toca  2 volta(s)
triângulo cravado  toca      1 volta(s)
```

Os pontos que o método segura a cada momento, um, dois ou três, formam o **simplex**. Ele é o cercado de barbante. O método converge em poucas voltas porque cada estaca nova vai direto para o lado onde falta cercar.

## EPA: quanto entrou?

Quando o GJK diz "toca", sobra um triângulo com o zero dentro. Para empurrar os objetos é preciso saber a **distância do zero até a borda** da diferença de Minkowski. O EPA (*expanding polytope algorithm*) faz isso:

**O EPA em quatro passos**

```fluxo
Olhar | Qual lado do cercado está mais perto do zero?
Fincar | Uma estaca nova, o mais longe possível na direção daquele lado
Abrir | O lado vira dois, passando pela estaca nova
Parar | Se a estaca não foi mais longe que o lado, ele é a borda
```

A direção desse último lado é a normal da batida, e a distância é a penetração. São as mesmas duas respostas que o SAT dá.

## GJK ou SAT?

| | SAT | GJK + EPA |
| --- | --- | --- |
| Caixas e polígonos com poucos lados | Rápido e direto | Funciona |
| Formas redondas | Precisa de caso especial | Natural |
| 3D com muitas faces | Lento | Rápido |
| Distância entre formas separadas | Não dá | Dá, com uma pequena mudança |
| Depurar | Mais tranquilo | Cheio de casos de borda |

As bibliotecas misturam os dois. A Box2D usa SAT para achar o contato entre polígonos e GJK para medir distâncias.

> [!nao] Você não precisa escrever um
>
> Este código serve para entender a ideia. Em 3D há dezenas de casos de precisão, e um GJK confiável leva semanas de ajustes. Em um jogo, use o da biblioteca de física.

> [!atencao] Formas quase encostadas
>
> Quando o zero cai em cima da borda, erros minúsculos de [ponto flutuante](/conceitos/ponto-flutuante-e-precisao) fazem o método trocar de ideia para sempre. Todo GJK precisa de um limite de voltas, como o 20 do exemplo. Sem ele, um dia o jogo congela.
