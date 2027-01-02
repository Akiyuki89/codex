> [!definicao]
>
> Há três momentos em que algo dá errado: ao **compilar**, ao **ligar** as partes e ao **rodar**. A mensagem muda conforme o momento. Aqui estão as mais comuns, **geradas de verdade** pelo GCC 15.

> [!analogia] Três balcões
>
> No primeiro, conferem a **escrita** do pedido. No segundo, procuram as **peças** no estoque. No terceiro, o brinquedo já está na mão da criança, e **quebra**. Saber em que balcão você parou é metade da resposta.

## Ao compilar

Da sexta linha em diante, cada uma tem um erro de propósito:

```cpp erros.cpp
#include <string>
#include <vector>
struct Peca { int id; void girar(); private: int segredo; };
int main() {
    int a = 5;
    int b = total;
    std::string s = 42;
    Peca p; p.virar();
    p.segredo = 1;
    const int c = 1; c = 2;
    std::vector<int> v = {1, 2}; v.push(3);
    strng t;
    int* q = a;
    p.girar(7);
}
```

```text o que o compilador diz
linha 6  ‘total’ was not declared in this scope
linha 7  conversion from ‘int’ to non-scalar type ‘std::string’ {aka ‘std::__cxx11::basic_string<char>’} requested
linha 8  ‘struct Peca’ has no member named ‘virar’; did you mean ‘girar’?
linha 9  ‘int Peca::segredo’ is private within this context
linha 10  assignment of read-only variable ‘c’
linha 11  ‘class std::vector<int>’ has no member named ‘push’
linha 12  ‘strng’ was not declared in this scope
linha 13  invalid conversion from ‘int’ to ‘int*’ [-fpermissive]
linha 14  no matching function for call to ‘Peca::girar(int)’
```

| Mensagem | Em português | Faça |
| --- | --- | --- |
| `expected ';' before` | Falta algo **antes** daqui | Olhe o fim da linha anterior |
| `was not declared in this scope` | Não conheço esse nome | Digitação, `#include`, ou nasceu em outro bloco |
| `does not name a type` | Não conheço esse **tipo** | `#include`, `std::`, ou a ordem dos arquivos |
| `has no member named` | O tipo não tem isso | Veja o nome certo na documentação |
| `is private within this context` | Está fechado | Use um método público |
| `assignment of read-only` | É `const` | Não era para mudar |
| `invalid conversion from` | Os tipos não batem | `&`, `*`, ou uma conversão explícita |
| `no matching function for call` | Nenhuma versão aceita isso | Compare número e tipo dos argumentos |
| `conversion from … requested` | Não sei transformar | `std::to_string`, um construtor |
| `incomplete type` | Só vi o **nome** da classe | Inclua o `.hpp` dela |

## Um erro de template com 80 linhas

Procure, de cima para baixo, a linha `required from here`: ela aponta o **seu** código. O resto é a biblioteca contando como chegou ali.

## Ao ligar

```cpp um.cpp
int dobro(int);
void tela();
int vidas = 3;
int main() { tela(); return dobro(vidas); }
```

```cpp dois.cpp
int vidas = 3;
int dobro(double x) { return int(x * 2); }
```

```text g++ um.cpp dois.cpp
ld.bfd: (objeto):(.data+0x0): multiple definition of `vidas'; (objeto):(.data+0x0): first defined here
ld.bfd: (objeto): in function `main':
um.cpp:(.text+0x9): undefined reference to `tela()'
ld.bfd: um.cpp:(.text+0x16): undefined reference to `dobro(int)'
collect2: error: ld returned 1 exit status
```

| Mensagem | Quer dizer | Faça |
| --- | --- | --- |
| `undefined reference to` | Prometeram a função, e ninguém a escreveu | Pôr o `.cpp` na compilação, conferir os **tipos**, ligar a biblioteca com `-l` |
| `multiple definition of` | Dois arquivos criaram a mesma coisa | No `.hpp`, só declare. Ou use `inline` |
| `cannot find -lraylib` | A biblioteca não está onde procurei | `-L pasta`, ou instalar |
| `undefined reference to vtable` | Um método virtual sem corpo | Escreva, ou ponha `= 0` |
| `undefined reference to main` | Não há `main` | Faltou o arquivo principal |

Repare no `dobro`: ele existe, só que recebe `double`. Para o linker, é **outra** função.

A ordem importa no GCC: `g++ jogo.cpp -lraylib`, com a biblioteca **depois** de quem a usa.

## Ao rodar

```cpp cai.cpp
#include <vector>
int main() { std::vector<int> v(3); int i = 3; return v.data()[i]; }
```

```text com -fsanitize=address -g
ERROR: AddressSanitizer: heap-buffer-overflow on address 0x… at pc 0x… bp 0x… sp 0x…
READ of size 4 at 0x… thread T0
    #0 em main cai.cpp:2
0x… is located 0 bytes after 12-byte region [0x…,0x…)
```

| Sintoma | Quase sempre é |
| --- | --- |
| `Segmentation fault` | Ponteiro nulo, pendurado, ou posição fora |
| `double free` | Dois donos |
| `Aborted`, `terminate called` | Uma exceção que ninguém pegou |
| Valores absurdos | Variável sem valor inicial |
| Só cai na versão final | Comportamento indefinido, que o `-O2` revelou |
| Só cai às vezes | Duas threads, ou memória suja |

## Os avisos já sabiam

Compile sempre com `-Wall -Wextra`. Metade dos problemas da última tabela aparece **como aviso**, antes de rodar.

> [!atencao] Não conserte o vigésimo
>
> Um `;` esquecido gera vinte erros falsos depois dele. Conserte o **primeiro**, compile, e veja quantos sobraram.
