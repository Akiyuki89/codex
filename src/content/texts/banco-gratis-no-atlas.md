> [!definicao]
>
> O **Atlas** é o MongoDB como serviço: a empresa cuida do servidor e você só usa o banco. O **cluster grátis** (*Free*, antes chamado de M0) não vence.

> [!analogia] Vaso na horta da praça
>
> A prefeitura cede um vaso. A terra, a água e a cerca são por conta dela. Você só planta. O vaso é pequeno, mas dá para aprender tudo. Quer um pomar? Aí você aluga um terreno.

```animacao
horta-da-praca-mongodb
```

## Passo a passo

**Do zero ao banco no ar**

```fluxo
Crie a conta em mongodb.com/atlas
Crie um projeto, por exemplo "estudos"
Peça para criar um cluster e escolha Free
Escolha a nuvem e a região mais perto de você
Crie um usuário do banco, com senha
Libere o endereço IP do seu computador
Clique em Connect e copie a string de conexão
```

Os nomes dos botões mudam de tempos em tempos. As etapas são essas.

## Dois porteiros

O Atlas confere duas coisas, e as duas precisam passar:

| Porteiro | Pergunta | Onde libera |
| --- | --- | --- |
| Usuário do banco | Quem é você? | Database Access |
| Lista de IPs | De onde você vem? | Network Access |

O **usuário do banco** não é a sua conta do site. É outro login, só para os programas conectarem.

## O que cabe no plano grátis

Limites da documentação oficial, em dezembro de 2026:

| Item | Limite |
| --- | --- |
| Dados e índices | 0,5 GB |
| Operações | 100 por segundo |
| Conexões | 500 |
| Coleções | 500 no total |
| Cópia de segurança | Só em teste fechado; faça a sua |

Passou do ritmo? O Atlas deixa a conexão mais lenta, sem cobrar.

## Conectar

```bash
mongosh "mongodb+srv://estudos.exemplo.mongodb.net/loja" --username ana
```

Ele pede a senha e abre o banco `loja`. Esse endereço é de mentira; o seu aparece no botão **Connect**. Cada pedaço dele está explicado em [a string de conexão](/conceitos/string-de-conexao-do-mongodb).

Não abri uma conta para escrever este artigo: os passos e os limites vêm da documentação oficial.

> [!nao] Liberar `0.0.0.0/0` para "funcionar logo"
>
> Isso libera **qualquer endereço do mundo**. Sobra só a senha entre o seu banco e a internet. Libere o seu IP. Se ele muda sempre, o Atlas aceita uma liberação que expira sozinha.

> [!atencao] Deu `bad auth`?
>
> Quase sempre é a senha com `@`, `/` ou `#` colada direto na string. Esses sinais têm significado no endereço. Troque a senha por letras e números, ou codifique os sinais.
