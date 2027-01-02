> [!definicao]
>
> O **documento de design** (*GDD*, de *game design document*) diz o que o jogo é, para quem é e quais são as regras. Ele existe para a equipe decidir junto e para ninguém esquecer a decisão. O melhor é curto, muda sempre e usa palavras que dá para **conferir**.

> [!analogia] O roteiro da festa junina
>
> A comissão escreve o que vai ter: **quadrilha às 19h, fogueira no canto de terra, três barracas**. "Comida gostosa" não ajuda quem vai às compras; "60 espigas de milho" ajuda. Choveu? Risca-se a fogueira e escreve-se por cima. No fim, o papel está todo rabiscado, e a festa aconteceu. Um roteiro encadernado e limpinho é sinal de que ninguém o leu.

```animacao
roteiro-da-festa-junina-cpp
```

## Uma página primeiro

```text faísca em uma página
FAÍSCA
Em uma frase:  um robozinho que junta baterias antes que a própria luz se apague.
Para quem:     quem gosta de plataforma e tem dez minutos.
Pilares:       1. o pulo é gostoso   2. a luz é vida   3. nunca é injusto
Laço:          explorar -> achar bateria -> ganhar luz -> ir mais longe no escuro
Tem:           12 fases, 3 inimigos, 1 chefe
Não tem:       combate, loja, modo para dois
Pronto quando: cinco pessoas de fora terminam a fase 3 sem ajuda
```

Duas linhas fazem mais trabalho que todas as outras:

- **Pilares** são os critérios de desempate. "Que tal um inimigo que surge do nada?" O pilar 3 responde que não.
- **Não tem** protege a equipe da própria empolgação. Cada item ali é uma conversa que não precisa acontecer de novo.

## O laço

O **laço principal** é o que a pessoa faz de novo e de novo. Se ele não é bom com quadrados cinza, fases e história não salvam. Por isso ele é a primeira coisa a [prototipar](/conceitos/prototipo-rapido-e-teste-com-jogadores).

Costuma haver três laços, um dentro do outro: o de **segundos** (pular, desviar), o de **minutos** (terminar o trecho) e o de **dias** (abrir fases, ver o final).

## Da frase ao código

Aqui o documento deixa de ser literatura. Cada frase desce quatro degraus:

| Frase | Regra | Dado | Teste |
| --- | --- | --- | --- |
| "O pulo é gostoso" | Sobe dois blocos, segurando | `altura = 2.2` | Alcança 2, não alcança 3 |
| "A luz é vida" | A luz cai com o tempo; bateria devolve | `gasto = 1.5`, `bateria = 20` | Dá para andar 13 s sem bateria |
| "Nunca é injusto" | Há sempre bateria a tempo | Distância máxima entre baterias | Nenhum trecho da fase passa dela |

Se uma frase não consegue descer, ela ainda é um desejo. Converse até virar regra, ou tire.

A coluna do teste pode ser um programa. Este lê os números e uma fase, e confere as promessas do documento:

```cpp promessas.cpp
#include <format>
#include <print>
#include <string>

struct Dados { float alturaPulo = 2.2f, velocidade = 6, luzCheia = 20, gastoPorSegundo = 1.5f; };

bool conferir(const char* promessa, bool ok, const std::string& detalhe) {
  std::println("[{}] {} ({})", ok ? "ok" : "QUEBROU", promessa, detalhe);
  return ok;
}

int main() {
  const Dados d;
  // B = bateria, _ = chão. Cada casa tem 1 metro.
  const std::string fases[] = {
      "____B______________________________B_________________B______",
      "__B___________________________________________________________________________________B___"};

  bool tudo = conferir("o pulo alcança 2 blocos e não 3", d.alturaPulo >= 2 && d.alturaPulo < 3, std::format("sobe {:.1f}", d.alturaPulo));

  const float alcance = d.luzCheia / d.gastoPorSegundo * d.velocidade;       // metros até a luz acabar
  for (int f = 0; f < 2; ++f) {
    size_t ultima = 0, pior = 0, onde = 0;
    for (size_t x = 0; x < fases[f].size(); ++x)
      if (fases[f][x] == 'B' || x + 1 == fases[f].size()) {
        if (x - ultima > pior) { pior = x - ultima; onde = ultima; }
        ultima = x;
      }
    const float folga = alcance * 0.75f;                     // pilar 3: sobra um quarto para errar
    tudo &= conferir("sempre há bateria a tempo", float(pior) <= folga, std::format("fase {}: {} m sem bateria a partir de x={}, limite {:.0f}", f + 1, pior, onde, folga));
  }
  std::println("{}", tudo ? "o documento e o jogo concordam" : "alguém precisa mudar: a fase ou o documento");
}
```

```bash
g++ -std=c++23 -Wall -Wextra promessas.cpp -o promessas && ./promessas
```

```text saída
[ok] o pulo alcança 2 blocos e não 3 (sobe 2.2)
[ok] sempre há bateria a tempo (fase 1: 31 m sem bateria a partir de x=4, limite 60)
[QUEBROU] sempre há bateria a tempo (fase 2: 84 m sem bateria a partir de x=2, limite 60)
alguém precisa mudar: a fase ou o documento
```

A segunda fase tem um trecho longo demais, e o programa disse **onde**. Repare na última frase: às vezes quem está errado é o documento. O teste obriga a conversa a acontecer.

Rode isso a cada mudança, com os outros [testes do jogo](/conceitos/testar-codigo-de-jogo). No dia em que alguém trocar a velocidade de 6 para 3, o limite cai para 30 metros, e a fase 1 também vai reclamar.

## O que mais escrever

Só quando fizer falta, e cada assunto em sua página:

| Página | Quem precisa dela |
| --- | --- |
| Ficha de cada inimigo: o que faz, como avisa, como se vence | Programação, arte e som |
| Mapa das fases e o que cada uma ensina | Quem monta fases |
| Controles, com todos os aparelhos | Programação e testes |
| Lista do que será **cortado** primeiro se faltar tempo | Todo mundo |

A última linha é a mais valiosa no fim do projeto. Decidir o que cortar com calma, no começo, é melhor do que às pressas.

## Manter vivo

- Um lugar só, que todos podem editar, com data.
- Mudou a regra no jogo? Mude a linha no documento **na mesma tarefa**.
- Anote o **porquê**: "sem pulo duplo, porque as fases do escuro perdiam a tensão". Daqui a seis meses alguém vai propor de novo.
- Não copie números para o texto. Aponte para o arquivo de dados, que é onde eles valem.

O formato pouco importa: uma página na internet, um arquivo no Git, um quadro com papéis. O que mata um documento são as sessenta páginas que ninguém termina de ler.

> [!nao] Mais desenho, menos parágrafo
>
> Um rascunho de tela, mesmo torto, resolve discussões que três páginas não resolvem. Um vídeo de dez segundos do protótipo resolve outras tantas.

> [!atencao] Escrever no lugar de testar
>
> Planejar é gostoso e não dá errado, porque nada é posto à prova. Se o documento passou de cinco páginas e ainda não existe um quadrado pulando na tela, pare de escrever e abra o editor.
