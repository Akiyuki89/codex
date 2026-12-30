> [!definicao]
>
> O **Explore** é uma tela do Grafana para **fazer perguntas soltas**. Você escreve uma consulta, vê o resultado, muda, tenta de novo. Não há página a montar nem nada a salvar.

> [!analogia] O mapa e a lanterna
>
> O **mapa** mostra as trilhas que alguém já percorreu. Quando você ouve um barulho **fora da trilha**, o mapa não ajuda. Aí se acende a **lanterna**: aponta para um lado, para outro, e segue a pista.

```animacao
mapa-e-lanterna
```

## A tela

No menu, **Explore**. Os elementos:

- **A fonte de dados**, no alto.
- **A consulta**, com *Builder* ou *Code*, e **Add query** para somar outra.
- **Graph** embaixo, com *Lines*, *Bars*, *Points*.
- **Table** e **Raw**, com os números.
- **Split**, para dividir a tela em duas.
- **Query history**, com tudo que você já perguntou.

Um atalho: em qualquer painel de um dashboard, os três pontinhos e **Explore** trazem a consulta já pronta.

## Uma investigação

Sexta, 20h30. O aviso chegou: **pedidos falhando**. Vamos seguir a pista mudando uma coisa por vez.

**1. É verdade? Quanto?**

```promql
  sum(rate(http_requests_total{rota="/pedidos", status=~"5.."}[5m]))
/ sum(rate(http_requests_total{rota="/pedidos"}[5m]))
```

```text resposta
{} => 0.056
```

É verdade: mais de 5%.

**2. Em todas as lojas?** Acrescente `by (instance)` dos dois lados:

```text resposta
{instance="loja-1"} => 0.092
{instance="loja-2"} => 0
```

**Só na loja 1.** Metade das causas possíveis acaba de ser descartada. O serviço de pagamento, por exemplo, atende as duas.

**3. Só ao fazer pedidos?** Fixe a loja e quebre por rota:

```promql
  sum by (rota) (rate(http_requests_total{instance="loja-1", status=~"5.."}[5m]))
/ sum by (rota) (rate(http_requests_total{instance="loja-1"}[5m]))
```

```text resposta
{rota="/cardapio"} => 0
{rota="/pedidos/:id"} => 0.00676
{rota="/promocoes"} => 0
{rota="/pedidos"} => 0.092
```

O cardápio abre bem. O problema está em **gravar**.

**4. Desde quando?** O gráfico responde. Os valores da loja 1 a cada cinco minutos, em porcentagem:

```text saída
0  0.88  0.83  0  6.67  14.04  7.26  15.13  9.23
```

Começou **logo depois das 20h05**.

**5. O que mais há de diferente na loja 1?** Agora saímos dos pedidos:

```promql
node_filesystem_avail_bytes / node_filesystem_size_bytes
```

```text resposta
{instance="loja-1", job="maquinas", mountpoint="/"} => 0.082
{instance="loja-2", job="maquinas", mountpoint="/"} => 0.519
```

Só 8% de disco livre na loja 1. É uma **pista forte**: gravar falha, e o disco está acabando. Ainda não é prova. O próximo passo é ler os **logs** da loja 1 a partir das 20h05.

Cinco perguntas, dois minutos. Nenhum dashboard teria essas cinco, na ordem certa.

## O método

1. **Confirme** com o número do cliente.
2. **Quebre** por um rótulo de cada vez: loja, rota, versão.
3. Se um valor **se destaca**, fixe-o no filtro e quebre pelo próximo.
4. Ache a **hora exata** em que começou.
5. Pergunte o que **mais** mudou naquela hora.

## Dois lados

O botão **Split** abre uma segunda consulta ao lado. Ligando a sincronização do tempo, o zoom de um vale para o outro. É perfeito para comparar as duas lojas ou para pôr **métricas** de um lado e **logs** do outro.

## Guardar o caminho

- O **endereço** da página contém a consulta e o período. Mande no chat, e a outra pessoa vê a mesma tela.
- Escolha um período **fixo** antes de copiar.
- **Add**, no alto, leva a consulta para um dashboard, se ela merecer ficar.

## Quando virar painel

Se você fez a mesma pergunta no Explore pela **terceira vez**, ela é um painel. Se foi só daquela noite, deixe ir. Dashboards cheios nascem de investigações antigas que alguém quis guardar.

> [!nao] Mudar duas coisas ao mesmo tempo
>
> Trocar o filtro e a janela juntos impede saber qual dos dois mudou o resultado. Uma alteração, um olhar.

> [!atencao] Escreva enquanto anda
>
> Cole no canal do incidente cada consulta com uma linha: “só na loja 1”, “começou 20h05”. O relatório do dia seguinte já sai quase pronto.
