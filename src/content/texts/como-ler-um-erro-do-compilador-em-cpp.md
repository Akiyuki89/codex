> [!definicao]
>
> Um **erro de compilação** é o compilador dizendo "não entendi esta parte, então não vou entregar o programa". A mensagem vem em inglês e parece assustadora, mas tem sempre o mesmo formato. Aprender a lê-la economiza mais tempo do que qualquer atalho de editor.

> [!analogia] O bilhete do conferente
>
> Na oficina há um conferente que lê cada pedido antes de mandar para a serra. Quando algo não bate, ele devolve o papel com um bilhete: **"Pedido 7, linha 4, terceira palavra: faltou a medida"**. Ele não está bravo. Está dizendo exatamente aonde você deve olhar.

```animacao
bilhete-do-conferente-cpp
```

## O formato

Falta um ponto e vírgula neste programa:

```cpp corrida.cpp
#include <print>

int main() {
  int baterias = 3
  std::println("{} baterias", baterias);
}
```

```bash
g++ -std=c++23 corrida.cpp -o corrida
```

```text saída
corrida.cpp: In function ‘int main()’:
corrida.cpp:5:3: error: expected ‘,’ or ‘;’ before ‘std’
    5 |   std::println("{} baterias", baterias);
      |   ^~~
```

Leia da esquerda para a direita:

| Pedaço | Significado |
| --- | --- |
| `corrida.cpp` | O arquivo |
| `5` | A linha |
| `3` | A coluna: a terceira letra da linha |
| `error` | É erro. Se fosse `warning`, seria só aviso |
| `expected ‘,’ or ‘;’ before ‘std’` | "Eu esperava uma vírgula ou um ponto e vírgula antes de `std`" |

Embaixo ele ainda copia a linha e põe um `^` no lugar exato.

## O lugar apontado nem sempre é o lugar do erro

Você viu o que aconteceu? O ponto e vírgula falta na linha **4**, e a mensagem aponta a linha **5**, que está perfeita. O compilador lê em ordem e só reclama quando a frase deixa de fazer sentido. Para ele, a ordem podia continuar na linha de baixo, até que apareceu um `std` sobrando.

Regra prática: se a linha apontada parece certa, **olhe a linha de cima**.

## Um erro puxa o outro

Aqui há **um** engano só: na hora de usar, o tipo `Robo` foi escrito `Rob`. Veja quantos erros aparecem:

```cpp cascata.cpp
#include <print>

struct Robo {
  int baterias = 0;
};

int main() {
  Rob faisca;
  faisca.baterias = 3;
  std::println("{}", faisca.baterias);
}
```

```bash
g++ -std=c++23 cascata.cpp -o cascata 2>&1 | grep error
```

```text saída
cascata.cpp:8:3: error: ‘Rob’ was not declared in this scope; did you mean ‘Robo’?
cascata.cpp:9:3: error: ‘faisca’ was not declared in this scope
```

O primeiro é o verdadeiro, e o compilador até sugere o conserto: *did you mean* quer dizer "você quis dizer". O segundo é consequência: como `Rob` não existe, a `faisca` não nasceu. Conserte o **primeiro** e compile de novo.

## As cinco mensagens mais comuns

| Mensagem | Tradução | Causa provável |
| --- | --- | --- |
| `expected ';'` | Esperava ponto e vírgula | Faltou `;` nessa linha ou na anterior |
| `'vida' was not declared in this scope` | Não conheço `vida` aqui | Nome digitado errado, criado depois ou dentro de outras chaves |
| `no matching function for call to` | Ninguém atende esse pedido | Quantidade ou tipo dos valores não combina |
| `cannot convert` ou `invalid conversion` | Não sei transformar um no outro | Texto onde cabia número, por exemplo |
| `undefined reference to` | Prometeram, e ninguém entregou | Função anunciada, mas nunca escrita, ou arquivo esquecido |

## O erro do outro programa

A última da tabela é diferente: quem reclama não é o compilador, é o **linker**, que junta as partes no fim. Repare que aparece o nome da função e não uma linha com `^`:

```cpp linker.cpp
void carregarFase();

int main() {
  carregarFase();
}
```

```bash
g++ -std=c++23 linker.cpp -o linker
```

```text saída
linker.o: in function `main':
linker.cpp:(.text+0x9): undefined reference to `carregarFase()'
collect2: error: ld returned 1 exit status
```

A primeira linha do programa prometeu que `carregarFase` existe. Ninguém a escreveu. O assunto continua em [A regra de uma definição](/conceitos/a-regra-de-uma-definicao-odr-e-o-linker-em-cpp).

## O roteiro

**Quando der erro**

```fluxo
Suba até o primeiro | Os de baixo podem ser consequência
Leia arquivo e linha | Vá até lá
Leia a linha de cima também | O engano pode estar antes
Mude uma coisa só | Assim você sabe o que resolveu
Compile de novo | E repita
```

> [!nao] Mensagens enormes
>
> Quando o erro envolve ferramentas prontas, como listas, a mensagem pode ter cem linhas. Procure a **primeira** que cita o **seu** arquivo: o resto é o caminho que o compilador percorreu por dentro da biblioteca.

> [!atencao] Não mude três coisas de uma vez
>
> Trocar várias linhas na esperança de acertar costuma esconder o erro e criar outro. Uma mudança, uma compilação.
