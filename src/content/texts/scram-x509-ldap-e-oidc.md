> [!definicao]
>
> O **mecanismo de autenticação** é a forma de provar a identidade. O MongoDB aceita **senha** (SCRAM), **certificado** (X.509), **diretório da empresa** (LDAP) e **identidade da nuvem** (OIDC).

> [!analogia] Quatro jeitos de entrar no prédio
>
> Dizer a **senha** ao porteiro. Mostrar um **crachá com foto**. Pedir ao porteiro que **ligue para o RH**. Ou chegar com um **bilhete de um porteiro em quem ele confia**, válido por uma hora.

```animacao
quatro-jeitos-de-entrar-mongodb
```

## A senha não viaja

No **SCRAM**, o servidor nem guarda a sua senha: guarda um **resumo** dela, com sal e milhares de voltas. O cliente prova que a conhece sem mandá-la.

```bash
mongosh "mongodb://chefe:senha-do-chefe@localhost/admin" --eval '
  const c = db.system.users.findOne({ user: "chefe" }).credentials;
  Object.entries(c).map(([m, x]) => `${m}: ${x.iterationCount} voltas, sal de ${x.salt.length} letras`)'
```

```text saída
[
  'SCRAM-SHA-1: 10000 voltas, sal de 24 letras',
  'SCRAM-SHA-256: 15000 voltas, sal de 40 letras'
]
```

Mesmo quem roubar essa coleção não tem a senha na mão. Ainda assim, senhas curtas podem ser descobertas por tentativa: use longas e sorteadas.

## Os quatro

| | Como funciona | Onde existe |
| --- | --- | --- |
| **SCRAM-SHA-256** | Usuário e senha | Em todos |
| **X.509** | Um certificado, na conexão TLS | Em todos |
| **OIDC para programas** | A nuvem emite um passe de curta duração | Atlas e Enterprise |
| **OIDC para pessoas** | O login da empresa, no navegador | Atlas e Enterprise |
| **LDAP** | O banco pergunta ao diretório | Atlas e Enterprise, **em fim de vida** |

O LDAP foi marcado como obsoleto no MongoDB 8.0. Para sistemas novos, a recomendação é OIDC.

## Sem senha nenhuma

O **OIDC para programas** resolve o maior problema da senha: ela precisa ficar **guardada** em algum lugar.

**Um programa rodando na nuvem**

```fluxo
A nuvem sabe que máquina é aquela -> Entrega um passe de curta duração -> O driver mostra o passe ao MongoDB -> O banco confere a assinatura
```

Do lado do programa, só muda o endereço. Este é o do Azure; para o Google Cloud, troca-se `azure` por `gcp`:

```text exemplo
mongodb+srv://loja.abc12.mongodb.net/?authMechanism=MONGODB-OIDC&authMechanismProperties=ENVIRONMENT:azure,TOKEN_RESOURCE:api://...
```

Na AWS, o caminho parecido é o `MONGODB-AWS`, que usa o papel IAM da máquina.

```ramos
Qual escolher?
Estudo, sistemas pequenos -> SCRAM, com senha longa em um cofre de segredos
Programa em nuvem, com Atlas -> OIDC ou IAM: sem segredo para vazar
Servidores entre si, dentro de casa -> X.509
Pessoas da equipe -> OIDC com o login da empresa, e o segundo fator de lá
```

A parte de OIDC, LDAP e IAM vem da documentação, em dezembro de 2026. O resumo da senha, acima, foi lido em um servidor de verdade.

> [!nao] Certificado vencido na sexta à noite
>
> Com X.509, a aplicação para na data marcada no certificado. Automatize a renovação e crie um alerta 30 dias antes.

> [!atencao] Senhas em um cofre
>
> Se for ficar com senha, guarde-a em um serviço de segredos e leia na partida do programa. Arquivo `.env` no Git é como a maioria dos vazamentos começa.
