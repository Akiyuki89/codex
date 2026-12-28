## documentos-e-colecoes
- O documento parece um JSON, tem um `_id` e fica em uma coleção.
- Documentos da mesma coleção podem ter campos diferentes. Regras de validação evitam tipos trocados.
- Para mudar um campo, use `$set`. Substituir o documento apaga o resto.

## modelagem-de-documentos
- Incorpore o que é lido junto e tem tamanho limitado. Referencie o que cresce ou vive sozinho.
- Não mantenha uma lista que cresce para sempre: o documento tem limite de 16 MB.
- Dado copiado precisa de alguém que o atualize.

## pipeline-de-agregacao
- É uma lista de etapas: cada uma recebe documentos e entrega o resultado à próxima.
- Filtre no começo, com `$match`, para processar menos.
- `$lookup` toda hora sugere repensar o modelo.

## replica-set
- Vários servidores com os mesmos dados: o primário recebe as escritas, e os secundários copiam.
- Se o primário cai, os outros elegem um novo. Use um número ímpar de votantes.
- Réplica não é backup, e ler de um secundário pode trazer dado atrasado.

## loja-com-mongodb
- O projeto cadastra produtos bem diferentes, busca por filtros, reserva estoque e avisa quando algo volta.
- Cinco perigos guiam o desenho: fichas diferentes, busca pesada, última unidade, aviso perdido e documento sem fim.
- Usamos transação só onde duas coisas precisam mudar juntas.
- Medimos tudo com 300 mil produtos, contra uma versão ingênua.

## loja-com-mongodb-arquitetura
- O domínio conhece fichas, preços e pedidos, e não importa nenhum pacote.
- As portas dizem o que a loja precisa, com palavras da loja.
- Só a pasta infra conhece coleção, índice e transação.
- Um arquivo único encaixa as peças, e os testes trocam o que precisarem.

## loja-com-mongodb-fichas
- A pergunta que guia a modelagem é: o que a tela mais aberta precisa mostrar?
- O produto guarda os atributos da sua categoria e uma lista de etiquetas para a busca.
- As avaliações moram em outra coleção, e o produto leva só um resumo e as três últimas.
- O banco vigia o que é comum a todos, mesmo contra quem não passa pelo nosso programa.

## loja-com-mongodb-busca
- Cada atributo vira uma etiqueta, e um índice só atende todos os filtros de todas as categorias.
- A contagem de um filtro ignora ele mesmo, para a pessoa poder trocar de cor.
- A página seguinte começa depois do último produto visto, sem contar os anteriores.
- Sem filtro nenhum, a contagem já vem pronta, refeita uma vez por minuto.

## loja-com-mongodb-estoque
- A condição e a baixa são um passo só, então não existe o momento em que dois leem o mesmo número.
- Uma transação cobre o pedido e todos os itens do carrinho.
- O número do pedido vem do cliente, e repetir o clique não tira de novo.
- Uma fila dentro do programa evita que pedidos do mesmo produto se atropelem.

## loja-com-mongodb-ao-vivo
- O fluxo de mudanças avisa o programa a cada gravação, sem perguntar de tempos em tempos.
- As telas recebem o que acontece agora, e uma mudança perdida se corrige ao recarregar.
- Os avisos usam um marcador salvo no banco, para continuar de onde pararam.
- Tratar primeiro e marcar depois faz a mudança se repetir em vez de sumir.

## loja-com-mongodb-desempenho
- A página do produto ficou mais de vinte vezes mais rápida por já estar pronta.
- O índice fez a lista examinar 160 documentos em vez de 300 mil.
- A contagem com filtros melhorou só duas vezes, porque ainda precisa abrir os documentos.
- Os índices ocupam mais da metade do espaço dos dados, e isso também é custo.

## loja-com-mongodb-testes-e-entrega
- Os testes usam o banco real, porque transação e fluxo de mudanças não existem num banco de mentira.
- O próprio teste de saúde do contêiner cria o conjunto de réplicas na primeira vez.
- Site e zelador usam a mesma imagem, com comandos diferentes.
- Ao desligar, os dois param de ouvir, terminam o que começaram e saem com código zero.
