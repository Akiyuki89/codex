> [!definicao]
>
> O **AWS Control Tower** é uma camada por cima do [Organizations](/conceitos/aws-organizations), do Identity Center, do Config e do CloudTrail. Ele **monta** uma estrutura de várias contas pronta para uso, aplica um conjunto de regras e **avisa** quando alguém sai do combinado.

> [!analogia] A franquia que chega montada
>
> Abrir uma loja do zero exige escolher balcão, alarme, caixa e planta. A **franquia** entrega a loja padrão, com alarme ligado e manual. De tempos em tempos, um fiscal passa e anota o que saiu do padrão. Você ganha velocidade e abre mão de desenhar cada parede.

```animacao
franquia-montada-aws
```

## O que ele monta

```arvore
Raiz
├── Gestao  # conta que paga e manda
├── Security
│   ├── Log-Archive  # registros de todas as contas
│   └── Audit  # equipe de segurança, com leitura
└── Sandbox
    └── sua-primeira-conta
```

Junto, vêm: uma trilha do CloudTrail da organização, gravação do Config, portal de acesso do Identity Center e um conjunto inicial de regras.

Desde a **landing zone 4.0**, de novembro de 2025, cada peça ficou opcional. Quem já tem a organização arrumada pode ligar **só os controles**, sem refazer a casa. Nessa versão, a OU de segurança deixou de ser exigida, e os controles obrigatórios não são mais aplicados sozinhos: você escolhe.

## Os três tipos de controle

| Tipo | Quando age | Com que peça | Exemplo |
| --- | --- | --- | --- |
| **Preventivo** | Na hora do pedido | SCP, RCP, política declarativa | Ninguém desliga a trilha |
| **Detectivo** | Depois, apontando | Regra do [Config](/conceitos/o-que-o-aws-config-registra) | Bucket sem criptografia própria |
| **Proativo** | Antes de criar | [Hook do CloudFormation](/conceitos/barrar-antes-de-criar-controles-proativos-na-aws) | RDS público nem chega a nascer |

O catálogo tem centenas deles, e cada um diz a quais normas ajuda a atender. Não ligue tudo. Cada controle detectivo é uma regra do Config que **custa por avaliação**.

## Fábrica de contas

O *Account Factory* é um formulário: nome, e-mail, OU e quem será o dono. Em cerca de meia hora, a conta nova sai com login, registros e regras. Para pedir contas por código, existe o **AFT** (*Account Factory for Terraform*): um repositório em que cada conta é um arquivo, e o pipeline cria.

## Quanto custa

O Control Tower em si é **gratuito**. A conta vem de quem ele liga:

- **AWS Config**: US$ 0,003 por mudança gravada e US$ 0,001 por avaliação de regra (preço de tabela da Virgínia, em janeiro de 2027).
- **CloudTrail**: a primeira cópia dos eventos de administração é gratuita.
- **S3**: guardar os registros.

Uma conta pequena e parada custa centavos. Uma que cria e destrói milhares de contêineres por dia grava cada interface de rede que nasce, e o Config vira surpresa. Detalhe em [o que o AWS Config registra](/conceitos/o-que-o-aws-config-registra).

## *Drift*: quando saiu do lugar

Alguém move uma conta de OU pelo Organizations, ou edita a SCP do Control Tower na mão. Ele percebe e marca a estrutura como fora do padrão. Até você mandar **consertar** (*repair*) ou registrar a mudança, a fábrica de contas pode parar.

Na versão 4.0, esses avisos saem pelo EventBridge da conta de gestão, e não mais por SNS. Quem tinha um e-mail assinado no tópico antigo precisa refazer o aviso.

## Usar ou não

```ramos
Em que ponto você está?
Uma ou duas contas, um time -> Organizations e três SCPs resolvem
Começando com várias contas e sem especialista -> Control Tower
Organização grande já montada -> Só os controles, pela opção avulsa
Tudo em Terraform, com regras muito próprias -> Organizations direto, ou Control Tower com AFT
```

O motivo para **não** usar é o controle fino. Ele gosta de ser dono das próprias peças. Terraform mexendo nos mesmos recursos vira cabo de guerra, com um desfazendo o que o outro fez.

## Um exemplo de ligar um controle

```bash trecho: rode na sua organização
aws controltower enable-control \
  --control-identifier arn:aws:controlcatalog:::control/CODIGO-DO-CONTROLE \
  --target-identifier arn:aws:organizations::123456789012:ou/o-exemplo/ou-cargas
```

O alvo é sempre uma **OU**, e vale para todas as contas dela, as futuras também. Não há emulação deste serviço, por isso o exemplo vai sem saída.

> [!nao] A região de origem
>
> Na instalação, escolhe-se uma *home region*, e ela não muda depois. Inclua também as regiões onde vocês trabalham. Controles só vigiam as regiões governadas.

> [!atencao] Não mexa por baixo
>
> Apagar na mão o bucket de registros ou o papel `AWSControlTowerExecution` é a causa mais comum de estrutura travada. Mudanças passam pelo Control Tower.
