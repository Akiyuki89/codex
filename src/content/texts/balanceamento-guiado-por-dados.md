> [!definicao]
>
> **Balancear** é ajustar os números para que as escolhas sejam interessantes: nenhuma arma serve para tudo, nenhuma é inútil, e a dificuldade cresce em um ritmo que se acompanha. **Guiado por dados** quer dizer duas coisas: os números moram em arquivos, e as mudanças se apoiam em medições.

> [!analogia] A gangorra do parque
>
> Duas crianças de pesos diferentes querem brincar. Não precisam ter o mesmo peso: a mais pesada **senta mais perto do meio**. Alguém empurra um palmo para cá, testa, um palmo para lá, testa. Mexer nas duas ao mesmo tempo só confunde. E a graça não está em ficar parada no nível: está em **subir e descer**, com chance para as duas.

```animacao
gangorra-do-parque-cpp
```

## Tirar os números do código

```text armas.txt
# nome      dano  intervalo  alcance
tapa          5    0.25       1
marreta      30    1.20       2
estilingue    9    0.60      12
```

Quem balanceia troca um valor, salva e vê o resultado com o jogo aberto, por [recarga automática](/conceitos/recarregar-assets-com-o-jogo-aberto-hot-reload). Se cada tentativa custa dois minutos de compilação, a pessoa faz dez por dia. Com o arquivo, faz cem.

## Comparar o que se sente

"30 de dano" não diz se a marreta é forte. Ela é lenta. O que a pessoa sente é **quanto tempo leva para derrotar** um inimigo (em inglês, *time to kill*, TTK). E há uma armadilha: sobras não contam. Contra 32 de vida, a marreta precisa de dois golpes, e o segundo desperdiça 28.

```cpp ttk.cpp
#include <cmath>
#include <fstream>
#include <print>
#include <sstream>
#include <string>
#include <vector>

struct Arma { std::string nome; int dano; float intervalo, alcance; };

std::vector<Arma> ler(const std::string& arquivo) {
  std::vector<Arma> v;
  std::ifstream f(arquivo);
  for (std::string linha; std::getline(f, linha);) {
    std::istringstream s(linha);
    Arma a;
    if (linha.empty() || linha[0] == '#') continue;
    if (s >> a.nome >> a.dano >> a.intervalo >> a.alcance && a.dano > 0) v.push_back(a);
    else std::println("linha ignorada: {}", linha);
  }
  return v;
}

int main() {
  const int vidas[] = {10, 30, 32, 120};
  std::print("{:<12} dano/s", "arma");
  for (int v : vidas) std::print("  vida {:>3}", v);
  std::println("   (segundos para derrotar)");
  for (const Arma& a : ler("armas.txt")) {
    std::print("{:<12} {:>6.1f}", a.nome, float(a.dano) / a.intervalo);
    for (int v : vidas) {
      const int golpes = (v + a.dano - 1) / a.dano;          // arredonda para cima
      std::print("  {:>8.2f}", float(golpes - 1) * a.intervalo);       // o primeiro sai na hora
    }
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra ttk.cpp -o ttk && ./ttk
```

```text saída
arma         dano/s  vida  10  vida  30  vida  32  vida 120   (segundos para derrotar)
tapa           20.0      0.25      1.25      1.50      5.75
marreta        25.0      0.00      0.00      1.20      3.60
estilingue     15.0      0.60      1.80      1.80      7.80
```

Pelo dano por segundo, a marreta ganha do tapa por pouco. Contra 30 de vida, ela derrota **na hora**, e o tapa leva mais de um segundo. Contra 32, dois pontos a mais de vida tiraram dela essa vantagem. Números assim, no limite de uma quantidade de golpes, são os que mais merecem atenção.

## Simular mil lutas

Algumas perguntas não têm fórmula, porque envolvem sorte e distância. O computador joga sozinho, mil vezes, em um instante. Aqui cada arma começa a 10 metros do adversário, anda até o próprio alcance e acerta 80% dos golpes:

