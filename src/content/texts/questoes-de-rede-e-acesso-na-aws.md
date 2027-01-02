> [!definicao]
>
> Rede e acesso são a base de quase toda questão da AWS, e de quase todo problema no trabalho. Aqui há **sete casos**. Em cada um, leia, escolha, **escreva o motivo** e só então abra a resposta.

> [!analogia] O detetive e a porta
>
> O detetive não pergunta "quem eu acho que foi?". Ele pergunta "quem **não pode** ter sido?". Quem estava em outra cidade sai da lista. Quem não tinha a chave sai também. Sobram dois, e aí vale olhar de perto. Questão de múltipla escolha se resolve igual.

```animacao
detetive-e-suspeitos-aws
```

## 1. A resposta que não volta

Um servidor em sub-rede privada precisa baixar atualizações da internet. Há um NAT Gateway na sub-rede pública, e o grupo de segurança permite toda saída. A NACL da sub-rede privada permite saída na porta 443 e **nenhuma entrada**. O download não funciona. O que corrigir?

- **A.** Liberar a entrada na porta 443 no grupo de segurança
- **B.** Liberar a entrada nas portas altas, de 1024 a 65535, na NACL
- **C.** Dar um endereço público ao servidor
- **D.** Criar uma rota para o Internet Gateway

> [!resposta] Resposta: B
> A NACL não lembra da conversa. A resposta do site chega em uma porta alta, e precisa de permissão própria. O grupo de segurança **lembra**, então a letra A é desnecessária. C e D tirariam o servidor do lugar protegido, e a NACL continuaria barrando.

## 2. Banco só para a aplicação

O banco deve aceitar conexões **apenas** dos servidores da aplicação, que aumentam e diminuem sozinhos. Qual é a melhor regra de entrada no grupo de segurança do banco?

- **A.** Porta 5432, origem: a faixa da VPC inteira
- **B.** Porta 5432, origem: a lista de endereços dos servidores
- **C.** Porta 5432, origem: o grupo de segurança da aplicação
- **D.** Porta 5432, origem: a faixa da sub-rede pública

> [!resposta] Resposta: C
> Quem usa aquele grupo entra, seja qual for o endereço. A letra B quebra no próximo servidor novo. A letra A deixa entrar tudo o que existe na rede. A D libera uma sub-rede que nem deveria ter a aplicação.

## 3. Dois "sim" e um "não"

Uma pessoa tem uma política que permite `s3:*`. Ela está em um grupo que **nega** `s3:DeleteObject`. A política do balde permite que ela apague. Ela consegue apagar?

- **A.** Sim: duas permissões contra uma negação
- **B.** Sim: a política do balde vale mais
- **C.** Não: uma negação explícita vence sempre
- **D.** Depende de qual política é mais nova

> [!resposta] Resposta: C
> Não há votação nem ordem. Uma negação que se aplica encerra a decisão. Veja [como a AWS decide](/conceitos/como-a-aws-decide-permitir-ou-negar).

## 4. O programa na instância

Um programa no EC2 precisa ler uma tabela do DynamoDB. Qual é a forma recomendada?

- **A.** Criar um usuário do IAM e pôr a chave em um arquivo de configuração
- **B.** Guardar a chave em uma variável de ambiente
- **C.** Associar um papel à instância, com permissão só naquela tabela
- **D.** Usar a chave do usuário raiz, guardada no Secrets Manager

> [!resposta] Resposta: C
> O papel entrega credenciais que vencem e se renovam sozinhas. A e B deixam uma chave fixa para vazar. A D usa a conta raiz, que nem deveria ter chave. Guardar bem um segredo errado continua errado.

## 5. Duas contas

A conta de relatórios precisa ler um balde da conta da loja. Na conta de relatórios, a pessoa tem permissão de leitura naquele balde. Mesmo assim, recebe `AccessDenied`. O que falta?

- **A.** Tornar o balde público
- **B.** Uma política no balde, na conta da loja, que permita a outra conta
- **C.** Ligar as duas VPCs
- **D.** Um usuário com o mesmo nome na outra conta

> [!resposta] Resposta: B
> Entre contas, **os dois lados** precisam permitir: quem pede e o dono. A letra A abriria para o mundo. O S3 não depende da ligação entre VPCs. Se o balde for cifrado com chave própria, a política da **chave** também precisa permitir.

## 6. Sem sair para a internet

Uma função da Lambda dentro da VPC, em sub-rede sem saída para a internet, precisa ler um segredo no Secrets Manager. A empresa proíbe NAT Gateway.

- **A.** Gateway endpoint do Secrets Manager
- **B.** Interface endpoint do Secrets Manager
- **C.** VPC Peering com a AWS
- **D.** Liberar a porta 443 no grupo de segurança da função

> [!resposta] Resposta: B
> Gateway endpoint existe para **S3 e DynamoDB**. Os demais serviços usam interface endpoint, cobrado por hora e por zona. A letra D ajuda a sair da função, mas não há caminho para ir a lugar nenhum.

## 7. Ninguém desliga o registro

Uma empresa com 30 contas quer garantir que **nem os administradores** das contas desliguem o CloudTrail.

- **A.** Uma política do IAM em cada administrador
- **B.** Uma SCP na organização que nega `cloudtrail:StopLogging` e `cloudtrail:DeleteTrail`
- **C.** Um alarme que avisa quando for desligado
- **D.** Uma permissions boundary na conta de gestão

> [!resposta] Resposta: B
> A SCP vale para todos na conta, inclusive administradores e o usuário raiz das contas-membro. O administrador removeria a política da letra A. A C avisa depois. A D limita identidades de outra conta, e não estas. Some a isso a trilha da organização, que as contas não conseguem alterar.

## Como foi?

```ramos
Quantas você acertou, com o motivo certo?
6 ou 7 -> siga para armazenamento e banco
4 ou 5 -> releia os artigos das que errou, e refaça em três dias
Até 3 -> volte à VPC e ao IAM com a mão na massa; não é falta de memória
Acertou, e o motivo era outro -> conte como erro
```

> [!atencao] "Mais seguro" nem sempre é a resposta
>
> Muita questão traz uma opção com segurança de sobra: firewall dedicado, chave em hardware, três camadas. Se o enunciado pede "o menor esforço" e uma regra resolve, a fortaleza está errada.
