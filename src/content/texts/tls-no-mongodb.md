> [!definicao]
>
> **TLS** é a camada que **embaralha** a conversa entre a aplicação e o banco. Ela também confere, por um **certificado**, se o servidor é quem diz ser.

> [!analogia] Carta em envelope lacrado
>
> Sem TLS, você manda **cartões-postais**: o carteiro lê. Com TLS, é um envelope com **lacre de cera**. Se o lacre não é o do banco, você não abre, e **não responde**.

```animacao
lacre-de-cera-mongodb
```

## Fazer os certificados

Para estudar, você mesmo faz o papel da autoridade. Em produção, use a da sua empresa ou da sua nuvem:

```bash
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -keyout ca.key -out ca.pem -subj "/CN=Autoridade da Loja" 2> /dev/null
openssl req -newkey rsa:2048 -nodes -keyout srv.key -out srv.csr -subj "/CN=banco" 2> /dev/null
printf 'subjectAltName=DNS:banco,DNS:localhost' > nomes.txt
openssl x509 -req -in srv.csr -CA ca.pem -CAkey ca.key -CAcreateserial -days 90 -extfile nomes.txt -out srv.crt 2> /dev/null
cat srv.key srv.crt > servidor.pem
openssl verify -CAfile ca.pem srv.crt
```

```text saída
srv.crt: OK
```

O `subjectAltName` lista os **nomes** pelos quais o servidor será chamado. É o que o cliente confere.

## Ligar no servidor

```yaml mongod.conf
net:
  tls:
    mode: requireTLS
    certificateKeyFile: /etc/mongo/servidor.pem
    CAFile: /etc/mongo/ca.pem
    allowConnectionsWithoutCertificates: true
```

A última linha deixa o cliente entrar só com senha. Sem ela, ele também precisaria de um certificado.

## Três tentativas

```bash tentar.sh
conectar() { mongosh "mongodb://$1/?serverSelectionTimeoutMS=1500$2" --eval 'print("conectou:", db.runCommand({ ping: 1 }).ok)' 2>&1 | grep -oE "conectou: 1|self-signed certificate[^:;]*|certificate[^:;]*|does not match[^.]*|connection .* closed" | head -1; }

echo "sem TLS:              $(conectar banco)"
echo "TLS, sem a autoridade: $(conectar banco '&tls=true')"
echo "TLS, com a autoridade: $(conectar banco '&tls=true&tlsCAFile=/etc/mongo/ca.pem')"
```

```bash
bash tentar.sh
```

```text saída
sem TLS:              connection <monitor> to banco:27017 closed
TLS, sem a autoridade: self-signed certificate in certificate chain
TLS, com a autoridade: conectou: 1
```

A segunda falhou de propósito: o cliente **não conhece** quem assinou. É o TLS fazendo o trabalho dele.

## Passar um sistema para TLS sem parar

**Um servidor por vez**

```fluxo
allowTLS -> Aplicações passam a usar TLS -> preferTLS -> requireTLS
```

| Modo | Aceita sem TLS? |
| --- | --- |
| `disabled` | Só sem |
| `allowTLS` | Os dois. Entre os servidores, sem |
| `preferTLS` | Os dois. Entre os servidores, com |
| `requireTLS` | Não |

```ramos
O certificado não é aceito
unable to verify -> Falta o tlsCAFile no cliente
does not match -> O nome do endereço não está no subjectAltName
certificate has expired -> Renove
Funciona no mongosh e não no programa -> O programa precisa do mesmo tlsCAFile
```

> [!nao] `tlsAllowInvalidCertificates=true`
>
> Faz o erro sumir e leva junto a proteção: qualquer um no caminho pode **se passar pelo banco** e receber a sua senha. Conserte o certificado.

> [!atencao] Troque sem reiniciar
>
> Depois de pôr os arquivos novos no lugar, `db.adminCommand({ rotateCertificates: 1 })` carrega o certificado novo com o banco no ar. Ponha isso no fim do script de renovação.
