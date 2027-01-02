> [!definicao]
>
> Cada serviço da AWS tem dois lados. O **plano de controle** recebe ordens: criar, mudar, apagar, listar. O **plano de dados** faz o trabalho de todo dia: servir o arquivo, responder o DNS, entregar a mensagem. São programas diferentes, e o segundo foi feito para continuar quando o primeiro para.

> [!analogia] O elevador e a administradora
>
> A **administradora** do prédio cadastra moradores, troca senhas, contrata obras. O **elevador** sobe e desce. Se a administradora fecha no feriado, o elevador funciona. Mas quem esqueceu de pegar o crachá novo antes do feriado fica do lado de fora.

```animacao
elevador-e-administradora-aws
```

## Os dois lados, serviço por serviço

| Serviço | Controle | Dados |
|---|---|---|
| EC2 | ligar uma instância nova | a instância que já está ligada |
| S3 | criar um balde, mudar a política | ler e gravar arquivos |
| Route 53 | editar um registro | responder à consulta de nome |
| Lambda | publicar código | executar a função |
| IAM | criar um papel | conferir a permissão de cada chamada |
| Auto Scaling | tudo nele é controle | |

A última linha surpreende: **crescer** é uma ação de controle. Ela depende de mais peças que continuar como está.

## Por que o controle falha mais

Para ligar uma máquina, é preciso achar lugar, criar disco, reservar endereço, conferir cota e registrar tudo. São muitas peças, com estado. Para a máquina **continuar**, nada disso é consultado. Menos peças, menos falhas.

```py pecas.py
def no_ar(pecas, cada=0.9999): return cada ** pecas
for nome, n in (("responder um DNS já cadastrado", 1), ("ligar uma máquina nova", 9)):
    fora = (1 - no_ar(n)) * 365 * 24 * 60
    print(f"{nome:<32} {n} peça(s): {fora:>4.0f} minutos fora por ano")
```

```text aritmética, com um número de peças suposto
responder um DNS já cadastrado   1 peça(s):   53 minutos fora por ano
ligar uma máquina nova           9 peça(s):  473 minutos fora por ano
```

## Os controles que moram em um lugar só

Serviços globais, como IAM, Route 53, CloudFront e Organizations, têm o plano de dados espalhado pelo mundo. O plano de **controle** fica em uma região, e quase sempre é a `us-east-1`, na Virgínia.

**Um problema na Virgínia, e o seu sistema em São Paulo**

```fluxo
Site e API | continuam
Login com papéis já criados | continua
Criar um papel do IAM | pode falhar
Mudar um registro no Route 53 | pode falhar
Publicar uma mudança no CloudFront | pode falhar
```

Seu sistema segue de pé, **desde que** você não precise mudar nada.

## O plano de emergência que depende do que caiu

Um plano muito comum: "se a região falhar, entramos no console, criamos as máquinas na outra e mudamos o DNS". São três ações de controle, em plena crise, no mesmo momento em que milhares de empresas tentam fazer o mesmo.

| Em vez de | Deixe pronto |
|---|---|
| Criar máquinas na hora | o mínimo já ligado, ou capacidade reservada |
| Editar o DNS | um registro com checagem de saúde, que troca sozinho |
| Criar um acesso de emergência | o acesso criado, guardado e testado |
| Baixar a imagem do contêiner da outra região | uma cópia dela em cada região |
| Ler o segredo da outra região | o segredo replicado |

A troca automática do Route 53 funciona porque a **checagem** e a **resposta** são do plano de dados. Editar o registro é do plano de controle.

## Um teste de mesa

Pegue o seu roteiro de emergência, e marque cada passo com C ou D.

```ramos
O passo é de controle?
Não -> bom
Sim, e dá para fazer antes -> faça hoje
Sim, e não dá para evitar -> tenha um segundo caminho, e diga no roteiro
Ninguém sabe -> procure na documentação do serviço; há uma página só sobre isso
```

O acesso é o passo mais esquecido. O login único da empresa também tem uma região de origem. Se ela cair, como você entra? Por isso existe a [conta de emergência](/conceitos/conta-de-emergencia-break-glass-na-aws).

> [!atencao] O sistema que confere a própria existência
>
> Há programas que, ao iniciar, chamam "listar tabelas" ou "criar a fila se não existir". Isso é controle. Em um dia ruim, a aplicação não sobe, embora o banco e a fila estejam ótimos. Crie os recursos na publicação, e deixe o programa apenas usá-los.
