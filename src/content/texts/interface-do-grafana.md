> [!definicao]
>
> A **interface** do Grafana tem três regiões: o **menu** à esquerda, a **barra do alto** com a busca e o **conteúdo** no meio. Aprendendo o relógio e a busca, você já se vira.

> [!analogia] O painel do avião
>
> Um passageiro que entra na cabine vê duzentos botões e desiste. O piloto usa **meia dúzia** o tempo todo, e sabe onde procurar o resto. Este artigo é sobre a meia dúzia.

```animacao
painel-do-aviao
```

## O menu

Os nomes são os da versão 13, em inglês:

| Item | Serve para |
| --- | --- |
| **Bookmarks**, **Starred** | atalhos e dashboards favoritos |
| **Dashboards** | a lista de páginas e pastas |
| **Explore** | investigar sem montar página |
| **Alerting** | regras, destinos e silêncios |
| **Connections** | cadastrar fontes de dados |
| **Administration** | usuários, times, plugins, configurações |

Você talvez veja menos itens. O menu mostra só o que a sua conta **pode** usar.

## A busca

**Ctrl+K** abre uma caixa. Digite parte do nome de um dashboard, de uma pasta ou de uma ação, como “new dashboard”. É muito mais rápido do que navegar pelas pastas.

## Dentro de um dashboard

No alto, à direita, ficam os controles que valem para a página **inteira**:

- **O relógio**: o período. “Last 6 hours” quer dizer as últimas seis horas, sempre andando.
- **A lupa com sinal de menos**: afasta o zoom, dobrando o período.
- **As duas setas**: recarregar. Ao lado, de quanto em quanto tempo recarregar sozinho.
- **Compartilhar**: copia um endereço.
- **Edit**: entra no modo de edição.

### O relógio, com calma

Aceita três formas:

```text
now-6h   até  now         as últimas seis horas
now/d    até  now         hoje, desde a meia-noite
2026-12-18 14:30:00  até  2026-12-18 20:30:00
```

A barra `/d` arredonda para o começo do dia. `now-1d/d` até `now-1d/d` é **ontem inteiro**.

O período aparece no endereço da página. Ao mandar o link de um incidente, escolha um período **fixo**. Com “últimas 6 horas”, quem abrir amanhã verá outra coisa. As teclas `t` e `a`, uma depois da outra, fixam o período atual.

## Dentro de um painel

- **Passe o mouse** na linha: aparece o valor de cada série naquele instante.
- **Arraste** de um lado ao outro: zoom naquele pedaço, na página toda.
- **Clique em um nome na legenda**: mostra só ele. Com Ctrl, soma mais um.
- **Três pontinhos** no canto do quadro: o menu do painel.

O menu do painel traz *View* (tela cheia), *Edit*, *Share*, *Explore* e *Inspect*. O **Inspect** é o mais útil para aprender: mostra os números crus por trás do desenho e deixa baixar em planilha.

## Atalhos que valem a pena

| Tecla | Faz |
| --- | --- |
| `Ctrl+K` | busca |
| `?` | mostra todos os atalhos |
| `v`, com o mouse no painel | tela cheia |
| `e`, com o mouse no painel | editar |
| `p` e depois `x` | levar a consulta para o Explore |
| `t` e depois `-` | afastar o zoom |
| `t` e depois `a` | transformar “últimas 6 horas” em horário fixo |
| `Esc` | voltar |

## Idioma, tema e fuso

Clique na sua foto, no canto, e em **Profile**. Lá estão o idioma, que inclui **português do Brasil**, o tema claro ou escuro e o **fuso horário**.

O fuso merece atenção. Por padrão, cada pessoa vê a hora do **próprio navegador**. Se metade da equipe está em outro país, “caiu às 20h05” vira discussão. Em um incidente, combine o fuso ou fixe um no dashboard.

O Prometheus guarda tudo em UTC. O Grafana converte só na hora de mostrar.

## Quando algo parece errado

- **“No data”**: a consulta voltou vazia. Confira o período antes de mais nada.
- **Triângulo vermelho** no canto do painel: a fonte devolveu erro. Clique nele para ler.
- **Gráfico com buracos**: a métrica não foi recolhida naqueles momentos.

> [!nao] Recarregar a cada 5 segundos em tela de parede
>
> Um dashboard de 30 painéis vira 360 consultas por minuto, o dia inteiro. Para uma TV, 1 minuto basta.

> [!atencao] Favorite três
>
> Clique na estrela dos três dashboards que você mais abre. Eles passam a aparecer em **Starred**, no menu, e na página inicial.
