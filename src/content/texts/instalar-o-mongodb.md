> [!definicao]
>
> Instalar o MongoDB é colocar o programa **`mongod`** no computador e pedir ao sistema que o mantenha ligado, como um **serviço**.

> [!analogia] Geladeira nova
>
> Ela chega, você tira da caixa, liga na tomada e confere se gelou. A partir daí, fica ligada sozinha. Você só abre a porta quando precisa. O serviço do MongoDB é essa geladeira: está sempre ligado, em silêncio.

```animacao
geladeira-nova-mongodb
```

## Windows

1. Abra a página de download do **MongoDB Community Server** no site oficial.
2. Baixe o pacote **msi** e abra.
3. Escolha **Complete**.
4. Deixe marcado **Install MongoD as a Service**, para ele ligar com o Windows.
5. Deixe marcado **Install MongoDB Compass**, o programa de [janelas](/conceitos/compass-do-mongodb).
6. Baixe e instale o [mongosh](/conceitos/mongosh), que vem separado.

Os dados ficam em `C:\Program Files\MongoDB\Server\9.0\data`, a menos que você escolha outro lugar.

## macOS

Com o Homebrew instalado:

```bash
brew tap mongodb/brew
brew trust mongodb/brew
brew update
brew install mongodb-community
brew services start mongodb-community@9.0
```

O `brew trust` existe a partir do Homebrew 6: ele pede que você diga que confia no canal da MongoDB.

## Ubuntu

O Ubuntu não traz a versão oficial. Você cadastra o endereço da MongoDB e a chave que prova que os pacotes são dela:

```bash
sudo apt-get install -y gnupg curl
curl -fsSL https://pgp.mongodb.com/server-9.asc | \
  sudo gpg -o /usr/share/keyrings/mongodb-server-9.gpg --dearmor
```

Cadastre o repositório. Este é para o Ubuntu 26.04; em outra versão, troque `resolute` pelo nome dela:

```bash
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-9.gpg ] https://repo.mongodb.org/apt/ubuntu resolute/mongodb-org/9.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-9.0.list
```

Instale e ligue:

```bash
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl enable --now mongod
```

Estes passos seguem a documentação oficial de dezembro de 2026. Nesta trilha, os exemplos rodaram com [Docker](/conceitos/mongodb-com-docker).

## Conferir

```bash
mongosh --eval 'db.version()'
```

Apareceu um número de versão? O servidor respondeu.

| Sistema | Ligar | Desligar | Está ligado? |
| --- | --- | --- | --- |
| Windows | Serviços, MongoDB, Iniciar | Parar | Coluna Status |
| macOS | `brew services start …` | `brew services stop …` | `brew services list` |
| Linux | `sudo systemctl start mongod` | `sudo systemctl stop mongod` | `systemctl status mongod` |

> [!nao] Instalar o pacote `mongodb` do Ubuntu
>
> O nome é parecido, mas não é o pacote da MongoDB. O oficial se chama **`mongodb-org`**. Se já instalou o outro, remova antes.

> [!atencao] Nasce sem senha
>
> Instalado assim, o banco aceita qualquer pessoa **deste** computador. A porta fechada para fora protege no começo. Antes de abrir para a rede, [ligue a autenticação](/conceitos/autenticacao-no-mongodb).
