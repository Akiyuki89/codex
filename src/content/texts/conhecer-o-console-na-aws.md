> [!definicao]
>
> O **console** é o site onde você vê e controla a conta. Ele reúne a tela de mais de 200 serviços. Ninguém conhece todas: a maioria das pessoas usa umas dez.

> [!analogia] O painel do galpão
>
> No galpão novo da Jandira há um **painel com centenas de botões**. Assusta, até ela notar que a parede tem uma placa: *setor: São Paulo*. Trocou a placa, trocaram as luzes. Os botões são os mesmos, e mostram **outro galpão**.

```animacao
painel-do-galpao-aws
```

## As cinco partes que importam

| Onde | O que é | Para que serve |
|---|---|---|
| No alto, ao centro | busca (Alt+S) | achar serviço, recurso e documentação |
| No alto, à direita | **região** | qual lugar do mundo você está vendo |
| No alto, mais à direita | conta e identidade | em que conta você está e quem é |
| Ícone `>_` | [CloudShell](/conceitos/aws-cloudshell) | um terminal pronto, já com login |
| Página inicial | widgets | custo do mês, avisos, visitados há pouco |

## "Apagaram o meu servidor!"

Não apagaram. Você criou em São Paulo e está olhando a Virgínia. Quase tudo na AWS **mora em uma região**, e a tela mostra uma por vez.

Dá para ver acontecer pela linha de comando. Uma fila de mensagens criada em São Paulo:

```bash
aws sqs create-queue --queue-name quitanda-pedidos --region sa-east-1 >/dev/null

echo "São Paulo:"; aws sqs list-queues --region sa-east-1 --query 'length(QueueUrls || `[]`)'
echo "Virgínia:";  aws sqs list-queues --region us-east-1 --query 'length(QueueUrls || `[]`)'
```

```text saída
São Paulo:
1
Virgínia:
0
```

A mesma conta, a mesma pessoa, e a fila só existe em um lugar. Alguns serviços são globais e não têm esse problema: IAM, CloudFront e Route 53. A lista está em [serviços globais, regionais e zonais](/conceitos/servicos-globais-regionais-e-zonais-na-aws).

Para procurar em **todas** as regiões de uma vez, use o **AWS Resource Explorer**, que também responde na busca do alto da tela.

## O que o botão faz por baixo

Cada botão do console manda um pedido para a mesma API que a linha de comando usa. "Criar fila" no site é o `create-queue` acima. Quatro portas, uma só sala:

```arvore
api-da-aws/ # a única sala
├── console # você clica
├── aws-cli # você digita
├── sdk # o seu programa chama
└── terraform-ou-cdk # um arquivo descreve
```

Por isso toda ação fica registrada no [CloudTrail](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail), venha de onde vier.

## Quando sair do console

O console é ótimo para **olhar e aprender**. Para **criar** o que vai durar, ele tem um defeito: ninguém sabe repetir 47 cliques. Depois que entender um serviço na tela, descreva-o em [Terraform ou CDK](/conceitos/terraform-ou-cdk). Aí o ambiente de teste nasce igual ao de produção.

> [!atencao] Duas abas, duas contas
>
> Com várias contas, é fácil apagar algo na errada. Ligue a opção de **várias sessões** do console, use uma cor por conta e leia o nome no alto à direita antes de confirmar qualquer exclusão.
