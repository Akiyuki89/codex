> [!definicao]
>
> A **Steam** é a maior loja de jogos para computador. Quem publica usa o **Steamworks**, o painel da Valve, para enviar o jogo, montar a página e receber. O processo é aberto a qualquer pessoa, e tem prazos que pegam muita gente de surpresa.

> [!analogia] A barraca na feira
>
> Para vender na feira grande, paga-se o ponto, mostra-se o documento e espera-se o **fiscal**. Quem chega no domingo, às oito, com a mercadoria no carro, **não abre** naquele domingo. Quem montou a barraca duas semanas antes já tem gente perguntando o preço.

```animacao
barraca-na-feira-cpp
```

## Quanto custa

| | Valor, em dezembro de 2026 |
| --- | --- |
| Taxa por jogo | US$ 100, devolvidos quando o jogo passa de US$ 1.000 |
| Parte da loja | 30% das vendas, e menos depois dos primeiros US$ 10 milhões |

A taxa é da documentação da Steamworks. A divisão das vendas vem de reportagens, e vale confirmar no contrato.

Desconte ainda impostos, devoluções e a conversão do dólar. Uma conta prudente para começar: do preço cheio, conte com **metade**.

## Os prazos

**Do cadastro ao lançamento**

```fluxo
Cadastro e dados fiscais -> Pagar a taxa -> Montar a página -> Revisão da página -> Página no ar, "Em breve" -> Enviar o jogo -> Revisão -> Você aperta lançar
```

| Regra | Tempo |
| --- | --- |
| Entre pagar a taxa e poder lançar | A documentação mais nova fala em 30 dias |
| Página "Em breve" antes do lançamento | Pelo menos 2 semanas |
| Revisão da página | De 3 a 5 dias úteis, e peça com uma semana de folga |
| Mudar a data com menos de 14 dias | Só falando com eles |

O jogo **não** se lança sozinho. Alguém aperta o botão, no dia.

## Enviar os arquivos

O programa `steamcmd` manda uma pasta. Um arquivo de texto diz o quê:

```text trecho: app_build.vdf
"AppBuild"
{
    "AppID" "1000"
    "Desc" "versao 1.0.3"
    "ContentRoot" "./entrega"
    "Depots" { "1001" { "FileMapping" { "LocalPath" "*" "DepotPath" "." "Recursive" "1" } } }
}
```

Os números são de exemplo. Um **depósito** é um pacote de arquivos: um para Windows, um para Linux. Envie primeiro para um **galho** de teste, jogue, e só então passe para todos. A [integração contínua](/conceitos/integracao-continua-para-cpp) pode fazer o envio.

## O SDK, e o que vem de graça

Conquistas, salvar na nuvem, amigos, placar, controle configurável e Workshop. Nada disso é obrigatório. Deixe o jogo **funcionar sem** a Steam aberta, isolando as chamadas atrás de uma classe sua. Você vai agradecer quando for para outra loja.

## Inteligência artificial

O formulário da página pergunta se há **conteúdo feito por IA** que o jogador vê ou ouve. Há duas respostas: feito antes do lançamento, ou gerado durante o jogo. Em janeiro de 2026, a Valve esclareceu que ferramentas de apoio ao trabalho, nos bastidores, não entram nessa declaração.

## Steam Next Fest

É um festival de **demonstrações**, algumas vezes por ano. Cada jogo participa **uma vez**, antes de lançar. Guarde para a edição mais próxima do lançamento, com a demo já testada por estranhos.

> [!nao] Devoluções
>
> O jogador pode pedir o dinheiro de volta em um prazo, conforme o tempo jogado. Se muitos devolvem, a página prometeu algo que o jogo não entrega. Leia os motivos.

> [!atencao] Não lance na véspera da grande promoção
>
> O seu jogo some no meio de milhares. Veja o calendário de promoções na Steamworks e escolha uma terça-feira sem graça.
