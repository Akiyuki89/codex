## logs-metricas-e-traces
- Métricas mostram quanto e com que frequência. Traces mostram onde. Logs contam o que aconteceu.
- Registre campos, e não frases soltas, com um id que ligue os três sinais.
- Filtre dados pessoais e defina prazos: guardar tudo custa caro.

## posto-com-observabilidade
- Os testes procuram o defeito antes de publicar, e a observação procura o que passou por eles.
- Cinco camadas de teste respondem a cinco perguntas diferentes.
- Plantamos nove defeitos para ver qual camada percebe cada um.
- Um deles passou por todas, virou incidente, foi investigado e ganhou relatório.

## posto-com-observabilidade-arquitetura
- `nucleo.ts` decide o que dá para decidir sem perguntar ao banco.
- A disputa pela vaga é resolvida dentro do PostgreSQL, em uma instrução.
- A data de hoje entra como parâmetro, e o teste escolhe o dia.
- As medidas ficam na borda, onde se vê o que o cliente viu.

## posto-com-observabilidade-piramide
- Embaixo ficam os testes rápidos e muitos, e em cima, os lentos e poucos.
- Cada defeito foi pego pela camada mais barata que o enxerga.
- Nenhuma camada pegou tudo, e cada uma viu algo que as outras não viram.
- Um defeito passou por todas: ele só aparece quando outra empresa fica lenta.

## posto-com-observabilidade-contrato
- O contrato é um arquivo com pedidos e respostas de exemplo, escrito por quem usa.
- Quem usa testa contra uma agenda de mentira que segue o arquivo.
- Quem atende faz os mesmos pedidos na agenda de verdade e compara os tipos.
- Campo a mais não quebra nada, e campo que some quebra na hora certa.

## posto-com-observabilidade-carga
- A promessa é uma só: 99% das respostas em até 0,3 segundo, e sem erro nosso.
- Antes de publicar, o k6 a cobra. Depois, o Prometheus.
- A carga chega em ritmo fixo, como gente de verdade, que não espera a fila andar.
- Subimos em degraus até quebrar, e anotamos o que acabou primeiro.

## posto-com-observabilidade-incidente
- O serviço de SMS passou a levar 3 segundos, e em 11 segundos a agenda estava presa.
- O alerta tocou aos 16 segundos, antes de qualquer reclamação.
- Quem só queria ver as vagas também ficou sem resposta.
- A correção tirou o SMS de dentro da transação, e o mesmo teste virou um dia normal.

## posto-com-observabilidade-relatorio-e-entrega
- O relatório conta o que aconteceu, por que ninguém viu antes, e o que muda.
- Ele não cita quem escreveu a linha, porque isso não evita a próxima.
- Cada mudança tem dono, prazo e uma prova de que funcionou.
- A esteira roda as camadas da mais barata para a mais cara.
