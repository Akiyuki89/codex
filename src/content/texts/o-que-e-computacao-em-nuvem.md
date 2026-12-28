> [!definicao]
>
> **Computação em nuvem** (*cloud computing*) é usar computadores, discos e programas de outra empresa pela internet, **pagando pelo uso**. Você não compra a máquina: aluga, usa e devolve.

> [!analogia] O guarda-sol da praia
>
> Dá para comprar guarda-sol e cadeira, carregar tudo no carro e guardar em casa o ano inteiro. Ou dá para **alugar na areia**: chegou, pagou pelas horas, sentou. Vieram mais quatro amigos? Mais quatro cadeiras. Foram embora? Devolve. A nuvem é a barraca que aluga.

```animacao
guarda-sol-alugado-digitalocean
```

## O problema que ela resolve

Um site precisa morar em algum computador ligado o tempo todo. Esse computador se chama **servidor**. Sem nuvem, você teria de:

- comprar a máquina antes de saber se o site vai dar certo;
- pagar luz, internet e refrigeração;
- trocar o disco às três da manhã, quando ele queimar;
- comprar outra se o movimento dobrar, e ficar com ela parada se o movimento cair.

Na nuvem, uma empresa mantém galpões cheios de servidores, os **datacenters**. Você pede um pedaço pela internet e ele aparece em minutos.

## Quatro jeitos de alugar

| Nome | O que você recebe | Pense em |
| --- | --- | --- |
| **IaaS** (*Infrastructure as a Service*) | A máquina vazia, com sistema operacional | Casa vazia: você mobília |
| **PaaS** (*Platform as a Service*) | Um lugar que pega seu código e põe no ar | Quarto de hotel: arrumado todo dia |
| **FaaS** (*Function as a Service*) | Um trecho de código que roda quando chamam | Táxi: só paga a corrida |
| **SaaS** (*Software as a Service*) | O programa pronto | E-mail na internet, planilha no navegador |

Descendo a tabela, você faz menos e também escolhe menos. Não existe o melhor: existe o que combina com o problema.

## Palavras que vão aparecer sempre

| Palavra | Quer dizer |
| --- | --- |
| **Provedor** | A empresa dona da nuvem |
| **Máquina virtual** (VM) | Um computador inteiro feito de software, dentro de um computador maior |
| **Recurso** | Qualquer coisa que você cria e que pode aparecer na conta: servidor, disco, banco |
| **Escalar** | Aumentar ou diminuir conforme o movimento |
| **Gerenciado** | O provedor instala, atualiza e conserta; você só usa |

## VPS é nuvem?

Uma **VPS** (*Virtual Private Server*) é uma máquina virtual alugada, em geral por mês. A nuvem também oferece isso, e acrescenta o resto: rede privada, balanceador, banco gerenciado, cobrança por segundo e uma **API**, que deixa um programa criar e apagar tudo sozinho.

> [!sim] Combina com nuvem
>
> Movimento que varia, projeto que está começando, equipe pequena e tudo que precise crescer sem comprar equipamento.

> [!nao] Pense duas vezes
>
> Uso alto e constante por anos pode sair mais barato em máquina própria. E dados com exigência legal de local precisam de um provedor com datacenter no lugar certo.

> [!atencao] Alugado não quer dizer esquecido
>
> O guarda-sol esquecido na areia continua contando hora. Na nuvem é igual: um recurso ligado sem uso **aparece na fatura**. Criou para estudar? Apague no mesmo dia.
