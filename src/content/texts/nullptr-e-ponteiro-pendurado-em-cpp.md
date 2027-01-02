> [!definicao]
>
> **`nullptr`** é o valor que um ponteiro recebe quando **não aponta para nada**. Um ponteiro **pendurado** (*dangling*) é outra história: ele guarda o endereço de algo que **já foi destruído**. O primeiro se confere com um `if`. O segundo, não.

> [!analogia] O envelope sem endereço e a casa demolida
>
> Um envelope com o espaço do endereço **em branco** não engana ninguém: o carteiro olha e devolve. Outro envelope traz "Rua das Flores, 20", bem legível. Só que a casa foi **demolida** no mês passado. O carteiro vai até lá. Encontra um terreno, ou, pior, **outra família** na casa nova, e entrega a carta a ela.

```animacao
envelope-e-casa-demolida-cpp
```

## O envelope em branco

Use `nullptr` para dizer "nenhum". Ele é ótimo para buscas que podem não achar:

```cpp mira.cpp
#include <print>
#include <string>
#include <vector>

struct Inimigo {
  std::string nome;
  int vida;
};

Inimigo* maisFraco(std::vector<Inimigo>& lista) {
  Inimigo* achado = nullptr;
  for (auto& e : lista) {
    if (achado == nullptr || e.vida < achado->vida) achado = &e;
  }
  return achado;
}

int main() {
  std::vector<Inimigo> sala{{"aspirador", 30}, {"gato", 5}};
  std::vector<Inimigo> vazia;

  for (auto* lista : {&sala, &vazia}) {
    Inimigo* alvo = maisFraco(*lista);
    if (alvo) std::println("mirando em {}", alvo->nome);
    else std::println("ninguém para mirar");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra mira.cpp -o mira && ./mira
```

```text saída
mirando em gato
ninguém para mirar
```

`if (alvo)` é o mesmo que `if (alvo != nullptr)`. A seta, `alvo->nome`, só aparece **depois** da conferência.

Código antigo usa `NULL` ou `0` no lugar. Os dois são números disfarçados e confundem a [sobrecarga](/conceitos/sobrecarga-e-valores-padrao-em-cpp). Use `nullptr`.

## Seguir o envelope em branco

```cpp branco.cpp
#include <print>

int main() {
  int* alvo = nullptr;
  std::println("antes");
  int vida = *alvo;
  std::println("{}", vida);
}
```

```bash
g++ -std=c++23 -g -fsanitize=undefined branco.cpp -o branco && ./branco
```

```text saída
antes
branco.cpp:6:14: runtime error: load of null pointer of type 'int'
Segmentation fault
```

O programa cai. Parece ruim, e é o **melhor** dos finais: o erro aparece na hora, no lugar certo.

## A casa demolida

```cpp demolida.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> vidas{10, 20, 30};
  int* primeiro = &vidas[0];

  vidas.push_back(40);

  std::println("{}", *primeiro);
}
```

```bash
g++ -std=c++23 -Wall -Wextra -g -fsanitize=address demolida.cpp -o demolida && ./demolida
```

```text saída
ERROR: AddressSanitizer: heap-use-after-free on address 0x… at pc 0x… bp 0x… sp 0x…
READ of size 4 at 0x… thread T0
    #7 0x… in main demolida.cpp:10
```

O relatório completo tem dezenas de linhas; estas são as que contam a história. Com o quarto item, a lista ficou sem espaço e se **mudou** para um lugar maior. O endereço antigo foi devolvido, e `primeiro` ficou apontando para lá. *Heap-use-after-free* quer dizer exatamente "usou depois de liberar". Sem o sanitizer, o programa poderia mostrar 10, mostrar lixo ou cair, e cada vez de um jeito.

Um `if (primeiro)` **não** ajudaria: o endereço está lá, só não vale mais.

## De onde vêm os pendurados

| Situação | Por que fica pendurado |
| --- | --- |
| Guardar `&lista[i]` e depois crescer a lista | Os itens mudaram de lugar |
| Devolver o endereço de uma variável local | Ela morreu no fim da função |
| Guardar um ponteiro para um inimigo que foi removido | O dono o destruiu |
| Duas cópias do mesmo ponteiro, e uma delas deu `delete` | A outra não ficou sabendo |

O segundo caso o compilador enxerga:

```cpp local.cpp
int* criar() {
  int n = 5;
  return &n;
}

int main() { return *criar() > 0; }
```

```bash
g++ -std=c++23 -Wall -Wextra -c local.cpp 2>&1 | grep warning
```

```text saída
local.cpp:3:10: warning: address of local variable ‘n’ returned [-Wreturn-local-addr]
```

## Como viver sem eles

```ramos
Você precisa se lembrar de um objeto por um tempo?
Só durante esta função -> Referência ou ponteiro comum. Está seguro
Ele está em uma lista que muda -> Guarde o índice ou um número de identificação, e procure de novo
Ele pode morrer antes de você -> weak_ptr, que sabe responder se ainda existe
Você é quem decide quando ele morre -> unique_ptr
```

Guardar um **número** do inimigo, e não o endereço, é o que muitos jogos fazem. Se ele já morreu, a procura não acha nada, e isso é um envelope em branco, que se confere com um `if`.

> [!atencao] Pôr nullptr depois do delete não resolve tudo
>
> `delete p; p = nullptr;` limpa **aquele** papel. As outras cópias do endereço continuam velhas. O problema não é um papel: é não saber [quem é o dono](/conceitos/quem-e-o-dono-posse-e-emprestimo-em-cpp).
