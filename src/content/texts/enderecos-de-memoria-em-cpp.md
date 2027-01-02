> [!definicao]
>
> A memória do computador é uma fila de bytes, e cada byte tem um **número**, o seu **endereço**. Uma variável é um nome bonito para alguns desses bytes. O operador **`&`** mostra o número escondido atrás do nome.

> [!analogia] Os armários da rodoviária
>
> Na rodoviária há um corredor de **armários numerados**. Você guarda a mochila no 412 e anota "412" em um **papelzinho**. O papel **não é a mochila**: cabe no bolso, dá para copiar, dá para entregar a um amigo. Com ele, o amigo anda até o 412, abre a porta e mexe na sua mochila de verdade.

```animacao
armarios-da-rodoviaria-cpp
```

## Perguntar o endereço

```cpp armario.cpp
#include <print>

int main() {
  int baterias = 3;
  double x = 1.5;

  std::println("baterias vale {} e mora em {}", baterias, static_cast<void*>(&baterias));
  std::println("x vale {} e mora em {}", x, static_cast<void*>(&x));
}
```

```bash
g++ -std=c++23 -Wall -Wextra armario.cpp -o armario && ./armario
```

```text saída
baterias vale 3 e mora em 0x7ffdb677b95c
x vale 1.5 e mora em 0x7ffdb677b960
```

Os números aparecem em base 16, com `0x` na frente, e mudam a cada execução: o sistema embaralha os endereços por segurança. Você **nunca** escreve um desses à mão. O `static_cast<void*>` é só uma exigência do `println` para mostrar endereços.

## O papelzinho

Uma variável que guarda um endereço se chama **ponteiro**. O tipo leva um `*`:

```cpp papel.cpp
#include <print>

int main() {
  int baterias = 3;
  int* papel = &baterias;

  std::println("no armário há {}", *papel);

  *papel = 10;
  std::println("baterias agora vale {}", baterias);

  int vida = 100;
  papel = &vida;
  std::println("o papel agora leva a {}", *papel);
}
```

```bash
g++ -std=c++23 -Wall -Wextra papel.cpp -o papel && ./papel
```

```text saída
no armário há 3
baterias agora vale 10
o papel agora leva a 100
```

Leia devagar, em voz alta:

| Escrito | Em português |
| --- | --- |
| `int* papel` | "`papel` guarda o endereço de um `int`" |
| `&baterias` | "o endereço de `baterias`" |
| `papel` | "o número anotado" |
| `*papel` | "o que está **naquele** armário" |
| `*papel = 10` | "vá até lá e troque por 10" |

## O mesmo sinal, dois empregos

É aqui que quase todo mundo tropeça. Os sinais mudam de sentido conforme o lugar:

| Sinal | Em um **tipo** | Em uma **conta** |
| --- | --- | --- |
| `&` | `int& r` : uma referência, outro nome para a variável | `&x` : o endereço de `x` |
| `*` | `int* p` : um ponteiro | `*p` : o conteúdo apontado |

Dica: se há um nome de tipo logo antes, como `int`, você está **criando**. Se não há, está **usando**.

Cuidado ao criar dois de uma vez: `int* a, b;` cria um ponteiro e um `int` comum. Crie um por linha.

## Ponteiro também é variável

Ele tem valor, tamanho e endereço próprios. O tamanho é sempre o mesmo, não importa para o que aponte:

```cpp tamanho.cpp
#include <print>

struct Mapa { double casas[1000]; };

int main() {
  Mapa mapa{};
  Mapa* p = &mapa;
  std::println("o mapa: {} bytes", sizeof(mapa));
  std::println("o papel: {} bytes", sizeof(p));
}
```

```bash
g++ -std=c++23 -Wall -Wextra tamanho.cpp -o tamanho && ./tamanho
```

```text saída
o mapa: 8000 bytes
o papel: 8 bytes
```

Por isso passar um ponteiro é barato: você entrega o papel de 8 bytes, e não o armário cheio.

## Vizinhos

Os itens de um array moram em armários seguidos. Veja a distância entre eles, em bytes:

```cpp vizinhos.cpp
#include <array>
#include <print>

int main() {
  std::array<int, 3> v{10, 20, 30};
  auto em = [](int* p) { return reinterpret_cast<char*>(p); };
  std::println("do 0 ao 1: {} bytes", em(&v[1]) - em(&v[0]));
  std::println("do 0 ao 2: {} bytes", em(&v[2]) - em(&v[0]));
}
```

```bash
g++ -std=c++23 -Wall -Wextra vizinhos.cpp -o vizinhos && ./vizinhos
```

```text saída
do 0 ao 1: 4 bytes
do 0 ao 2: 8 bytes
```

Cada `int` ocupa 4 bytes, e eles ficam colados. Dá para andar de um ao outro com contas, na [aritmética de ponteiros](/conceitos/aritmetica-de-ponteiros-em-cpp).

## Ponteiro ou referência

A comparação completa está em [Referências e ponteiros](/conceitos/referencias-e-ponteiros). Em uma frase cada:

- **Referência** quando o alvo existe sempre e não muda.
- **Ponteiro** quando pode não haver alvo, ou quando ele muda com o tempo, como "o inimigo que estou mirando agora".

> [!atencao] O papel não segura o armário
>
> Ter o endereço não impede que a mochila seja retirada. Se a variável deixar de existir, o papel continua com o número antigo, e o armário pode estar com as coisas de outra pessoa. É o [ponteiro pendurado](/conceitos/nullptr-e-ponteiro-pendurado-em-cpp).
