> [!definicao]
>
> O SonarQube não tem **pastas** para projetos. Ele tem uma lista com filtros. Quem organiza são três coisas: a **chave** do projeto, as **etiquetas** (*tags*) e as **permissões**. Com dez projetos, ninguém sente falta. Com cem, sente.

> [!analogia] O quadro de chaves
>
> Com três carros no pátio, as chaves ficam em cima da mesa. Com **oitenta**, cada chave tem um **gancho numerado** e uma fita colorida: azul é da frota, verde é de particular, vermelho espera peça. O quadro não conserta carro nenhum. Mas sem ele a manhã inteira vai embora procurando chave.

```animacao
quadro-de-chaves-sonar
```

## Etiquetas

Uma etiqueta é uma palavra livre. Um projeto pode ter várias:

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/project_tags/set" \
  -d project=vendas-api -d tags="time-vendas,servico,critico"
```

Depois, a tela de projetos filtra por elas, e a API também:

```bash
curl -s -u "$SONAR_TOKEN:" -G "$SONAR/api/components/search_projects" \
  --data-urlencode 'filter=tags = servico' | jq -r '.components[].key'
```

```text só os serviços
estoque-api
vendas-api
```

## Três perguntas que a etiqueta responde

| Pergunta | Etiqueta | Exemplos |
| --- | --- | --- |
| De quem é? | `time-…` | `time-vendas`, `time-estoque` |
| O que é? | Tipo | `site`, `servico`, `rotina`, `biblioteca` |
| Quanto importa? | Peso | `critico`, `interno` |

Combine a lista antes. Sem isso aparecem `vendas`, `time-vendas`, `Vendas` e `sales`, e nenhum filtro acha tudo.

## Os abandonados

Projeto que ninguém analisa há meses ocupa espaço, conta linhas na licença das edições pagas e confunde. Liste quem nunca foi analisado:

```text projetos sem análise
estoque-api
estoque-novo
estoque-rotina
vendas-api
vendas-caixa-api
vendas-novo
```

```ramos
Projeto parado há um ano
O sistema ainda está no ar -> O CI parou de analisar: descubra por quê
O sistema foi desligado -> Exporte o que precisar e apague
Ninguém sabe de quem é -> Pergunte, espere uma semana, e então decida
```

> [!nao] Arrume na entrada
>
> Etiquetar cem projetos antigos leva uma tarde chata. Etiquetar **na criação** leva cinco segundos. Ponha isso no script que cria o projeto: veja [criar projetos por script](/conceitos/criar-projetos-por-script).

> [!atencao] Gancho, fita e dono
>
> A chave do projeto é o gancho, a etiqueta é a fita, e o time é o nome no papel. Com os três, qualquer pessoa acha o carro.
