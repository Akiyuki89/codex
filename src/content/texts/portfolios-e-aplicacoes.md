> [!definicao]
>
> Uma **aplicação** junta projetos que formam **um produto só**, como site, API e rotina, e dá a eles um quality gate conjunto. Um **portfólio** junta projetos, aplicações e outros portfólios em um **painel** para quem cuida de uma área inteira. Os dois são das edições pagas.

> [!analogia] O carro e a frota
>
> Motor, freio e câmbio têm, cada um, a sua ficha. Mas o cliente não compra um freio: ele quer saber se **o carro** pode sair. Isso é a **aplicação**. Já o dono da transportadora tem trezentos caminhões. Ele não quer saber do freio do caminhão 41. Quer saber **quantos estão parados**. Isso é o **portfólio**.

```animacao
carro-e-frota-sonar
```

## Lado a lado

| | Projeto | Aplicação | Portfólio |
| --- | --- | --- | --- |
| O que é | Um programa | Um produto com várias partes | Uma área da empresa |
| Edição | Todas | Developer em diante | Enterprise em diante |
| Quality gate | Sim | Sim, somando as partes | Não: mostra quantos passaram |
| Quem olha | Quem programa | Quem cuida do produto | A liderança |
| Pode conter | Arquivos | Projetos | Projetos, aplicações, portfólios |

```arvore
Comércio (portfólio)
├── Caixa (aplicação)
│   ├── vendas-caixa-api
│   └── vendas-caixa-site
├── Estoque (aplicação)
│   ├── estoque-api
│   └── estoque-rotina
└── relatorios (projeto)
```

## Se você está na gratuita

A Community Build não tem nenhum dos dois. Este artigo descreve os recursos pagos pela documentação. O **essencial** de um painel, porém, cabe em um script: as etiquetas dizem o que é de quem, e a API responde o resto.

```bash painel.sh
# uso: bash painel.sh <etiqueta>
curl -s -u "$SONAR_TOKEN:" -G "$SONAR/api/components/search_projects" \
  --data-urlencode "filter=tags = $1" | jq -r '.components[].key' |
while read projeto; do
  estado=$(curl -s -u "$SONAR_TOKEN:" \
    "$SONAR/api/qualitygates/project_status?projectKey=$projeto" | jq -r .projectStatus.status)
  printf '%-20s %s\n' "$projeto" "$estado"
done
```

```bash
bash painel.sh time-caixa
```

```text saída
painel-caixa-api     OK
painel-caixa-site    OK
```

Isso vira uma página interna ou uma mensagem semanal. Não substitui um portfólio de trezentos projetos, com histórico e PDF. Para vinte, resolve.

```ramos
Preciso pagar por isso?
Menos de 30 projetos -> Etiquetas e um script
O produto só pode sair se TODAS as partes passarem -> Aplicação ajuda de verdade
A diretoria pede um relatório por mês, de 200 projetos -> Portfólio
Só queria ver tudo em uma tela -> A lista de projetos, filtrada, já mostra
```

> [!nao] Painel não é chicote
>
> Um portfólio deixa fácil ordenar os times do pior para o melhor. Resista. Quem herdou o sistema de quinze anos aparece no fim da lista, e é justamente quem precisa de ajuda. Veja [métricas que viram armadilha](/conceitos/metricas-que-viram-armadilha).

> [!atencao] Peça, carro, frota
>
> O mecânico olha a peça, o cliente olha o carro, o dono olha a frota. Cada um precisa de um tamanho de resposta.
