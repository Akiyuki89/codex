> [!definicao]
>
> O servidor tem um **quality gate padrão**, que vale para todo projeto sem escolha própria. Você pode criar outros e dizer quais projetos usam cada um. A arte está em ter **poucos**.

> [!analogia] A altura mínima do brinquedo
>
> O parque tem uma régua em cada brinquedo. A da montanha-russa é alta, e a do carrossel é baixa, porque o **tombo** é diferente. Ninguém faz uma régua para cada **criança**. E se cada funcionário puder levar a régua dele de casa, a régua deixa de existir.

```animacao
regua-do-parque-sonar
```

## Três portões bastam

| Portão | Para quem | Diferença |
| --- | --- | --- |
| Padrão | Quase todos | O de fábrica, ou o da empresa |
| Dinheiro e dados | Pagamento, login, dados pessoais | Cobertura maior, e nenhuma ressalva em segurança |
| Chegando agora | Código antigo nos primeiros meses | Sem exigir cobertura, com data para acabar |

## Crie um mais rígido

Copie o de fábrica e mude a cobertura de 80% para 90%:

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/qualitygates/copy" \
  -d sourceName="Sonar way" -d name="Dinheiro e dados"
```

```bash
CONDICAO=$(curl -s -u "$SONAR_TOKEN:" -G "$SONAR/api/qualitygates/show" \
  --data-urlencode "name=Dinheiro e dados" |
  jq -r '.conditions[] | select(.metric == "new_coverage") | .id')
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/qualitygates/update_condition" \
  -d id=$CONDICAO -d metric=new_coverage -d op=LT -d error=90
```

```text as condições do novo portão
new_violations maior que 0 reprova
new_coverage menor que 90 reprova
new_duplicated_lines_density maior que 3 reprova
new_security_hotspots_reviewed menor que 100 reprova
```

Agora ligue o projeto a ele:

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/qualitygates/select" \
  --data-urlencode "gateName=Dinheiro e dados" -d projectKey=vendas-caixa-api
```

## Quem usa qual

Sem controle, aparecem exceções esquecidas. Liste os projetos de cada portão de vez em quando, em **Quality Gates**, aba **Projects**, e pergunte por que cada um está ali.

```ramos
O projeto pede um portão só dele
"O nosso é mais crítico" -> Use o de dinheiro e dados
"É código antigo" -> Use o de chegada, com data para sair
"Nunca passamos no padrão" -> Veja o motivo: costuma ser arquivo gerado na conta
"É urgente, só desta vez" -> Não troque o portão: assuma por escrito a exceção
```

> [!nao] O portão provisório
>
> "Chegando agora" sem data vira para sempre. Ponha a data no nome: `Chegando agora (até junho)`. É feio, e por isso funciona.

> [!atencao] A régua segue o tombo
>
> Brinquedo perigoso, régua alta. Carrossel, régua baixa. Uma régua por criança não é régua.
