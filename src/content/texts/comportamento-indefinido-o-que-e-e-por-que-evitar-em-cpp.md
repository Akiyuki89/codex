> [!definicao]
>
> **Comportamento indefinido** (em inglês *undefined behavior*, ou **UB**) é o que acontece quando o programa faz algo que as regras do C++ proíbem sem exigir aviso. A partir daí, a linguagem **não promete nada**: nem erro, nem resultado, nem que o resto do programa continue certo.

> [!analogia] O lago congelado
>
> A placa na beira do lago diz "**não ande sobre o gelo**". Ontem um vizinho atravessou e chegou do outro lado. Isso não prova que o gelo é firme: prova que **ontem aguentou**. Hoje faz mais sol, ou você está com uma mochila. O gelo não avisa antes, e o lugar onde ele rompe nem sempre é onde você pisou errado.

```animacao
lago-congelado-cpp
```

## O mesmo código, duas respostas

Esta função pergunta se `x + 1` é maior que `x`. Ela recebe o maior `int` que existe:

```cpp gelo.cpp
#include <limits>
#include <print>

bool sobe(int x) {
  int proximo = x + 1;
  return proximo > x;
}

int main() {
  int maximo = std::numeric_limits<int>::max();
  std::println("{}", sobe(maximo));
}
```

```bash
g++ -std=c++23 -Wall -Wextra -O0 gelo.cpp -o gelo && ./gelo
g++ -std=c++23 -Wall -Wextra -O2 gelo.cpp -o gelo && ./gelo
```

```text saída
false
true
```

Sem otimização (`-O0`), a soma deu a volta e a resposta foi `false`. Com otimização (`-O2`), foi `true`. Nenhum aviso. Quem está certo? **Nenhum dos dois**: estourar um `int` é proibido, então não existe resposta certa.

O que aconteceu na segunda vez: o compilador raciocinou assim.

**A lógica do compilador**

```fluxo
Estourar é proibido | Então vou supor que não acontece
Sem estouro, x + 1 é sempre maior | Não preciso fazer a conta
Troco a função por "verdadeiro" | Fica mais rápido
```

Por isso a frase "mas funcionava no modo de teste!" é tão comum. O jogo que vai para as pessoas é compilado com otimização.

## Os casos que você vai encontrar

| O que foi feito | Onde se explica |
| --- | --- |
| Ler uma variável sem valor | [Variáveis e tipos](/conceitos/variaveis-e-tipos-fundamentais-em-cpp) |
| Estourar um `int` | [Inteiros e estouro](/conceitos/inteiros-tamanhos-e-estouro-em-cpp) |
| Dividir um inteiro por zero | [Operadores](/conceitos/operadores-e-conversoes-em-cpp) |
| Passar do fim de um array ou de uma lista com `[ ]` | [Arrays no estilo C](/conceitos/arrays-no-estilo-c-e-por-que-evitar-em-cpp) |
| Seguir um ponteiro nulo | [nullptr e ponteiro pendurado](/conceitos/nullptr-e-ponteiro-pendurado-em-cpp) |
| Usar algo depois de destruído | [Erros clássicos](/conceitos/erros-classicos-vazamento-uso-apos-liberar-em-cpp) |
| Função que devia devolver um valor e não devolve | [Funções](/conceitos/funcoes-parametros-e-retorno-em-cpp) |
| Duas threads mexendo no mesmo dado sem combinar | Módulo de concorrência |

## Por que a linguagem permite isso

Conferir cada soma e cada acesso custa tempo. O C++ escolheu **não pagar** essa conta por você e entregar a responsabilidade junto com a velocidade. Java e C#, por exemplo, escolheram conferir os limites de um array sempre.

Não confunda com dois parentes mais mansos:

| Nome | O que é | Exemplo |
| --- | --- | --- |
| Definido pela implementação | Cada compilador escolhe e documenta | Quantos bytes tem um `long` |
| Não especificado | Há opções, e qualquer uma vale | A ordem em que os argumentos de uma função são calculados |
| **Indefinido** | Vale tudo, inclusive estragar outra parte | Os da tabela acima |

## As três redes de proteção

1. **Avisos.** `-Wall -Wextra`, sempre. Pegam parte dos casos sem rodar.
2. **Sanitizers.** O programa ganha vigias que conferem enquanto ele roda. Fica mais lento, e diz a linha:

```bash
g++ -std=c++23 -g -fsanitize=address,undefined gelo.cpp -o gelo && ./gelo
```

```text saída
gelo.cpp:5:7: runtime error: signed integer overflow: 2147483647 + 1 cannot be represented in type 'int'
false
```

3. **Ferramentas que conferem.** `.at()` no lugar de `[ ]` enquanto aprende, `std::vector` no lugar de arrays, [RAII](/conceitos/raii-em-cpp) no lugar de `new` e `delete`.

Uma boa rotina: rodar o jogo e os testes **com** sanitizers todo dia, e entregar **sem** eles.

> [!nao] O C++26 mexe nisso
>
> A edição nova, com publicação oficial pendente em janeiro de 2027, muda o caso das variáveis sem valor. Ler uma delas continua sendo erro, mas deixa de dar permissão para "qualquer coisa": passa a ser um comportamento **errôneo**, com valor definido pelo compilador e que as ferramentas podem denunciar.

> [!atencao] "Funcionou aqui" não é prova
>
> Um programa com comportamento indefinido pode passar em todos os seus testes e falhar na máquina de outra pessoa, ou depois de trocar uma linha em outro arquivo. A pergunta certa não é "funcionou?". É "as regras permitem?".
