> [!definicao]
>
> Um **console** é um computador fechado: o fabricante decide quem programa para ele, com quais ferramentas e quais jogos podem ser vendidos. O C++ é o mesmo. Mudam o **acesso**, as **regras** e o **hardware**, igual em milhões de casas.

> [!analogia] O quiosque no shopping
>
> Na feira da praça, seu Tião chega, arma a barraca e vende. No shopping é diferente. Há um **contrato**, um horário, um modelo de letreiro e um fiscal que olha o extintor antes da abertura. O quiosque tem **doze metros**, nem um a mais. Em troca, passa muita gente, e todo mundo já confia no lugar.

```animacao
quiosque-no-shopping-cpp
```

## O caminho até o aparelho

| Fabricante | Programa para desenvolvedores |
| --- | --- |
| Microsoft | ID@Xbox |
| Sony | PlayStation Partners |
| Nintendo | Nintendo Developer Portal |

O roteiro é parecido nos três:

**Da ideia ao console**

```fluxo
Cadastro | A empresa ou a pessoa se apresenta e mostra o projeto
Sigilo | Um contrato proíbe contar detalhes do aparelho e das ferramentas
Kit | Acesso às bibliotecas e ao aparelho de desenvolvimento
Desenvolvimento | Compilar no computador, enviar e depurar no kit
Certificação | O fabricante testa o jogo contra uma lista de regras
Loja | Data, preço e página combinados com ele
```

Regras, custos e prazos mudam, e são diferentes para cada país. Consulte a página oficial de cada programa. Na documentação da Microsoft, por exemplo, a entrada no ID@Xbox não é cobrada, o projeto precisa ser aprovado, e dá para começar sem o kit.

Por causa do sigilo, você não vai achar tutoriais públicos com o código de um console. Este artigo também fica no que é público.

## As peças que mudam no código

| Assunto | No computador | No console |
| --- | --- | --- |
| Gráficos | Direct3D 12, Vulkan, OpenGL | Uma API do fabricante ou uma variação própria |
| Arquivos | Caminhos e pastas | Áreas de save pedidas por função |
| Usuário | Um, o da conta | Vários, e podem trocar de controle no meio |
| Sair do jogo | Um botão no menu | O sistema suspende e volta quando quiser |
| Código gerado na hora | Permitido | Costuma ser proibido |
| Bibliotecas | Qualquer uma | Só as que têm versão para ele |

A penúltima linha surpreende: linguagens de script que geram código de máquina durante o jogo (*JIT*) podem não funcionar. O Lua comum, que interpreta, funciona.

Quem usou raylib, SDL ou uma engine encontra parte do trabalho feita. A SDL, por exemplo, tem versões para consoles, entregues em separado a quem prova que tem o contrato.

## A prova

Cada fabricante tem uma lista de exigências, com nomes como TRC, XR ou Lotcheck. O conteúdo exato é sigiloso. O espírito é público, e vale para qualquer jogo bem-feito:

- não travar, mesmo depois de horas ligado;
- avisar quando o controle desconecta, e pausar;
- nunca perder o save, nem com o aparelho desligado no meio da gravação;
- usar os nomes e desenhos **certos** para cada botão;
- não mostrar tela parada por muito tempo sem sinal de que está carregando;
- aguentar a suspensão em qualquer ponto.

Reprovar é comum e custa tempo: corrige-se e entra-se na fila de novo. Deixe semanas para isso no calendário.

## A memória não cresce

Um computador com pouca memória usa o disco e fica lento. No console, o pedido é **recusado**. Por isso cada área do jogo recebe um orçamento, conferido desde o começo. O [pmr](/conceitos/pmr-alocadores-da-biblioteca-padrao-em-cpp) deixa treinar isso em casa:

```cpp orcamento.cpp
#include <cstddef>
#include <memory_resource>
#include <new>
#include <print>
#include <vector>

struct Inimigo { float x, y, vida, tempo; };                    // 16 bytes

int main() {
  alignas(std::max_align_t) static std::byte area[64 * 1024];   // 64 KB para a fase, e acabou
  std::pmr::monotonic_buffer_resource fase(area, sizeof area, std::pmr::null_memory_resource());

  for (std::size_t quantos : {1000, 2000, 2000}) {
    try {
      std::pmr::vector<Inimigo> grupo(quantos, &fase);
      std::println("{} inimigos: {} bytes, coube", quantos, quantos * sizeof(Inimigo));
    } catch (const std::bad_alloc&) {
      std::println("{} inimigos: estourou o orçamento da fase", quantos);
    }
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra orcamento.cpp -o orcamento && ./orcamento
```

```text saída
1000 inimigos: 16000 bytes, coube
2000 inimigos: 32000 bytes, coube
2000 inimigos: estourou o orçamento da fase
```

O `null_memory_resource` é o truque: quando a área acaba, ele **não** busca mais em outro lugar. O erro aparece na sua mesa, no dia em que alguém passou do limite, e não na véspera da entrega.

## Preparar-se sem contrato

Você pode chegar pronto. Jogue com controle do começo ao fim, sem encostar no mouse. Guarde tudo o que é do sistema na [camada de plataforma](/conceitos/camada-de-abstracao-de-plataforma). Fixe o [orçamento de tempo por quadro](/conceitos/orcamento-de-tempo-por-quadro-em-cpp). E salve de um jeito que aguente a tomada puxada, como em [Salvar sem corromper](/conceitos/salvar-sem-corromper-em-jogos).

Muitos estúdios pequenos lançam primeiro no computador e contratam uma empresa especializada para levar o jogo aos consoles. Um código organizado barateia esse serviço.

> [!atencao] O jogo só no teclado
>
> Menus que só funcionam com o mouse, textos pequenos e "aperte Enter" espalhado pelo código. Cada um parece um detalhe, e juntos viram meses de retrabalho. Jogue com o controle, do sofá, desde o primeiro protótipo.
