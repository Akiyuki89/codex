> [!definicao]
>
> Quando uma função falha no meio, o que sobra? As **garantias de segurança** são três respostas que ela pode prometer: **básica** (o objeto continua utilizável), **forte** (é como se nada tivesse acontecido) e **sem falhas** (isso nunca dá errado).

> [!analogia] A ponte nova ao lado da velha
>
> A prefeitura precisa trocar a ponte do rio. Pode **derrubar a velha e depois construir**: se o cimento acabar no meio, a cidade fica partida em dois. Ou pode **construir a nova ao lado** e, com ela pronta, virar as placas da estrada. Se algo falhar na obra, o povo nem percebe: continua passando pela velha.

```animacao
ponte-nova-ao-lado-cpp
```

## Derrubar antes

Trocar o equipamento do robô tem dois passos, e o segundo pode falhar:

```cpp derruba.cpp
#include <print>
#include <stdexcept>
#include <string>
#include <vector>

std::string fabricar(const std::string& nome) {
  if (nome == "jato") throw std::runtime_error("faltou peça para o jato");
  return nome;
}

struct Robo {
  std::vector<std::string> equipamento{"roda", "antena"};

  void trocar(const std::vector<std::string>& pedido) {
    equipamento.clear();
    for (const auto& nome : pedido) equipamento.push_back(fabricar(nome));
  }
};

int main() {
  Robo faisca;
  try {
    faisca.trocar({"perna", "jato", "lanterna"});
  } catch (const std::exception& e) {
    std::println("falhou: {}", e.what());
  }
  std::println("ficou com {}", faisca.equipamento);
}
```

```bash
g++ -std=c++23 -Wall -Wextra derruba.cpp -o derruba && ./derruba
```

```text saída
falhou: faltou peça para o jato
ficou com ["perna"]
```

Perdeu as rodas, perdeu a antena e ganhou uma perna. Nada vazou e a lista é válida: esta é a garantia **básica**. Mas ninguém pediu um robô de uma perna só.

## Construir ao lado

```cpp aolado.cpp
#include <print>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

std::string fabricar(const std::string& nome) {
  if (nome == "jato") throw std::runtime_error("faltou peça para o jato");
  return nome;
}

struct Robo {
  std::vector<std::string> equipamento{"roda", "antena"};

  void trocar(const std::vector<std::string>& pedido) {
    std::vector<std::string> novo;
    for (const auto& nome : pedido) novo.push_back(fabricar(nome));
    std::swap(equipamento, novo);
  }
};

int main() {
  Robo faisca;
  for (const auto& pedido : {std::vector<std::string>{"perna", "jato"},
                             std::vector<std::string>{"perna", "lanterna"}}) {
    try {
      faisca.trocar(pedido);
    } catch (const std::exception& e) {
      std::println("falhou: {}", e.what());
    }
    std::println("ficou com {}", faisca.equipamento);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra aolado.cpp -o aolado && ./aolado
```

```text saída
falhou: faltou peça para o jato
ficou com ["roda", "antena"]
ficou com ["perna", "lanterna"]
```

O que pode falhar acontece em `novo`, uma variável local. Só quando tudo está pronto vem o `std::swap`, que troca os donos das listas e **não falha**. É a garantia **forte**.

**A receita da garantia forte**

```fluxo
Prepare ao lado | Todo passo que pode lançar usa variáveis locais
Troque no fim | swap ou movimentação, que não lançam
Limpe depois | O valor antigo morre com a variável local
```

## As três, lado a lado

| Garantia | Se falhar | Exemplo |
| --- | --- | --- |
| Sem falhas | Não falha | `swap`, destrutores, mover um `std::vector` |
| Forte | Tudo como antes | `push_back` no fim de um `std::vector`, na maioria dos tipos |
| Básica | Válido, mas mudado | Inserir vários itens no meio de um `std::vector` |
| Nenhuma | Pode vazar ou quebrar | `new` e `delete` à mão, com um `throw` entre eles |

A última não é uma garantia: é um defeito.

## A básica vem com o RAII

O defeito clássico:

```text sem dono
Som* s = new Som("explosao.wav");
preparar(s);          // se isto lançar, ninguém apaga o som
delete s;
```

Com um [unique_ptr](/conceitos/unique-ptr-em-cpp), não há o que lembrar. Se `preparar` lançar, o destrutor do ponteiro roda na subida. Quando cada recurso tem um dono, você ganha a garantia básica sem escrever um único `try`.

## Precisa sempre da forte?

Não. Ela custa uma cópia, e copiar o mundo inteiro para mudar uma porta é demais.

```ramos
Que garantia dar?
Destrutor, swap e movimentação -> Sem falhas, sempre
Trocar a configuração, carregar um jogo salvo -> Forte. Um estado pela metade estraga a partida
Atualizar um inimigo em um quadro -> A básica resolve
Gravar em um arquivo -> Forte: grave em outro nome e renomeie no fim
```

O último caso é a mesma ponte, com arquivos. O jogo grava em `salvo.tmp` e só depois renomeia para `salvo.dat`. Se a luz cair no meio, o antigo está lá. Ele aparece na [Prática: placar de recordes](/conceitos/pratica-placar-de-recordes-em-arquivo-em-cpp).

> [!nao] Vale também sem exceções
>
> Trocar `throw` por `return false` não muda o problema. Se a função sai no meio, o objeto fica em algum estado. Preparar ao lado e trocar no fim serve do mesmo jeito.

> [!atencao] Dois objetos, duas trocas
>
> Garantia forte vale para **um** objeto. Tirar moedas da mochila e pôr o item são duas mudanças: se a segunda falha, as moedas já foram. Faça primeiro o que pode falhar (criar o item) e por último o que não pode (descontar).
