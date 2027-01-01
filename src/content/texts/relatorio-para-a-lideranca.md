> [!definicao]
>
> Um **relatório para a liderança** responde três perguntas em uma página: está melhorando? Onde está o risco? O que você precisa de mim? O PDF pronto do SonarQube é das edições pagas. Com a API, você monta um melhor, porque fala do **seu** sistema.

> [!analogia] O médico e a família
>
> O médico não entrega à família trinta folhas de exame. Ele diz: "o **coração** melhorou, o **joelho** preocupa, e eu preciso que ela **pare de subir escada**". Três frases, e todos sabem o que fazer. Os exames estão na pasta, para quem quiser ver.

```animacao
medico-e-a-familia-sonar
```

## Do termo técnico à frase

| Em vez de | Diga |
| --- | --- |
| "Dívida de 42 dias" | "Cada mudança no cadastro leva o dobro do tempo" |
| "Rating D em segurança" | "Há uma falha que pode expor dados de clientes" |
| "Cobertura de 34%" | "Dois terços do sistema mudam sem ninguém conferir" |
| "300 issues resolvidas" | "Paramos de ter o erro que derrubou a loja em maio" |

## Gere os números

```bash resumo.sh
# uso: bash resumo.sh <projeto>
api() { curl -s -u "$SONAR_TOKEN:" "$SONAR/api/$1"; }
historia=$(api "measures/search_history?component=$1&metrics=violations,coverage,sqale_index")
echo "$historia" | jq -r '
  def nome: {"violations": "Problemas abertos", "coverage": "Cobertura (%)", "sqale_index": "Dívida (min)"}[.];
  .measures[] | [.history[].value // empty] as $v | select($v | length > 0) |
  "\(.metric | nome): de \($v[0]) para \($v[-1])"'
echo "Portão: $(api "qualitygates/project_status?projectKey=$1" | jq -r .projectStatus.status)"
```

```bash
bash resumo.sh oficina
```

```text saída
Cobertura (%): de 0.0 para 0.0
Problemas abertos: de 1 para 0
Dívida (min): de 5 para 0
Portão: OK
```

## A página inteira

```text um modelo para copiar
Qualidade do sistema de ordens, junho

1. ESTÁ MELHORANDO?  Sim. Há 10 semanas nenhum problema novo entrou.
2. ONDE ESTÁ O RISCO? No cálculo de garantia: muda toda semana e não tem teste.
                      Foi a origem de 3 dos 5 erros que o cliente viu no trimestre.
3. O QUE PRECISO?    Uma semana de uma pessoa para cobrir essa parte com testes,
                      antes da campanha de agosto.
```

Os números deste modelo são inventados. Os seus vêm do script e da lista de erros que chegaram ao cliente.

```ramos
Perguntaram na reunião
"Por que não está em 100%?" -> "Porque os últimos 20% custam mais e protegem menos"
"Qual time é o pior?" -> "O que herdou o sistema mais antigo. E é o que mais melhorou"
"Quanto custa zerar?" -> "Não recomendo zerar. Recomendo esta parte, por este motivo"
"E se não fizermos nada?" -> Mostre o último erro, e quanto custou
```

> [!nao] Uma vez por mês, sempre igual
>
> O mesmo formato, no mesmo dia. Quando o formato muda a cada mês, a reunião inteira vira explicação do gráfico.

> [!atencao] Coração, joelho e escada
>
> O que melhorou, o que preocupa e o que você precisa. Os exames ficam na pasta.
