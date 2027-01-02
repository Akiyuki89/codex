> [!definicao]
>
> Quase todo defeito de memória em C++ é um de **cinco**: vazar, usar depois de liberar, liberar duas vezes, passar da borda ou ler algo sem valor. Reconhecer o **sintoma** já diz onde procurar.

> [!analogia] O hotel
>
> No hotel, você recebe a chave do 20. **Vazamento**: foi embora sem fazer a saída, e a conta do quarto corre para sempre. **Uso após liberar**: fez a saída, guardou uma cópia da chave e voltou à noite; já há outro hóspede. **Dupla liberação**: fez a saída duas vezes, e a segunda expulsou o novo hóspede. **Estouro**: abriu o armário do 21, porque a parede era fina.

```animacao
hotel-da-memoria-cpp
```

## Quadro geral

| Erro | Sintoma | Onde procurar |
| --- | --- | --- |
| Vazamento | A memória cresce com o tempo; cai depois de horas | `new` sem `delete`, ciclos de `shared_ptr`, listas que nunca são limpas |
| Uso após liberar | Valores absurdos, queda em lugar que não tem nada a ver | Endereços guardados por tempo demais |
| Dupla liberação | Queda ao fechar o programa ou ao trocar de fase | Cópia de uma classe com ponteiro dono |
| Estouro | Uma variável vizinha muda sozinha | Índices, `<=` no lugar de `<` |
| Sem valor inicial | Muda a cada execução | Variáveis e campos sem `=` |

## Um programa para cada erro

A palavra escrita depois do nome do programa escolhe qual erro cometer:

```cpp hotel.cpp
#include <print>
#include <string>

struct Quarto {
  int hospedes[4] = {1, 2, 3, 4};
};

int main(int, char* textos[]) {
  std::string qual = textos[1];
  Quarto* q = new Quarto;

  if (qual == "vazar") {
    q = nullptr;
  } else if (qual == "voltar") {
    delete q;
    std::println("{}", q->hospedes[0]);
  } else if (qual == "duas") {
    delete q;
    delete q;
  } else if (qual == "vizinho") {
    int i = 4;
    std::println("{}", q->hospedes[i]);
    delete q;
  }
}
```

```bash
g++ -std=c++23 -g -fsanitize=address hotel.cpp -o hotel
for erro in vazar voltar duas vizinho; do
  echo "== $erro"
  ./hotel $erro
done
```

```text saída
== vazar
ERROR: LeakSanitizer: detected memory leaks
Direct leak of 16 byte(s) in 1 object(s) allocated from:
in main hotel.cpp:10
== voltar
ERROR: AddressSanitizer: heap-use-after-free on address 0x…
in main hotel.cpp:16
in main hotel.cpp:15
== duas
ERROR: AddressSanitizer: attempting double-free on 0x… in thread T0:
in main hotel.cpp:19
in main hotel.cpp:18
== vizinho
ERROR: AddressSanitizer: heap-buffer-overflow on address 0x…
in main hotel.cpp:22
in main hotel.cpp:10
```

Cada relatório verdadeiro tem dezenas de linhas. Aqui ficaram o **nome** do erro e as primeiras linhas do **seu** arquivo:

- `vazar`: 16 bytes perdidos, criados na linha 10.
- `voltar`: uso depois de liberar. A primeira linha diz **onde usou**; a outra, onde foi liberado.
- `duas`: *double-free*, com as duas linhas culpadas.
- `vizinho`: passou da borda do pedaço.

## O vazamento que o verificador não vê

```text memória viva, e inútil
std::vector<std::string> registro;

void atualizar() {
  registro.push_back("quadro atualizado");
}
```

Tecnicamente nada vazou: a lista tem dono e será devolvida no fim. Só que ela ganha 60 textos por segundo e ninguém os lê. Nenhuma ferramenta reclama, porque não sabe que aquilo é lixo. Acompanhe o **tamanho** das suas listas durante uma partida longa.

## Por que o sintoma aparece longe

**A viagem de um estouro**

```fluxo
Quadro 100 | Uma bala escreve fora da lista
Quadro 101 a 900 | O byte estragado era de um inimigo. Ninguém percebe
Quadro 901 | O inimigo é usado, e o programa cai
Você | Procura o erro no código do inimigo
```

Por isso vale tanto uma ferramenta que grita **no quadro 100**. É o assunto de [AddressSanitizer e Valgrind](/conceitos/addresssanitizer-e-valgrind-em-cpp).

## O remédio para cada um

| Erro | Troque por |
| --- | --- |
| Vazamento | `std::unique_ptr`, `std::vector`; `weak_ptr` nos ciclos |
| Uso após liberar | Referências curtas; números de identificação no lugar de endereços |
| Dupla liberação | [Regra do zero](/conceitos/regra-dos-zero-tres-e-cinco-em-cpp) |
| Estouro | `for` com dois-pontos, `.at()`, `std::span` |
| Sem valor inicial | `int vida = 0;`, sempre, inclusive nos campos |

Repare no padrão: o conserto quase nunca é "prestar mais atenção". É usar um tipo que **não deixa** errar.

> [!nao] Também é falha de segurança
>
> Uso após liberar e estouro estão entre as falhas de segurança mais exploradas em programas feitos em C e C++. Em um jogo em rede, uma mensagem montada com má intenção pode aproveitar um estouro para tomar conta da máquina de quem joga. Conferir o tamanho de tudo o que chega de fora é obrigatório.

> [!atencao] "Sumiu quando pus um println"
>
> Erros de memória mudam de comportamento quando qualquer linha muda, porque os objetos trocam de lugar. Se um defeito some ao acrescentar uma linha que não tem nada a ver, ele **não** foi consertado. Ligue o sanitizer.
