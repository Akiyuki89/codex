> [!definicao]
>
> O C++ é definido por um **documento** de regras. Cada edição ganha o nome do ano: C++98, C++11, C++23. Os **compiladores** (GCC, Clang, MSVC) são programas diferentes que tentam seguir o mesmo documento.

> [!analogia] O manual da oficina
>
> A oficina do seu Tião tem um **manual**. De três em três anos os mestres se reúnem e publicam uma edição nova, com ferramentas novas. As páginas antigas continuam valendo, porque há brinquedo de 1985 ainda em conserto. Mas um aprendiz que só lê as páginas de 1985 vai lixar tudo à mão, com a lixadeira elétrica parada ao lado.

```animacao
manual-da-oficina-cpp
```

## A linha do tempo

| Ano | Edição | O que mudou a vida de quem programa |
| --- | --- | --- |
| 1979 | C com classes | Bjarne Stroustrup começa o projeto |
| 1985 | Primeira versão à venda | O nome já é C++: `++` quer dizer "mais um" |
| 1998 | C++98 | As primeiras regras oficiais, com listas e textos prontos |
| 2011 | C++11 | A virada: `auto`, lambdas, movimentação e ponteiros que se devolvem |
| 2014 | C++14 | Ajustes e acabamento do C++11 |
| 2017 | C++17 | `std::optional`, `std::string_view`, arquivos e pastas |
| 2020 | C++20 | Concepts, ranges, corrotinas e módulos |
| 2023 | C++23 | `std::print`, `std::expected` e muitos retoques |
| 2026 | C++26 | Reflexão, contratos e mais segurança; em janeiro de 2027 a publicação oficial ainda esperava a votação final |

Os detalhes de cada novidade estão em [O que mudou do C++11 ao C++26](/conceitos/o-que-mudou-do-cpp-11-ao-cpp-26). Por enquanto, guarde só a divisão: **antes e depois de 2011**.

## Pedir uma versão

Quem decide a edição é você, na hora de compilar, com a opção `-std`. O programa abaixo pergunta ao compilador qual manual ele está seguindo:

```cpp versao.cpp
#include <iostream>

int main() {
  std::cout << "Edição em uso: " << __cplusplus << '\n';
}
```

```bash
g++ -std=c++17 versao.cpp -o versao && ./versao
g++ -std=c++23 versao.cpp -o versao && ./versao
```

```text saída
Edição em uso: 201703
Edição em uso: 202302
```

O número é o ano e o mês em que aquela edição foi fechada. `202302` é fevereiro de 2023.

## Quando a edição é antiga demais

Se você pedir um manual velho e usar ferramenta nova, o compilador avisa:

```cpp novo.cpp
#include <print>

int main() {
  std::println("Oi!");
}
```

```bash
g++ -std=c++17 novo.cpp -o novo
```

```text saída
novo.cpp: In function ‘int main()’:
novo.cpp:4:8: error: ‘println’ is not a member of ‘std’
    4 |   std::println("Oi!");
      |        ^~~~~~~
```

`std::println` só existe do C++23 em diante. Sempre que um exemplo daqui falhar assim, confira primeiro o `-std`.

## Qual usar

- **Estudando:** C++23, como nesta trilha.
- **Em um projeto que já existe:** a edição que ele usa. Muitos estão em C++17 ou C++20.
- **Na Unreal:** a edição que a versão da engine pede. Ela já configura isso.

> [!nao] "Saiu" não é "funciona"
>
> Uma edição publicada demora a chegar inteira aos compiladores. Antes de apostar em uma novidade, procure por ela na tabela de suporte do site cppreference.

> [!atencao] Material antigo
>
> Se um tutorial usa `new` e `delete` a cada linha, `char*` para texto ou `NULL`, ele ensina o C++ de antes de 2011. Serve para ler código velho, não para escrever código novo.
