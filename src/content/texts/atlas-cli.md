> [!definicao]
>
> O **Atlas CLI** é o programa `atlas`, que conversa com o Atlas pelo terminal.

> [!analogia] Pedido por mensagem
>
> Você pode ir ao balcão e apontar cada item. Ou mandar **a mesma mensagem de sempre**: "duas grandes, sem cebola". Fica escrita, e qualquer um da casa pode mandar igual.

```animacao
pedido-por-mensagem-mongodb
```

## Instalar e entrar

```bash trecho
brew install mongodb-atlas-cli        # Mac. No Linux, apt ou yum, com o repositório da MongoDB
atlas auth login
```

O `login` abre o navegador e mostra um código para confirmar.

## Do zero ao banco

```bash trecho
atlas setup --clusterName estudo --provider AWS --region SA_EAST_1
```

Ele cria um cluster grátis, libera o seu IP, cria um usuário e já abre o [mongosh](/conceitos/mongosh). Guarde a senha que ele mostra.

## Os comandos do dia a dia

| Quero | Comando |
| --- | --- |
| Ver os clusters | `atlas clusters list` |
| O endereço de conexão | `atlas clusters connectionStrings describe estudo` |
| Pausar e religar | `atlas clusters pause estudo` / `start` |
| Liberar o meu IP | `atlas accessLists create --currentIp` |
| Foto agora, antes de mexer | `atlas backups snapshots create estudo --desc "antes da v2"` |
| Índices sugeridos | `atlas performanceAdvisor suggestedIndexes list` |

Acrescente `--output json` e use o `jq`, ou `--projectId` para escolher o projeto.

## Vários projetos

```bash trecho
atlas config init --profile producao
atlas clusters list --profile producao
```

Cada **perfil** guarda a sua conta e o seu projeto. Escreva o nome no comando: assim, ninguém pausa a produção achando que é o teste.

## O Atlas na sua máquina

```bash trecho
atlas local setup dev
```

Sobe, com Docker, um MongoDB com a **busca** e a **busca vetorial**, sem conta e sem internet. É o jeito mais curto de testar índices de busca.

```ramos
Que ferramenta?
Uma olhada, uma vez -> O site
Tarefa repetida, script -> Atlas CLI
O ambiente inteiro, com histórico -> Terraform
Gravar e buscar fichas -> mongosh, e não o Atlas CLI
```

> [!nao] A sua conta dentro do servidor
>
> Um script que roda sozinho não deve usar o seu login. Crie uma **conta de serviço** no projeto, com o papel mínimo, e guarde o segredo no cofre da automação.

> [!atencao] `--help` em qualquer ponto
>
> `atlas clusters --help`, `atlas backups restores start --help`. Os comandos ganham opções a cada mês, e a ajuda do programa instalado é a que vale.
