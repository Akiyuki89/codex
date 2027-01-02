> [!definicao]
>
> O **Steam Deck** é um videogame de mão da Valve que usa Linux. O **Proton** é o programa que permite abrir nele um jogo feito para Windows: ele fornece as funções do Windows que o jogo chama, só que escritas para Linux.

> [!analogia] O fone de tradução da palestra
>
> O palestrante fala em japonês, sem parar e sem saber quem está na plateia. Na cabine, alguém **traduz na hora**. Você ouve em português pelo fone. O palestrante não mudou nada. Se ele usar uma gíria que o tradutor desconhece, naquele trecho você fica sem entender.

```animacao
fone-de-traducao-cpp
```

## O que o Proton faz

O Proton não imita um computador inteiro. O processador é do mesmo tipo, e as contas do jogo rodam direto. O que ele troca são as **chamadas ao sistema**:

| O jogo pede | Quem atende |
| --- | --- |
| Janela, arquivos, threads do Windows | Wine, a base do Proton |
| Direct3D 9, 10 e 11 | DXVK, que traduz para Vulkan |
| Direct3D 12 | VKD3D-Proton, que também traduz para Vulkan |

Na primeira vez, os shaders são traduzidos, e isso pode dar travadinhas. A Steam baixa muitos deles prontos para amenizar.

## Três caminhos

| Entrega | A favor | Contra |
| --- | --- | --- |
| Só Windows, com Proton | Uma versão para manter | Depende da tradução |
| Linux própria | Controle total, sem tradução | Mais uma versão para testar sempre |
| As duas | A Valve testa a de Linux primeiro e fica com a que for melhor | O dobro de trabalho |

Para uma equipe pequena, a primeira opção costuma ser suficiente. Uma versão Linux abandonada é pior do que nenhuma.

Quem fizer a versão Linux deve montá-la no **Steam Linux Runtime**, um conjunto fixo de bibliotecas que a Steam leva junto. Assim o jogo não depende da distribuição de cada pessoa. A Valve recomenda a versão 3.0, apelidada *sniper*, para jogos novos.

## O que a Valve confere

O resultado aparece na loja: **Verificado**, **Jogável** (funciona, com algum ajuste da pessoa), **Não compatível** ou **Desconhecido** (ainda sem teste). Estes são os pontos da documentação em janeiro de 2027:

| Ponto | Exigência |
| --- | --- |
| Controle | Todo o conteúdo alcançável com a configuração padrão do controle |
| Desenhos dos botões | Os do controle em uso, nunca os do teclado |
| Digitar | Se pedir um nome, o teclado da tela tem de abrir |
| Resolução | Uma que o aparelho aceite; a preferida é 1280 por 800 |
| Texto | Nenhuma letra com menos de 9 pixels de altura; o recomendado é 12 |
| Desempenho | 30 quadros por segundo na configuração padrão |
| Avisos | Nada de "seu sistema não é compatível" |

Sobre proteção contra trapaça: Easy Anti-Cheat e BattlEye funcionam no Proton, mas **alguém do estúdio precisa ligar** essa opção. Proteções que entram no núcleo do sistema não funcionam.

## Conferir o texto antes deles

Um menu desenhado para uma tela de 1080 linhas encolhe no Deck. A conta é uma regra de três, e pode virar teste:

```cpp textos.cpp
#include <algorithm>
#include <print>

struct Texto { const char* nome; float altura; };              // altura da letra, em 1920 x 1080

int main() {
  const Texto textos[] = {{"título", 64}, {"diálogo", 24}, {"legenda do item", 16}, {"créditos", 12}};
  const float escala = std::min(1280.0f / 1920, 800.0f / 1080);  // cabe inteiro, sem esticar
  std::println("escala: {:.3f}", escala);
  for (auto& t : textos) {
    const float final = t.altura * escala;
    const char* nota = final < 9 ? "REPROVA" : final < 12 ? "passa, mas é pequeno" : "bom";
    std::println("{:<16} {:>4.1f} px  {}", t.nome, final, nota);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra textos.cpp -o textos && ./textos
```

```text saída
escala: 0.667
título           42.7 px  bom
diálogo          16.0 px  bom
legenda do item  10.7 px  passa, mas é pequeno
créditos          8.0 px  REPROVA
```

A legenda do item passa pela regra e ainda assim cansa a vista. A saída não é aumentar tudo no desenho original: é oferecer uma **opção de tamanho de texto**, que ajuda também quem joga na TV, longe da tela.

## Testar sem o aparelho

Você não tem um Deck? Dá para cobrir boa parte:

1. Rode o jogo em uma janela de 1280 por 800.
2. Jogue só com um controle, do menu à última fase.
3. Em um computador com Linux, instale a versão Windows pela Steam e force o Proton nas propriedades do jogo.
4. Veja o [orçamento por quadro](/conceitos/orcamento-de-tempo-por-quadro-em-cpp): o Deck tem bem menos placa de vídeo que um computador de mesa.

Esses passos pedem a Steam e uma conta. Não foram executados para este artigo.

> [!nao] E a bateria?
>
> Um jogo de mão que pinta 60 quadros cheios descarrega rápido. Ofereça um limite de 30 ou 40 quadros e uma opção gráfica mais leve. O raciocínio é o mesmo de [Celulares](/conceitos/celulares-toque-bateria-e-memoria).

> [!atencao] O lançador no meio do caminho
>
> Uma janelinha que abre antes do jogo, feita para mouse, com um botão minúsculo de "Jogar". No sofá ou no Deck, ela vira uma parede. Se não der para tirar, faça com que o controle também mande nela.
