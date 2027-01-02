> [!definicao]
>
> **Predição no cliente** é mostrar o resultado do seu comando **antes** da resposta do servidor, usando a mesma regra que ele vai usar. **Reconciliação** é o acerto: quando a resposta chega, o cliente parte dela e refaz o que ainda não foi respondido.

> [!analogia] A conta de cabeça no mercado
>
> Você vai somando as compras **de cabeça** enquanto enche o carrinho. No caixa, a moça diz: "até o quinto item, deu **43 reais**". Você tinha calculado 45, porque um estava em promoção. Você não discute nem começa do zero. Pega os 43 **dela** e soma os dois itens que ainda vêm na esteira.

```animacao
conta-de-cabeca-no-mercado-cpp
```

## Quanto pesa esperar

Com um [servidor com autoridade](/conceitos/servidor-com-autoridade-em-jogos), o botão viaja, é processado, e o resultado volta. Com 100 ms de ida e volta, o Faísca começa a andar seis quadros depois do aperto. Todo mundo sente, mesmo sem saber explicar.

Só que o cliente conhece a regra do movimento. Ele pode fazer a conta já, mostrar, e conferir depois.

## As quatro partes

1. **Numere** cada comando: 1, 2, 3.
2. **Aplique** na hora e **guarde** em uma lista de pendentes.
3. O servidor responde: "usei até o comando 5, você está em 35".
4. **Reconcilie**: jogue fora os pendentes até o 5, volte para 35 e aplique de novo o 6, o 7 e o 8.

No exemplo, cada comando anda 10. A viagem leva 3 passos em cada sentido. No comando 5, um aspirador empurra o Faísca 15 para trás. Só o servidor sabe disso:

```cpp predicao.cpp
#include <deque>
#include <print>
#include <vector>

struct Comando { int numero, direcao; };
struct Resposta { int ultimoComando, x, chegaNoPasso; };

int andar(int x, const Comando& c) { return x + c.direcao * 10; }   // a mesma regra nos dois lados

int main() {
  const int viagem = 3;
  std::deque<Comando> aCaminho, pendentes;
  std::vector<Resposta> respostas;
  int xServidor = 0, xPredito = 0, xSemPredicao = 0;

  std::println("passo  sem predição  com predição  pendentes");
  for (int passo = 1; passo <= 14; ++passo) {
    // cliente: lê o botão, aplica já, guarda e envia
    Comando c{passo, passo <= 8 ? 1 : 0};                           // solta o botão depois do 8
    xPredito = andar(xPredito, c);
    pendentes.push_back(c);
    aCaminho.push_back(c);

    // servidor: usa o comando que saiu há 3 passos
    if (passo > viagem) {
      Comando s = aCaminho.front();
      aCaminho.pop_front();
      xServidor = andar(xServidor, s);
      if (s.numero == 5) xServidor -= 15;                           // o aspirador esbarrou nele
      respostas.push_back({s.numero, xServidor, passo + viagem});
    }

    // cliente: chegou resposta? parte dela e refaz o que falta
    const char* aviso = "";
    for (const Resposta& r : respostas) {
      if (r.chegaNoPasso != passo) continue;
      xSemPredicao = r.x;
      std::erase_if(pendentes, [&](const Comando& p) { return p.numero <= r.ultimoComando; });
      int x = r.x;
      for (const Comando& p : pendentes) x = andar(x, p);
      if (x != xPredito) aviso = "  <- corrigiu";
      xPredito = x;
    }
    std::println("{:>5}  {:>12}  {:>12}  {:>9}{}", passo, xSemPredicao, xPredito, pendentes.size(), aviso);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra predicao.cpp -o predicao && ./predicao
```

```text saída
passo  sem predição  com predição  pendentes
    1             0            10          1
    2             0            20          2
    3             0            30          3
    4             0            40          4
    5             0            50          5
    6             0            60          6
    7            10            70          6
    8            20            80          6
    9            30            80          6
   10            40            80          6
   11            35            65          6  <- corrigiu
   12            45            65          6
   13            55            65          6
   14            65            65          6
```

Compare as colunas. Sem predição, a tela fica parada seis passos. Com ela, o Faísca anda já no primeiro. No passo 11 chega a notícia do esbarrão, e a posição é corrigida **uma vez**. Dali em diante as duas contas concordam.

Repare que no passo 11 o cliente não aceitou a posição do servidor como estava. Ela é de seis passos atrás. Ele partiu dela e **refez** os comandos pendentes. Quem pula essa parte vê o personagem ser puxado para trás o tempo todo, efeito que os jogadores chamam de elástico.

## Esconder a correção

Uma correção de 15 pontos em um quadro aparece como um tranco. O truque é corrigir a **regra** na hora e o **desenho** aos poucos:

```cpp
erroVisual += posicaoAntiga - posicaoNova;          // quanto a tela ficou para trás
erroVisual *= std::exp(-12 * dt);                   // some em uns dois décimos de segundo
desenhar(posicaoNova + erroVisual);
```

Se o erro for enorme, como depois de um teletransporte, zere e aceite o salto.

## O que dá para prever

| Coisa | Prever? | Por quê |
| --- | --- | --- |
| O próprio movimento e o pulo | Sim | Só depende dos meus comandos e do mapa |
| Som e clarão do meu tiro | Sim | Se o servidor negar, faz pouco mal |
| Tirar vida do adversário | Não | Ele "morreria" e voltaria a viver |
| Pegar um item disputado | Com cuidado | Mostre a mão indo, confirme o item depois |
| O movimento dos **outros** | Não assim | Não conheço os comandos deles: use [interpolação](/conceitos/interpolacao-de-entidades-em-jogos) |

## Para funcionar, a regra precisa ser a mesma

A predição erra sempre que os dois lados fazem contas diferentes. As causas comuns:

- o cliente usa o tempo do quadro, e o servidor um [passo fixo](/conceitos/passo-de-tempo-fixo-e-variavel);
- há um sorteio na regra;
- algo que muda a velocidade, como lama ou um item, só existe em um dos lados.

Mostre na tela de desenvolvimento quantas correções acontecem por minuto. Em uma conexão boa e longe dos outros, o número deve ser quase zero. Se não for, a regra está diferente, e não a rede.

> [!atencao] Comando perdido
>
> Se um pacote com o comando 7 some, o servidor nunca anda aquele passo, e vem uma correção. Cada pacote deve levar os **últimos** comandos, e não só o mais novo. São poucos bytes, e uma perda isolada deixa de ser percebida.
