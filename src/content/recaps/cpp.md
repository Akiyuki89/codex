## compilacao-em-cpp
- O compilador traduz cada arquivo e confere os tipos. O ligador junta tudo em um programa.
- Dê sempre um valor inicial às variáveis: ler uma sem valor é comportamento indefinido.
- Ligue os avisos do compilador.

## referencias-e-ponteiros
- A referência é um apelido para uma variável que existe. O ponteiro guarda um endereço e pode ser nulo.
- Nunca devolva referência a uma variável local: ela some ao fim da função.
- Para tipos pequenos, como `int`, copiar é simples e barato.

## raii-em-cpp
- O objeto obtém o recurso ao nascer e o libera ao sair de cena.
- Comece por `unique_ptr`, com um só dono. Use `shared_ptr` só se houver vários donos de verdade.
- Dois `shared_ptr` que se apontam nunca são liberados. Use `weak_ptr` em um dos lados.

## particulas-em-cpp
- Um milhão de partículas cai, se empurra e contorna pilares, como água numa represa que se rompe.
- Cinco perigos guiam o desenho: pares demais, memória espalhada, conta de uma em uma, threads brigando e passo grande.
- O projeto usa só a biblioteca padrão do C++23 e grava cada quadro numa imagem BMP.
- No mesmo computador, um passo da versão ingênua leva 2,3 segundos, e o do projeto, 12 milésimos.

## particulas-em-cpp-arquitetura
- Componentes são dados, entidades são linhas e sistemas são funções que varrem as colunas.
- A simulação não desenha, não abre arquivo e não olha o relógio.
- O passo tem tamanho fixo, então o mesmo começo dá sempre o mesmo fim.
- Com um passo quatro vezes maior, a mesma cena explode.

## particulas-em-cpp-tabela
- A memória chega ao processador em pedaços de 64 bytes, nunca em um número só.
- Com colunas, um pedaço traz 16 valores de X. Com objetos, traz pouco mais de uma partícula.
- Apagar uma linha é copiar a última para o lugar dela.
- O compilador descobre a coluna de cada componente antes de o programa rodar.

## particulas-em-cpp-grade
- Comparar todas com todas cresce com o quadrado. Com a grade, cresce na mesma proporção das partículas.
- O quadradinho tem o tamanho do alcance, então bastam ele e os oito em volta.
- A arrumação conta quantas há em cada lugar e depois escreve cada uma direto na posição.
- Vizinhas no mundo viram vizinhas na memória, e isso vale mais do que a própria busca.

## particulas-em-cpp-equipe
- Criar threads a cada laço custa caro. A equipe nasce uma vez e fica de prontidão.
- Uma barreira dá a largada e outra espera a chegada.
- Cada thread pega o próximo pedaço livre, e quem acaba antes trabalha mais.
- Duas threads podem pintar o mesmo pixel sem corrida, usando acesso atômico.

## particulas-em-cpp-oito-por-vez
- SIMD é uma instrução que faz a mesma conta em vários números ao mesmo tempo.
- O compilador só junta as contas quando o laço tem tamanho conhecido e nenhum desvio.
- O if vira escolha de valor: as que estão longe somam zero.
- A primeira tentativa ficou mais lenta do que não usar SIMD, e a segunda, cerca de três vezes mais rápida.

## particulas-em-cpp-desempenho
- Um milhão de objetos espalhados: 10 ms para somar um número em cada. Em colunas: 0,14 ms.
- A versão ingênua leva 0,15 segundo por passo com a memória arrumada e 2,3 segundos com ela misturada.
- O SIMD deixa o passo quase três vezes mais rápido em uma thread.
- Oito threads rendem perto de quatro vezes, porque a memória é uma só para todas.

## particulas-em-cpp-testes-e-entrega
- Ninguém sabe de cabeça onde a partícula 812 deve estar. Mas sabemos o que nunca pode acontecer.
- Com 1 ou com 8 threads, o mundo final tem de ser igual até o último bit.
- Os vigias do compilador acham memória inválida e corrida entre threads.
- A entrega é um arquivo de 3 MB que não depende de nada instalado.
