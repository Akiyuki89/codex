> [!definicao]
>
> A **conta** é a chave de todas as outras portas. Quem entra nela não precisa quebrar firewall nenhum: abre, copia e apaga pelo painel. **Conta segura** é aquela em que saber a senha não é suficiente para entrar.

> [!analogia] O cofre com duas chaves
>
> No banco, o cofre do cliente só abre com a **chave dele** e a **do gerente**, juntas. Roubar uma não adianta. A senha é a primeira chave. O código que aparece no seu celular é a segunda.

```animacao
cofre-com-duas-chaves-digitalocean
```

## Ligar os dois fatores

1. Em **My Account**, procure **Two-factor authentication** e clique em **Set Up 2FA**.
2. Escolha o **aplicativo autenticador**. O SMS também existe, mas um golpista pode transferir o seu número para o chip dele.
3. Escolha o método de reserva e **guarde os códigos** no gerenciador de senhas ou impressos.
4. Saia e entre de novo, para testar.

Se você entra com Google ou GitHub, a opção não aparece ali: os dois fatores são ligados **lá**, na conta do Google ou do GitHub.

## Exigir do time inteiro

Nas configurações do time, ligue o **Secure Sign-In**. Só entra quem usa Google, GitHub ou senha com dois fatores. Atenção a um detalhe: a DigitalOcean aceita o login do Google e do GitHub sem saber se a pessoa ligou os dois fatores neles. Combine isso com o time.

Empresas com um login central, como o Entra ID, o Okta ou o Keycloak, podem usar **SSO**: a pessoa entra com a conta da empresa. Quando ela é desligada lá, perde o acesso aqui.

## As outras portas

| Porta | Como fechar |
| --- | --- |
| [Tokens](/conceitos/tokens-da-digitalocean) | Um por uso, com prazo e poucos escopos |
| [Chaves do Spaces](/conceitos/acesso-ao-spaces) | Limitadas a um bucket |
| [Chaves SSH](/conceitos/chaves-ssh-na-digitalocean) | Uma por pessoa, com senha |
| Conta de e-mail | Dois fatores: é por ela que se troca a senha das outras |
| GitHub ligado ao App Platform | Dois fatores e acesso só aos repositórios usados |

## Quem pode o quê

Dê o menor [papel](/conceitos/times-e-papeis-na-digitalocean) que permita trabalhar. Dois donos, e não um nem oito. E mantenha **uma cópia dos dados fora desta conta**: contra quem entrou como dono, a cópia na mesma conta não protege. O artigo de [recuperação de desastre](/conceitos/recuperacao-de-desastre-na-digitalocean) mostra como.

## Rotina de dez minutos por mês

- [ ] Alguém saiu da empresa e ainda está no time?
- [ ] Há token sem uso ou sem data de validade?
- [ ] Todos estão com login seguro?
- [ ] O [histórico](/conceitos/auditoria-e-incidentes-na-digitalocean) tem ação que ninguém reconhece?
- [ ] O [CSPM](/conceitos/cspm-da-digitalocean) achou algo novo?

> [!nao] Um login para todos
>
> Uma conta “ti@empresa” usada por cinco pessoas impede os dois fatores de verdade e apaga o rastro de quem fez o quê. Convide cada pessoa com o e-mail dela. Convidar é grátis.

> [!atencao] E-mail falso de fatura
>
> O golpe mais comum imita um aviso de cobrança e leva a uma página igual à do painel. Não clique: abra o painel digitando o endereço.
