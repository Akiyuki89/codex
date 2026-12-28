## percentis-de-latencia
- O p95 é o tempo que 95% das requisições não ultrapassam. O p50 é a mediana.
- A média esconde os casos lentos. Olhe p95 e p99.
- Não tire a média de percentis de servidores diferentes, e meça antes de otimizar.

## complexidade-big-o
- Descreve como o custo cresce com a entrada, e não o tempo em segundos.
- Da mais leve à mais pesada: O(1), O(log n), O(n), O(n log n) e O(n²).
- Constantes são ignoradas. Em entradas pequenas, elas podem pesar mais.

## busca-binaria
- Em uma lista ordenada, compara com o meio e descarta metade a cada passo: O(log n).
- Depois de comparar, tire o meio do intervalo, ou o laço pode não terminar.
- Não funciona em lista fora de ordem.

## consultas-n-mais-1
- Uma consulta traz a lista, e outra é feita para cada item.
- Resolva com uma junção ou com uma segunda consulta para todos os ids.
- `Promise.all` só dispara as N consultas juntas. O problema continua.

## cache
- É uma cópia temporária, em um lugar mais rápido.
- A chave precisa ter tudo o que muda a resposta: usuário, idioma, filtros.
- Decida quanto atraso é aceitável. Cache esconde uma consulta ruim, mas não a corrige.

## loja-em-8-segundos
- A página demorava 8,59 segundos para mostrar a parte principal em um celular simples.
- Havia um problema em cada camada: banco, servidor, rede, JavaScript e imagens.
- Nenhum conserto sozinho levou a loja para menos de 6 segundos.
- Os cinco juntos levaram a 0,46 segundo, e o servidor passou de 1 para 5 mil páginas por segundo.

## loja-em-8-segundos-metodo
- O computador de quem programa é rápido demais para mostrar o problema.
- O medidor simula uma rede de 1,6 megabit e um processador quatro vezes mais lento.
- Cada resultado é o do meio de cinco visitas, sempre sem nada guardado.
- As fatias dizem onde procurar, e a maior vem primeiro.

## loja-em-8-segundos-banco
- Um perfil do processador apontou uma única linha, com 96,5% do tempo.
- Para cada um dos 48 produtos, o banco lia as 600 mil avaliações.
- Dois índices e uma consulta levaram a fatia do banco de 1.102 para 0,8 milésimo.
- Um teste lê o plano da consulta e reprova quem voltar a ler a tabela inteira.

## loja-em-8-segundos-servidor
- Dois parceiros de 300 milésimos em fila custavam 600 a cada visita.
- Consultados juntos, custam o tempo do mais lento, e nunca mais do que o prazo.
- A vitrine guardada é entregue na hora, e uma única busca traz a próxima.
- A resposta passou de 0,61 para 0,15 segundo, que é o tempo da própria rede.

## loja-em-8-segundos-rede
- O HTML viajava com 535 kB e passou a viajar com 38.
- A cabeça da página sai antes de o banco responder, e o navegador já começa a trabalhar.
- Arquivos com um resumo no nome ficam guardados por um ano.
- A primeira pintura caiu pela metade, e a maior pintura piorou.

## loja-em-8-segundos-navegador
- Um arquivo de 408 kB segurava a tela branca para emprestar uma função de uma linha.
- Um cálculo de quatro milhões de comparações travava a página, e ninguém usava o resultado.
- Digitar na busca passou de 7,3 segundos para 16 milésimos.
- Com a capa na frente e as fotos do tamanho certo, a maior pintura caiu para 0,46 segundo.

## loja-em-8-segundos-resultado
- Em sequência, a maior pintura foi de 8,59 para 0,46 segundo.
- Sozinho, o melhor dos cinco consertos só chega a 6,15 segundos.
- Dois deles, sozinhos, deixam a maior pintura pior do que estava.
- Com vinte visitantes, a loja antiga levava 9 segundos para responder. A nova, 3 milésimos.

## loja-em-8-segundos-orcamento
- Cada medida tem um teto escrito, e o teste abre a página em um navegador de verdade.
- O teto fica acima do valor de hoje, com folga para o acaso.
- Testes sobre o plano da consulta e sobre a ordem dos pedaços não dependem do relógio.
- A lista de verificação acompanha a página do banco ao celular.
