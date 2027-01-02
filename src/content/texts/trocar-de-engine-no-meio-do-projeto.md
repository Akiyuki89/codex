> [!definicao]
>
> **Trocar de engine** com o jogo pela metade é refazer uma parte dele em outra ferramenta. Às vezes é a decisão certa. Quase sempre custa **mais** do que se imagina no dia da raiva.

> [!analogia] Mudar de casa com a obra andando
>
> Na mudança vão os livros, as panelas e as receitas. A **pia** e os armários embutidos ficam: foram feitos para aquela parede. Quem tem muita estante solta muda em um fim de semana. Quem embutiu tudo reforma de novo.

```animacao
mudanca-com-obra-cpp
```

## O que vai e o que fica

| Vai quase inteiro | Vai com adaptação | Refaz |
| --- | --- | --- |
| Arte, som, música | Modelos e animações, conferindo escala e eixos | Cenas e prefabs |
| Números: vida, preço, ondas | Textos e traduções | Telas e menus |
| Regras em código separado | Shaders | Física ajustada no olho |
| O projeto do jogo no papel | Configuração de controles | Ferramentas do editor |

A física é a surpresa. Outro motor, com os mesmos números, dá outro pulo. Reserve semanas para o jogo **voltar a ser gostoso**.

## Medir o quanto você está preso

Conte as linhas que dependem da engine. Aqui, um jogo em dois jeitos:

```cpp preso/heroi.cpp
#include "engine.h"
void Heroi::atualizar(float dt) {
  if (engine::tecla(engine::Direita)) corpo.x += 120 * dt;
  if (engine::encostou(corpo, bateria)) {
    energia = engine::limitar(energia + 25, 0, 100);
    engine::tocar("pegar.wav");
    if (energia == 100) engine::mostrar_texto("cheio!");
  }
}
```

```cpp solto/regras.cpp
#include "regras.h"
#include <algorithm>
Aviso Heroi::pegar(int carga) {
  energia = std::min(energia + carga, 100);
  return energia == 100 ? Aviso::cheio : Aviso::pegou;
}
float Heroi::andar(float lado, float dt) { return x += lado * 120 * dt; }
```

```cpp solto/ponte.cpp
#include "engine.h"
#include "regras.h"
void ligar(Heroi& h, float dt) {
  h.andar(engine::tecla(engine::Direita), dt);
  if (engine::encostou(h.x, bateria)) engine::tocar(h.pegar(25) == Aviso::cheio ? "cheio.wav" : "pegar.wav");
}
```

```bash
for p in preso solto; do
  echo "$p: $(cat $p/*.cpp | grep -c 'engine') de $(cat $p/*.cpp | grep -c .) linhas citam a engine"
done
grep -lr engine solto
```

```text saída
preso: 6 de 9 linhas citam a engine
solto: 3 de 13 linhas citam a engine
solto/ponte.cpp
```

No segundo, a troca mexe em **um** arquivo, a ponte. Foi a mesma ideia de [Interfaces e dependências](/conceitos/interfaces-e-dependencias-em-cpp). Em um jogo de verdade, rode essa contagem por pasta: a proporção já é uma estimativa.

## Vale a pena?

```ramos
Por que você quer trocar?
O contrato ficou inviável para o meu jogo -> pode valer, faça a conta
A engine não chega ao aparelho que eu preciso -> pode valer
Vi um vídeo bonito da outra -> não
Estou travado em um defeito há uma semana -> não, peça ajuda
Falta pouco para lançar -> lance, e troque no próximo
```

## Se decidir trocar

1. **Congele** a versão atual e guarde uma cópia que abre.
2. **Grave partidas** e números: altura do pulo, tempo da fase, dano por golpe.
3. **Porte uma fatia**: uma fase, do menu ao fim. Anote as horas.
4. **Multiplique** pelo resto, e some metade. Ainda vale?
5. **Regras primeiro**, com os [testes](/conceitos/testar-codigo-de-jogo) passando, depois a tela.
6. **Compare** com as gravações do passo 2.

Não acrescente novidades durante a troca. Com duas coisas mudando, ninguém sabe qual delas quebrou.

> [!atencao] Duas versões vivas
>
> Manter a antiga "por garantia", recebendo mudanças, dobra o trabalho por meses. Marque o dia em que ela para, e cumpra.
