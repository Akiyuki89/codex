> [!definicao]
>
> O **Atlas** é o MongoDB como serviço, na nuvem. Ele se organiza em três níveis: **organização**, **projeto** e **cluster**.

> [!analogia] Condomínio
>
> A **organização** é o condomínio: tem síndico e um boleto só. Cada **projeto** é um prédio, com a sua portaria e a sua lista de visitantes. Os **clusters** são os apartamentos. Quem tem a chave de um prédio não entra no outro.

```animacao
predios-do-condominio-mongodb
```

## Os três níveis

| Nível | Serve para | Fica aqui |
| --- | --- | --- |
| Organização | A empresa | Fatura, pessoas, times, regras gerais |
| Projeto | Um ambiente ou um sistema | Liberação de rede, usuários do banco, alertas |
| Cluster | O banco | Os dados, o tamanho, o backup |

## Como separar

```arvore
loja-boa-vista/          # a organização
├── loja-producao/       # projeto
│   └── principal        # cluster dedicado
├── loja-teste/          # projeto
│   └── homologacao      # cluster Flex
└── estudos/             # projeto
    └── brincadeira      # cluster grátis
```

Produção e teste em **projetos diferentes**: a liberação de rede e os usuários do banco são do projeto. No mesmo projeto, a senha de teste poderia abrir a produção.

## Dois tipos de usuário

| Usuário do Atlas | Usuário do banco |
| --- | --- |
| Entra no **site**, com e-mail | Entra no **MongoDB**, pelo endereço |
| Cria cluster, vê a fatura | Lê e grava fichas |
| É uma pessoa | Costuma ser um programa |

Convidar a Maria para o projeto não cria uma senha de banco para ela. E o contrário também vale.

```ramos
Que papel dar no site?
Só vai olhar gráficos -> Project Read Only
Precisa ver e editar fichas pela tela -> Project Data Access Read/Write
Mexe em tamanho e pausa -> Project Cluster Manager
Manda em tudo do projeto -> Project Owner, para duas pessoas
Cuida da fatura -> Organization Billing Admin
```

> [!nao] Um dono só
>
> Se a única pessoa com `Organization Owner` sai da empresa, recuperar o acesso é um processo lento com o suporte. Tenha **dois** donos, com verificação em duas etapas.

> [!atencao] Nome que diz tudo
>
> `loja-producao`, e não `Project 0`, o nome que ele sugere. Na hora de apagar algo, o nome do projeto na tela é a última coisa que protege você.
