> [!definicao]
>
> O **primeiro programa** de todo mundo mostra uma frase na tela. Ele é pequeno de propósito: serve para provar que o compilador funciona e para conhecer as quatro peças que aparecem em todo programa de C++.

> [!analogia] O botão verde
>
> Toda máquina da oficina do seu Tião tem muitos botões, mas só **um botão verde**. Quem chega para trabalhar não pergunta por onde começar: aperta o verde, e dali em diante uma engrenagem puxa a outra. No C++ o botão verde tem nome: **`main`**.

```animacao
o-botao-verde-cpp
```

## O programa

Crie um arquivo chamado `ola.cpp` e escreva:

```cpp ola.cpp
#include <print>

int main() {
  std::println("Olá! Eu sou a Faísca.");
  std::println("Tenho {} rodas.", 4);
}
```

Agora peça a tradução e depois rode:

```bash
g++ -std=c++23 -Wall -Wextra ola.cpp -o ola
./ola
```

```text saída
Olá! Eu sou a Faísca.
Tenho 4 rodas.
```

No Windows, o segundo comando é `.\ola.exe`.

## Linha por linha

| Trecho | O que quer dizer |
| --- | --- |
| `#include <print>` | "Traga a caixa de ferramentas de escrever na tela" |
| `int main()` | O botão verde. `int` avisa que ela devolve um número inteiro |
| `{` e `}` | Começo e fim do que a `main` faz |
| `std::println(...)` | Escreve uma linha e pula para a próxima |
| `"..."` | Um texto. As aspas não aparecem na tela |
| `{}` | Um buraco no texto, preenchido pelo valor que vem depois da vírgula |
| `;` | Fim da ordem, como o ponto final de uma frase |

O `std::` é o sobrenome das ferramentas que vêm com a linguagem. Ele quer dizer "da biblioteca padrão".

## O comando, pedaço por pedaço

| Pedaço | O que pede |
| --- | --- |
| `g++` | Chama o compilador |
| `-std=c++23` | Usa as regras de 2023 |
| `-Wall -Wextra` | Avisa quando algo parecer estranho |
| `ola.cpp` | O texto de entrada |
| `-o ola` | O nome do programa que vai sair |

## Mudou o texto? Compile de novo

Troque `4` por `6`, salve e rode `./ola` sem compilar. Ainda aparece 4. O arquivo `ola` é uma **foto traduzida** do texto naquela hora. Para a mudança valer, repita o `g++`.

Um jeito de não esquecer é juntar os dois comandos:

```text em uma linha só
g++ -std=c++23 -Wall -Wextra ola.cpp -o ola && ./ola
```

O `&&` significa "só faça o segundo se o primeiro deu certo".

## O número que ninguém vê

Ao terminar, a `main` entrega um número ao sistema. Zero é "tudo certo"; qualquer outro é "algo falhou". Se você não escreve nada, ela entrega zero. Dá para escolher e dá para ver:

```cpp falhou.cpp
#include <print>

int main() {
  std::println("Não achei a bateria.");
  return 3;
}
```

```bash
g++ -std=c++23 falhou.cpp -o falhou
./falhou
echo "O programa devolveu $?"
```

```text saída
Não achei a bateria.
O programa devolveu 3
```

Outros programas usam esse número para decidir se continuam. É assim que uma ferramenta de testes sabe que algo quebrou.

> [!nao] E o std::cout dos outros tutoriais?
>
> É o jeito mais antigo de escrever na tela e continua funcionando. O `std::println` chegou no C++23 e é mais curto. Os dois estão em [Entrada e saída](/conceitos/entrada-e-saida-com-iostream-e-print-em-cpp).

> [!atencao] Três tropeços de primeiro dia
>
> Esquecer o `;` no fim da ordem. Escrever `Main` com letra maiúscula: para o C++ é outro nome. E salvar o arquivo como `ola.cpp.txt`, coisa que o Bloco de Notas do Windows faz sem avisar.
