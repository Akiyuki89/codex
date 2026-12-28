## http
- O cliente envia método, caminho e cabeçalhos. O servidor responde com status, cabeçalhos e, em geral, um corpo.
- O status importa: não responda 200 para tudo.
- O servidor não inicia a conversa. Para avisos contínuos, use SSE ou WebSocket. E use sempre HTTPS.

## api-do-tempo
- O servidor pergunta a quarenta estações que atrasam, caem e às vezes mentem.
- Quem usa recebe a resposta na hora, com a idade do dado à vista.
- Só módulos que já vêm com o Node, sem nenhuma biblioteca para rodar.
- O HTTP faz boa parte do trabalho, se for usado por inteiro.

## api-do-tempo-estacoes
- As estações falsas têm humores, trocados pelo teste na hora.
- Um prazo só vale para as duas tentativas somadas.
- A segunda tentativa espera um tempo sorteado.
- Depois de três falhas seguidas, a estação ganha uma pausa de 15 segundos.

## api-do-tempo-frescor
- Leitura fresca responde sem perguntar a ninguém.
- Leitura morna responde na hora e é renovada por trás.
- Se a estação caiu, a leitura antiga serve, com aviso.
- Pedidos iguais ao mesmo tempo viram uma conversa só.

## api-do-tempo-formatos
- O cabeçalho Accept traz uma lista de preferências com notas de 0 a 1.
- O mesmo endereço serve o programa, a planilha e a pessoa.
- Sem o cabeçalho Vary, um cache entrega o formato errado.
- A mesma função escolhe o formato e a compressão.

## api-do-tempo-selos-e-compressao
- O ETag é um selo que muda quando o conteúdo muda.
- Cliente com o selo certo recebe 304, sem corpo.
- Cache-Control diz por quanto tempo a cópia vale, e o que fazer se o servidor cair.
- Comprimir no nível máximo custou trinta vezes mais para poupar 15 bytes.

## api-do-tempo-servidor
- Cada cliente tem um balde de fichas que enche com o tempo.
- Há um teto de pedidos em andamento, somando todos os clientes.
- Todo erro sai no mesmo formato e diz quando vale tentar de novo.
- O mapa de clientes tem lotação, para não virar ele mesmo o problema.

## api-do-tempo-falhas-e-testes
- Metade dos testes confere uma peça, com relógio de mentira.
- A outra metade sobe a API inteira contra estações falsas.
- Cada perigo do primeiro artigo tem ao menos um teste que o provoca.
- Estragar o código mostrou que os testes percebem.

## api-do-tempo-desempenho-e-entrega
- A versão comum pergunta às quarenta estações a cada pedido.
- Uma estação quebrada bastou para a versão comum falhar em todos.
- A nossa seguiu respondendo, mais devagar, e admitiu o que faltava.
- O 304 poupou bytes e quase não mudou a velocidade.
