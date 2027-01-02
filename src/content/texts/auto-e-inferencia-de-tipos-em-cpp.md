> [!definicao]
>
> **`auto`** no lugar do tipo diz ao compilador: "**descubra você**, olhando o valor que estou dando". Descobrir o tipo sozinho se chama **inferência**. O resultado é igual ao de escrever o tipo à mão.

> [!analogia] A balança que imprime a etiqueta
>
> No mercado, você põe o saco de tomates na balança e sai uma **etiqueta**: tomate, 1,2 kg. Ninguém escreveu nada à mão. Mas, uma vez colada, a etiqueta **não muda**: se trocar os tomates por pregos, continua escrito tomate, e o caixa reclama.

```animacao
balanca-que-imprime-etiqueta-cpp
```

## O básico

```cpp etiqueta.cpp
#include <print>
#include <string>

int main() {
  auto baterias = 3;
  auto velocidade = 1.5;
  auto nome = std::string{"Faísca"};

  velocidade = 2;
  std::println("{} {} {}", baterias, velocidade, nome);
  std::println("{}", velocidade / 4);
}
```

```bash
g++ -std=c++23 -Wall -Wextra etiqueta.cpp -o etiqueta && ./etiqueta
```

```text saída
3 2 Faísca
0.5
```

- `3` é um inteiro, então `baterias` é `int`.
- `1.5` tem ponto, então `velocidade` é `double`. Mesmo recebendo 2 depois, continua `double`, e 2 dividido por 4 deu 0.5.

## O tipo não fica solto

```cpp pregos.cpp
int main() {
  auto baterias = 3;
  baterias = "muitas";
}
```

```bash
g++ -std=c++23 pregos.cpp -o pregos 2>&1 | grep error
```

```text saída
pregos.cpp:3:14: error: invalid conversion from ‘const char*’ to ‘int’ [-fpermissive]
```

Quem vem do Python ou do JavaScript espera que isso funcione. Aqui não: o tipo foi decidido na primeira linha.

E sem valor não há o que descobrir. `auto x;` não compila.

## Onde ele ajuda

Alguns tipos são compridos e não acrescentam nada a quem lê:

```cpp comprido.cpp
#include <map>
#include <print>
#include <string>

int main() {
  std::map<std::string, int> precos{{"roda", 10}, {"motor", 50}};

  std::map<std::string, int>::iterator a = precos.find("motor");
  auto b = precos.find("motor");

  std::println("{} {}", a->second, b->second);
}
```

```bash
g++ -std=c++23 -Wall -Wextra comprido.cpp -o comprido && ./comprido
```

```text saída
50 50
```

O `std::map` é um dicionário, e volta no módulo 4. Aqui compare só o tamanho das linhas do `a` e do `b`: as duas fazem a mesma coisa.

## Pegadinha 1: auto copia

Percorrer uma lista com `auto` entrega **cópias**:

```cpp copia.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> vidas{1, 2, 3};

  for (auto v : vidas) v = 0;
  std::println("{}", vidas);

  for (auto& v : vidas) v = 0;
  std::println("{}", vidas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra copia.cpp -o copia 2>/dev/null && ./copia
```

```text saída
[1, 2, 3]
[0, 0, 0]
```

O primeiro laço zerou as cópias e a lista ficou igual. Com `&`, `v` passa a ser outro nome do item original.

| Escreva | Quando |
| --- | --- |
| `auto v` | Quer uma cópia sua, ou o valor é pequeno |
| `auto& v` | Quer mudar o original |
| `const auto& v` | Só quer ler, sem copiar |

## Pegadinha 2: não é o que você pensou

```cpp engano.cpp
#include <print>

int main() {
  auto metade = 1 / 2;
  auto certa = 1.0 / 2;
  std::println("{} {}", metade, certa);
}
```

```bash
g++ -std=c++23 -Wall -Wextra engano.cpp -o engano && ./engano
```

```text saída
0 0.5
```

`1 / 2` é conta de inteiros, e o `auto` guardou o resultado como inteiro. Ele repete o tipo do lado direito; não adivinha a sua intenção.

## Usar ou não

```ramos
Quem lê descobre o tipo olhando a linha?
Sim, está escrito do lado direito -> auto cai bem
Não, mas o nome da função diz -> auto cai bem, com um bom nome de variável
Não, e importa saber se é int ou double -> Escreva o tipo
```

> [!nao] decltype
>
> `decltype(x)` responde "qual é o tipo de x?". Com ele dá para criar outra variável igual: `decltype(velocidade) outra = 0;`. Você vai usá-lo pouco até chegar aos templates.

> [!atencao] auto com chaves
>
> `auto x{5};` é um `int`. Já `auto x = {5};`, com o sinal de igual, vira uma lista de inicialização. Para evitar a confusão, com `auto` use `=` e sem chaves.
