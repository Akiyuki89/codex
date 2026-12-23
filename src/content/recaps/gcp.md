## cloud-run
- Roda contêineres e ajusta a quantidade ao tráfego, até zero.
- A aplicação deve escutar a porta que vem na variável `PORT`.
- Escalar a zero traz partida a frio, e o disco local é temporário.

## bigquery
- É um armazém de dados para analisar grandes volumes com SQL.
- `LIMIT` não reduz o custo: escolha só as colunas necessárias e filtre por partição.
- Não serve para responder a cada clique da aplicação.