```cpp duelo.cpp
#include <fstream>
#include <print>
#include <random>
#include <sstream>
#include <string>
#include <vector>

struct Arma { std::string nome; int dano; float intervalo, alcance; };

bool primeiraVence(const Arma& a, const Arma& b, std::mt19937& g) {
  float vida[2]{60, 60}, espera[2]{0, 0}, distancia = 10;
  const Arma* arma[2]{&a, &b};
  for (float t = 0; t < 60; t += 0.05f) {
    for (int i = 0; i < 2; ++i) {
      espera[i] -= 0.05f;
      if (distancia > arma[i]->alcance) { distancia -= 4 * 0.05f; continue; }         // ainda longe: anda
      if (espera[i] > 0) continue;
      espera[i] = arma[i]->intervalo;
      if (g() % 100 < 80) vida[1 - i] -= float(arma[i]->dano);
    }
    if (vida[0] <= 0 || vida[1] <= 0) return vida[0] > vida[1];
  }
  return false;
}

int main() {
  std::vector<Arma> armas;
  std::ifstream f("armas.txt");
  for (std::string linha; std::getline(f, linha);) {
    std::istringstream s(linha);
    Arma a;
    if (linha[0] != '#' && s >> a.nome >> a.dano >> a.intervalo >> a.alcance) armas.push_back(a);
  }
  std::mt19937 g(1);
  std::print("{:<12}", "vitórias");
  for (const Arma& b : armas) std::print("{:>12}", b.nome);
  std::println("");
  for (const Arma& a : armas) {
    std::print("{:<12}", a.nome);
    for (const Arma& b : armas) {
      if (&a == &b) { std::print("{:>12}", "-"); continue; }
      int v = 0;
      for (int i = 0; i < 2000; ++i) v += i % 2 ? primeiraVence(a, b, g) : !primeiraVence(b, a, g);      // alterna quem age antes
      std::print("{:>11.0f}%", v / 20.0);
    }
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra duelo.cpp -o duelo && ./duelo
```

```text saída
vitórias            tapa     marreta  estilingue
tapa                   -          3%          5%
marreta              97%           -         78%
estilingue           94%         22%           -
```

Leia cada linha: "esta arma vence aquela em tantos por cento". O tapa perde de todas quase sempre: ninguém vai usá-lo. Troque **um** número, o dano dele, de 5 para 10, e repita:

```text saída
vitórias            tapa     marreta  estilingue
tapa                   -         31%         63%
marreta              69%           -         78%
estilingue           35%         23%           -
```

O tapa passou a vencer o estilingue na maior parte das vezes, e a marreta continua ganhando de todas. O próximo número a mexer é dela. Curioso: pôr 11 no lugar de 10 daria a **mesma** tabela, porque contra 60 de vida os dois precisam de seis golpes. O robô não joga como gente, e serve para achar exageros. A palavra final é de quem joga.

## Três famílias de equilíbrio

| Forma | Como funciona | Cuidado |
| --- | --- | --- |
| Pedra, papel e tesoura | Cada uma vence uma e perde de outra | Previsível se for absoluta: prefira 60 a 40 |
| Custo e benefício | Mais forte, porém cara, lenta ou arriscada | O custo precisa ser sentido |
| Situação | Boa de perto, ruim de longe | A fase precisa oferecer as duas |

## O método

1. Escreva a **intenção**: "a marreta é para quem espera a hora certa".
2. Escolha **uma medida** que mostre isso.
3. Mude **um** número. Para achar a direção, mude muito: dobre ou corte pela metade. Ajuste fino vem depois.
4. Simule, e então jogue.
5. Anote data, mudança e motivo. Com o arquivo no Git, a história fica pronta.

Depois do lançamento, a [telemetria](/conceitos/telemetria-do-jogo) diz o que as pessoas usam de fato. Leia com calma: uma arma pouco usada pode ser fraca, feia ou só difícil de encontrar.

> [!nao] Aumentar o fraco ou diminuir o forte?
>
> Tirar força de algo querido dói mais do que o ganho equivalente agrada. Prefira melhorar as opções fracas, e reserve os cortes para o que está quebrando o jogo. Explique o motivo nas notas da versão.

> [!atencao] Dado errado derruba o jogo
>
> Um arquivo editado à mão terá vírgula no lugar do ponto e vida negativa. Confira tudo **ao ler**: limites, campos que faltam, nomes repetidos. Mostre o número da linha e continue com o valor antigo, em vez de fechar o jogo de quem estava ajustando.
