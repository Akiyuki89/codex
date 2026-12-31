> [!definicao]
>
> **Criptografia em repouso** (*at rest*) é guardar os arquivos do banco **embaralhados** no disco. O servidor tem a chave e os lê. Quem levar o disco, não.

> [!analogia] Diário com cadeado
>
> Se roubarem a mochila, o diário está fechado. Mas, enquanto **você** o lê, com o cadeado aberto, quem olhar por cima do ombro lê junto. O cadeado protege o diário **guardado**.

```animacao
diario-com-cadeado-mongodb
```

## Contra o quê

| Alguém... | Protege? |
| --- | --- |
| Leva o disco ou o servidor desligado | Sim |
| Acha um disco descartado | Sim |
| Copia o arquivo de um snapshot | Sim, se a chave não foi junto |
| Entra com uma senha roubada | **Não** |
| Lê a memória do servidor ligado | Não |

Para os dois últimos, existem a [criptografia de campo](/conceitos/criptografia-de-campo-no-cliente) e os [papéis](/conceitos/usuarios-e-papeis-no-mongodb).

## Onde você está

```ramos
Como ligar
Atlas -> Já está ligada. Clusters dedicados aceitam uma chave sua, no AWS KMS, Azure ou Google
MongoDB Enterprise -> O próprio banco criptografa, com a chave em um serviço KMIP
MongoDB Community -> Criptografe o disco: LUKS no Linux, ou o disco da nuvem
Docker no servidor -> O volume mora no disco. Criptografe o disco
```

## No Linux, com LUKS

Em um disco **novo e vazio**, separado para os dados:

```bash trecho
sudo cryptsetup luksFormat /dev/sdb          # apaga o disco inteiro
sudo cryptsetup open /dev/sdb mongo-dados
sudo mkfs.xfs /dev/mapper/mongo-dados
sudo mount /dev/mapper/mongo-dados /var/lib/mongodb
```

Atenção ao primeiro comando: ele **apaga** o que houver em `/dev/sdb`. Confira o nome do disco com `lsblk` antes.

Nas nuvens, marque "criptografar" ao criar o disco. Em várias contas, já é o padrão, e o custo em velocidade é quase nenhum.

## As cópias de segurança

O `mongodump` lê pelo banco, e o arquivo sai **legível**, mesmo com o disco criptografado. Embaralhe a cópia também. Aqui, com uma cópia de verdade:

```js mongosh
db.clientes.insertOne({ _id: 1, nome: "Ana Souza" }).acknowledged
```

```bash copiar.sh
mongodump --db loja --archive | openssl enc -aes-256-cbc -pbkdf2 -pass file:chave.txt -out copia.enc
```

```bash
openssl rand -base64 32 > chave.txt
bash copiar.sh
grep -c "Ana Souza" copia.enc
openssl enc -d -aes-256-cbc -pbkdf2 -pass file:chave.txt -in copia.enc | grep -ac "Ana Souza"
```

```text saída
0
1
```

No arquivo embaralhado, o nome não aparece nenhuma vez. Com a chave, aparece.

> [!nao] A chave ao lado do cadeado
>
> `chave.txt` no mesmo disco, ou no mesmo balde da nuvem, desfaz a proteção. Guarde-a em um serviço de segredos, em **outra** conta se possível.

> [!atencao] Perdeu a chave, perdeu os dados
>
> Não existe "esqueci minha senha" aqui. Guarde uma segunda cópia da chave em um lugar diferente e [ensaie a restauração](/conceitos/ensaiar-restauracao-do-mongodb) **com ela**.
