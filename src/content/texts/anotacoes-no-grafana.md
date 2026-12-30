> [!definicao]
>
> Uma **anotação** é uma marca de tempo sobre os gráficos: uma **linha vertical** com um texto, para dizer o que aconteceu naquele instante. Pode ser uma versão nova, uma queda ou o começo de uma promoção.

> [!analogia] O álbum de fotos legendado
>
> As marcas de altura na parede mostram que a criança cresceu 6 cm em março. A **legenda** “começou a natação” ajuda a entender. A foto sem legenda deixa todo mundo adivinhando.

```animacao
album-com-legenda
```

## Por que vale tanto

A maior parte dos problemas começa com **uma mudança**: código novo, configuração, uma campanha. Em um incidente, a primeira pergunta é “o que mudou às 20h05?”. Com a anotação, a resposta já está no gráfico.

## À mão

No gráfico, **Ctrl+clique** no momento e escolha **Add annotation**. No Mac, é Cmd. Para um **período**, segure Ctrl e arraste. Escreva o texto, ponha etiquetas (*tags*) e salve.

Bom para “acabou a energia da loja 2”, que nenhum sistema registrou.

## Pela esteira de entrega

Ninguém lembra de anotar um deploy. Deixe o script fazer isso, com uma chamada no fim:

```bash
curl -s -X POST "$GRAFANA/api/annotations" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "time": 1797635100000,
    "tags": ["deploy", "pizzaria"],
    "text": "Versão 1.8.0 na loja 1"
  }'
```

```json resposta
{
  "id": 1,
  "message": "Annotation added"
}
```

- **`time`** é em **milissegundos**. Sem ele, vale o momento atual. Com `timeEnd`, vira um período.
- **`tags`** são o que permite escolher depois quais mostrar.
- O **token** vem de uma **conta de serviço**, um usuário feito para programas, guardado como segredo da esteira.

Guarde o `id` da resposta. Com ele, dá para marcar o **fim** do deploy, atualizando a mesma anotação.

Essa anotação não pertence a nenhum dashboard. Para vê-la, na barra lateral escolha **Annotation query**, a fonte `-- Grafana --`, *Filter by: Tags* e a etiqueta `deploy`. O que está guardado:

```text saída
20:05  deploy,pizzaria  Versão 1.8.0 na loja 1
```

## A partir de uma métrica

Alguns eventos já estão no Prometheus. Um programa que reinicia muda o valor de `process_start_time_seconds`. Esta consulta só devolve algo quando isso acontece:

```promql
changes(process_start_time_seconds[2m]) > 0
```

Crie uma **Annotation query** com a fonte Prometheus, essa consulta e o texto `{{instance}} reiniciou`. Em que momentos da sexta-feira ela responde?

```text saída
19:10  loja-2 reiniciou
19:11  loja-2 reiniciou
```

A loja 2 reiniciou às 19h10. Ela aparece em dois minutos seguidos porque a janela da consulta é de dois minutos. No gráfico aparece a linha, e o degrau que estava ali sem explicação ganha uma.

Outras boas fontes:

- A troca de versão, com `pizzaria_info`.
- Os alertas do Grafana ligados a um painel anotam **sozinhos** quando disparam e quando param.
- Um calendário de campanhas em um banco de dados.

## Escolher o que mostrar

Cada consulta de anotação vira um **botão de liga e desliga** no alto da página. Use uma cor para cada tipo: laranja para deploy, vermelho para incidente, azul para campanha.

## O que anotar

- [ ] Deploy de código e mudança de **configuração**
- [ ] Início e fim de **incidente**
- [ ] Migração de banco e troca de máquina
- [ ] Campanha, feriado, matéria no jornal
- [ ] **Não** anote cada tarefa agendada: vinte riscos por hora escondem o gráfico

> [!nao] Correlação não é culpa
>
> O deploy às 20h05 e o erro às 20h05 podem ser coincidência. A anotação diz **onde olhar primeiro**. A prova vem depois, comparando a versão nova com a antiga.

> [!atencao] Guarde também fora do gráfico
>
> Uma lista de mudanças, com hora e autor, serve a quem não abre o Grafana. O mesmo script pode avisar no chat.
