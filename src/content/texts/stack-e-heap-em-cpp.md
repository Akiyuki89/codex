> [!definicao]
>
> A memória de um programa tem duas regiões importantes. A **stack** ("pilha") guarda as variáveis comuns de cada função e se limpa sozinha. O **heap** ("monte") é um grande espaço livre, de onde se pedem pedaços de qualquer tamanho, por quanto tempo for preciso.

> [!analogia] A bancada e o galpão
>
> O seu Tião trabalha em uma **bancada**. Tudo o que precisa agora está ali, à mão, e no fim da tarefa ele passa o braço e limpa tudo de uma vez. Mas um barco de dois metros não cabe na bancada. Para isso há o **galpão**, do outro lado do pátio: lá cabe qualquer coisa. Só que é preciso **andar até lá**, pedir uma vaga, anotar o número dela e **devolver** quando terminar.

```animacao
bancada-e-galpao-cpp
```

## Lado a lado

| | Stack | Heap |
| --- | --- | --- |
| Quem usa | Variáveis comuns, parâmetros | O que você pede enquanto o programa roda |
| Quem limpa | O próprio fim do bloco, `}` | O dono do pedaço |
| Tamanho | Pequena: uns 8 MB no Linux, 1 MB no Windows | Quase toda a memória da máquina |
| Velocidade para pegar | Instantânea | Precisa procurar um espaço livre |
| Dura | Até o fim do bloco | Até alguém devolver |

## Ver os dois

```cpp onde.cpp
#include <memory>
#include <print>

struct Barulho {
  const char* nome;
  explicit Barulho(const char* n) : nome(n) { std::println("nasce  {}", nome); }
  ~Barulho() { std::println("morre  {}", nome); }
};

std::unique_ptr<Barulho> fabricar() {
  Barulho bancada("da bancada");
  auto galpao = std::make_unique<Barulho>("do galpão");
  return galpao;
}

int main() {
  auto guardado = fabricar();
  std::println("-- de volta à main --");
  std::println("ainda tenho o {}", guardado->nome);
}
```

```bash
g++ -std=c++23 -Wall -Wextra onde.cpp -o onde && ./onde
```

```text saída
nasce  da bancada
nasce  do galpão
morre  da bancada
-- de volta à main --
ainda tenho o do galpão
morre  do galpão
```

O objeto da bancada morreu quando a função terminou. O do galpão sobreviveu, porque a **chave** dele foi entregue a quem chamou. O `std::make_unique` pede a vaga e devolve a chave; ele tem [artigo próprio](/conceitos/unique-ptr-em-cpp).

## Um pé em cada lugar

Ao escrever `std::vector<int> v(1000);`, onde estão os mil números?

```cpp vetor.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> pequeno(10);
  std::vector<int> enorme(1'000'000);
  std::println("{} {}", sizeof(pequeno), sizeof(enorme));
}
```

```bash
g++ -std=c++23 -Wall -Wextra vetor.cpp -o vetor && ./vetor
```

```text saída
24 24
```

As duas variáveis têm **o mesmo tamanho**. Na stack fica só uma ficha: onde está o conteúdo, quantos itens há e quantos cabem. Os números moram no heap. Quando a ficha morre, no fim do bloco, ela devolve o espaço do heap. É a ideia de [RAII](/conceitos/raii-em-cpp).

Por isso você já usa o heap desde o primeiro `std::vector`, sem se preocupar com ele.

## Quando a bancada não aguenta

```cpp barco.cpp
#include <print>

int main() {
  int mapa[4'000'000];
  mapa[0] = 1;
  std::println("{}", mapa[0]);
}
```

```bash
g++ -std=c++23 barco.cpp -o barco
./barco
echo "código de saída: $?"
```

```text saída
Segmentation fault
código de saída: 139
```

Quatro milhões de `int` são 16 MB, e a stack tem 8. O conserto é trocar por `std::vector<int> mapa(4'000'000);`: a ficha fica na bancada, e o mapa, no galpão.

## Onde pôr cada coisa

```ramos
O que você vai criar?
Número, texto curto, uma struct pequena -> Variável comum, na stack
Uma lista, de qualquer tamanho -> vector. Ele cuida do heap
Um objeto que precisa sobreviver à função -> Devolva por valor. Quase sempre resolve
Um objeto grande, com um dono claro, ou de tipo só conhecido na hora -> unique_ptr
```

## O custo

Pegar espaço na stack é mover um marcador. No heap, o programa precisa achar um buraco do tamanho certo, às vezes pedir mais memória ao sistema, e anotar tudo. Uma vez, não se nota. Dez mil vezes por quadro, o jogo engasga. Por isso jogos **reservam antes** e reaproveitam, assunto dos [alocadores](/conceitos/alocadores-arena-pool-e-stack-em-cpp).

> [!nao] Há uma terceira região
>
> Variáveis globais, as `static` e os textos entre aspas ficam em uma área fixa, criada quando o programa começa e liberada quando termina.

> [!atencao] Não confunda com as estruturas de dados
>
> "Pilha" também é o nome de uma [estrutura de dados](/conceitos/o-que-e-uma-pilha), e "heap" é o nome de uma árvore usada em filas de prioridade. O heap da memória **não tem nada a ver** com essa árvore.
