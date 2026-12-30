> [!definicao]
>
> Um **painel de biblioteca** (*library panel*) é um painel guardado **fora** dos dashboards. Cada página que o usa tem só uma **referência** a ele. Alterar o original altera o quadro em **todas** elas.

> [!analogia] O relógio da estação
>
> Na estação há vinte mostradores, e **um relógio só**, na sala de controle. Acertou lá, os vinte mudam juntos. Se cada plataforma tivesse o próprio relógio, no horário de verão alguém passaria o dia subindo escada.

```animacao
relogio-da-estacao
```

## O problema que ele resolve

O quadro “Pedidos que falham” foi copiado para doze dashboards. Um dia descobre-se que a conta estava errada, porque incluía os testes automáticos. Corrigir em doze lugares leva a tarde, e dois ficam para trás. Agora há **duas versões da verdade**, e a reunião vira uma discussão sobre qual número vale.

## Criar

1. No menu do painel, **More…**, **New library panel**.
2. Dê um nome que se ache na busca: `Pedidos que falham (%)`.
3. Escolha a **pasta**. É ela que diz quem pode ver e quem pode mudar.

Para usar em outra página: **Add**, **Panel** e **Use library panel**.

## O que fica no dashboard

No JSON da página não há consulta nem cores. Só um ponteiro:

```json
{
  "id": 1,
  "libraryPanel": {
    "uid": "falhas",
    "name": "Pedidos que falham"
  }
}
```

## Quem usa

Em **Dashboards**, **Library panels**, cada painel mostra em quantas páginas está. Este está em três:

```text saída
Detalhe da loja
Plantão
Reunião de segunda
```

## Mudar

Ao editar, o Grafana avisa que a mudança afeta outras páginas e pede confirmação. O original, antes e depois:

```text saída
versão 1: erros / total
versão 2: erros_sem_testes / total
```

As três páginas passam a mostrar a conta nova ao serem abertas. **Ninguém precisou tocar nelas.**

Isso é ótimo para corrigir e perigoso para experimentar. Para testar uma ideia, use **Unlink library panel** no menu: aquele quadro vira uma cópia comum, só daquela página.

## Apagar

Enquanto houver quem use, o Grafana recusa:

```json resposta
{
  "message": "the library element has connections"
}
```

## Variáveis

O painel usa `$loja`? Então **cada** dashboard precisa ter uma variável `loja`. Sem ela, a consulta vai com o texto `$loja` e volta vazia.

Combine os nomes na equipe: `loja`, e nunca `store` em uma página e `unidade` em outra. Um nome só para cada [variável](/conceitos/variaveis-em-dashboards), e qualquer painel funciona em qualquer página.

## Biblioteca, repetição ou código?

| Você quer | Use |
| --- | --- |
| O mesmo quadro em **páginas diferentes** | painel de biblioteca |
| O mesmo quadro para **cada loja**, na mesma página | repetição |
| Dashboards inteiros parecidos | código que gera |

Com dashboards em arquivo, a biblioteca atrapalha um pouco: o painel mora no banco do Grafana, e o arquivo só aponta para ele. Quem usa código costuma preferir uma **função** que devolve o painel. O efeito é o mesmo, e fica tudo no Git.

> [!nao] Biblioteca de tudo
>
> Um painel usado em **uma** página não precisa estar aqui. Sessenta itens com nomes parecidos, e ninguém sabe qual é o bom.

> [!atencao] Comece pelos três
>
> Movimento, falhas e demora. São os quadros que se repetem em toda parte, e os que mais doem quando divergem.
