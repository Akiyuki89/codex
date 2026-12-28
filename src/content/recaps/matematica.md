## logica-booleana
- Tudo é verdadeiro ou falso, combinado com E, OU e NÃO. Toda condição de um `if` é assim.
- Ao negar, troque também o conector: não (A e B) é (não A) ou (não B).
- O contrário de `>` é `<=`, e não `<`.

## potencias-e-logaritmos
- A potência multiplica várias vezes. O logaritmo conta quantas vezes foi preciso multiplicar.
- Na computação, a base mais comum é 2: log₂ de 1024 é 10.
- O computador guarda valores aproximados. Arredonde antes de comparar.

## probabilidade
- Vai de 0 (impossível) a 1 (certo).
- Só multiplique as chances de eventos independentes. Servidores no mesmo lugar podem falhar juntos.
- O acaso não compensa: depois de cinco caras, a próxima ainda é meio a meio.

## arremesso-previsto
- Um motor gráfico pequeno, feito do zero, leva pontos do espaço para a tela.
- Um previsor faz o caminho contrário: dos pontos na tela, descobre o arremesso.
- Cinco perigos guiam o projeto: perspectiva, derivada errada, vale estreito, certeza falsa e conta lenta.
- Com 0,27 segundo de voo a previsão erra por metros. Com 0,8 segundo, por centímetros.

## arremesso-previsto-vetores-e-matrizes
- Um vetor é uma lista de números que diz quanto andar em cada direção.
- Uma matriz guarda um movimento: girar, esticar ou mudar de lugar.
- Multiplicar matrizes junta movimentos, e a ordem muda o resultado.
- Girar nunca muda distâncias, e essa lei vira um teste.

## arremesso-previsto-camera
- Primeiro se muda o ponto de vista: tudo passa a ser contado a partir da câmera.
- Depois se divide pela distância, e daí nasce a perspectiva.
- Pontos na mesma linha de visão caem no mesmo pixel, e a distância se perde.
- A derivada da câmera diz quanto o pixel anda quando a bola anda um tantinho.

## arremesso-previsto-desenho
- Quase tudo o que aparece em jogos é feito de triângulos.
- Três pesos dizem se um pixel está dentro do triângulo e a que distância.
- Uma segunda tabela guarda a distância do que já foi pintado, e só o mais próximo fica.
- A claridade de cada triângulo depende do ângulo com a luz.

## arremesso-previsto-derivadas-e-descida
- Não há fórmula direta dos pixels para o arremesso. Então chutamos e corrigimos.
- A regra da cadeia liga as pontas: do número do arremesso ao ponto, e do ponto ao pixel.
- A descida do gradiente chega perto depressa e depois rasteja por milhares de passos.
- Gauss-Newton usa a mesma derivada e resolve em cinco saltos.

## arremesso-previsto-chance
- Uma previsão sem margem esconde o mais importante: o quanto ela pode errar.
- A dúvida é medida refazendo a conta 400 vezes, com tremores sorteados.
- A primeira versão dizia 12% quando a bola entrava 49% das vezes.
- Faltava usar o que já se sabia: quem arremessa mira no aro.

## arremesso-previsto-desempenho
- Trocar o método rendeu mais que trocar a forma de fazer a conta.
- Doze saltos levam 2 a 4 ms. Vinte mil passos levam perto de um segundo.
- Ajustar 400 arremessos juntos é 26 a 34 vezes mais rápido que um por um.
- No desenho, o ganho foi menor, de cinco vezes.

## arremesso-previsto-testes-e-entrega
- Em matemática, quase toda função tem uma lei que não depende dos números.
- O Hypothesis sorteia entradas e, quando acha uma falha, procura a menor.
- Ida e volta é a lei mais útil: projetar e ajustar tem de devolver o arremesso.
- Quatro defeitos plantados: três foram pegos na hora, e o quarto pediu um teste novo.
