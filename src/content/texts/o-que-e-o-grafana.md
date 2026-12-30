> [!definicao]
>
> O **Grafana** é um site que você instala e que transforma dados em **gráficos**. Ele pergunta os números a uma **fonte**, como o Prometheus, e os desenha. Os dados continuam lá na fonte: o Grafana não guarda nenhum.

> [!analogia] A televisão e o canal
>
> A televisão não produz o jogo nem guarda o filme. Ela **mostra** o que o canal transmite. Dá para trocar de canal, dividir a tela em quatro, mudar o brilho. Se a TV queimar, o jogo **continua acontecendo**.

```animacao
televisao-e-canal
```

## O caminho de um gráfico

Quando a Sol abre a página de pedidos, acontece isto:

1. O navegador pede ao Grafana os quadros da página.
2. O Grafana lê a **consulta** guardada em cada quadro.
3. Ele pergunta ao Prometheus: “a taxa de pedidos das últimas seis horas, por favor”.
4. O Prometheus responde com números.
5. O navegador da Sol **desenha** a linha.

Nada disso acontece se ninguém abrir a página. O Grafana não fica recolhendo dados por conta própria.

## As palavras

| Palavra | O que é |
| --- | --- |
| **Data source** | a fonte: Prometheus, PostgreSQL, Loki… |
| **Painel** (*panel*) | um quadro: um gráfico, um número, uma tabela |
| **Dashboard** | a página que reúne painéis |
| **Consulta** (*query*) | a pergunta que o painel faz |
| **Pasta** (*folder*) | onde os dashboards ficam e quem pode vê-los |

## Muitas fontes, uma tela

Uma lista tirada de uma instalação nova, do que ele já sabe ler sem instalar nada:

```text saída
Alertmanager, Azure Monitor, CloudWatch, Elasticsearch, Google Cloud 
Monitoring, Grafana Pyroscope, Graphite, InfluxDB, Jaeger, Loki, Microsoft 
SQL Server, MySQL, OpenTSDB, PostgreSQL, Prometheus, Tempo, TestData, Zipkin
```

E há centenas de outras para baixar. No mesmo dashboard, um painel pode vir do Prometheus, outro do banco de dados da loja e outro da nuvem.

O tipo mais comum de surpresa boa: a Nina vê, lado a lado, **a queda de vendas**, que está no banco, e **o aumento de erros**, que está no Prometheus.

## O que ele também faz

- **Explore**: um lugar para investigar sem montar página.
- **Alertas**: ele tem o próprio sistema de avisos, que serve para qualquer fonte.
- **Permissões**: quem vê e quem mexe em cada pasta.
- **Histórico de versões** de cada dashboard.

## O que ele não faz

- **Não coleta métricas.** Isso é do Prometheus.
- **Não guarda o passado.** Se a fonte apagou, o gráfico fica vazio.
- **Não conserta dado ruim.** Uma consulta errada vira um gráfico errado muito bonito.

## Os três sabores

| | O que é | Para quem |
| --- | --- | --- |
| **OSS** | código aberto, gratuito, você instala | aprender e a maioria das empresas |
| **Enterprise** | o mesmo, com recursos pagos, como SAML | empresas grandes |
| **Cloud** | já instalado e cuidado por eles | quem não quer manter servidor |

Este curso usa o **OSS**. Tudo que está aqui vale também nos outros dois. A licença é a AGPLv3: usar dentro da empresa é livre, e quem **modifica** o código e oferece como serviço precisa publicar as mudanças.

## Precisa ser com o Prometheus?

Não. Muita gente usa o Grafana só com um banco SQL. E o Prometheus tem uma tela própria, simples, que serve para testar consultas. Os dois andam juntos porque um resolve bem o que o outro não tenta resolver.

> [!nao] Achar que o backup do Grafana salva as métricas
>
> O backup dele guarda dashboards, usuários e permissões. O histórico dos números está no Prometheus e precisa de cuidado separado.

> [!atencao] Veja antes de instalar
>
> O site `play.grafana.org` é um Grafana público, com dezenas de dashboards prontos para clicar. Dez minutos ali valem por muitas páginas de texto.
