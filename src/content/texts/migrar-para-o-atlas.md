> [!definicao]
>
> **Migrar** é levar os dados do seu MongoDB para um cluster do Atlas, perdendo o **mínimo de tempo** com o sistema parado.

> [!analogia] Mudança com a loja aberta
>
> Você leva o estoque aos poucos, durante semanas. O que vende na loja velha é anotado e reposto na nova. No dia, fecha **dez minutos**, confere a última caixa e abre no endereço novo.

```animacao
loja-que-muda-de-endereco-mongodb
```

## Dois caminhos

| | Dump e restore | Migração ao vivo |
| --- | --- | --- |
| Tamanho | Até umas dezenas de GB | Qualquer |
| Sistema parado | O tempo da cópia inteira | Minutos |
| Precisa de réplica na origem | Não | Sim |
| Destino | Qualquer plano | Dedicado (M10 ou mais) |

## Banco pequeno

```bash trecho
mongodump --uri "mongodb://servidor-velho/loja" --gzip --archive=loja.gz
mongorestore --uri "mongodb+srv://chefe@principal.abc12.mongodb.net" --gzip --archive=loja.gz
```

Pare as gravações **antes** do dump. O que entrar depois fica para trás.

## Ao vivo

**Os passos**

```fluxo
Cópia inicial, com o sistema no ar -> O oplog mantém os dois iguais -> Pare as gravações -> Espere o atraso zerar -> Troque o endereço
```

No Atlas, é o botão *Migrate Data* do cluster. Ele precisa alcançar o seu servidor pela rede e de um usuário com permissão de backup e de leitura do oplog. Entre servidores próprios, ou para mais controle, existe o **mongosync**.

## Antes do dia

- A **versão** do destino aceita a da origem?
- Os índices e as opções das coleções foram junto?
- O **driver** aceita endereços `mongodb+srv`?
- Os IPs da aplicação estão liberados?
- Os usuários do banco **não** vão na migração: crie-os antes.
- Ensaie com uma cópia, e **cronometre**.

```ramos
No dia, algo deu errado
Antes de liberar as gravações no novo -> Volte o endereço antigo. Nada se perdeu
Depois de liberar -> O velho está atrasado. Só volte se tiver planejado copiar no sentido contrário
Está lento -> Memória fria. Espere aquecer antes de desistir
```

## Depois

Deixe o servidor velho **ligado e só para leitura** por uma ou duas semanas. Compare contagens, olhe os alertas. Só então apague, com um último backup guardado.

> [!nao] Trocar o endereço em quinze lugares
>
> A API, o robô, o relatório, o script do estagiário. Um que ficou para trás continua gravando no **velho**. Liste quem conecta, pelo `appName` no log, antes do dia.

> [!atencao] Vindo de um banco relacional
>
> Para PostgreSQL, MySQL, Oracle ou SQL Server, a MongoDB tem o **Relational Migrator**, que ajuda a redesenhar as tabelas em fichas. Copiar tabela por tabela, sem redesenhar, traz o pior dos dois mundos.
