> [!definicao]
>
> Para conectar, é preciso vir de um **endereço liberado** no projeto **e** ter um **usuário do banco**. Faltou um, não entra.

> [!analogia] Festa com lista
>
> O segurança da **rua** olha se o seu carro está na lista. O da **porta** pede o convite. O convite sem o carro na lista não adianta: você nem chega à porta.

```animacao
festa-com-lista-mongodb
```

## Liberar o endereço

Em *Security → Network Access*, ou pelo terminal:

```bash trecho
atlas accessLists create --currentIp --comment "casa da Ana"
atlas accessLists create 203.0.113.10 --type ipAddress --comment "servidor da API"
```

Entradas podem ter **prazo**. Para o seu notebook, escolha um dia ou uma semana: o endereço de casa muda, e a liberação antiga fica para um desconhecido.

## Criar o usuário

```bash trecho
atlas dbusers create --username api-loja --role readWrite@loja
```

Ele pede a senha. No site, *Security → Database Access* faz o mesmo, com um botão para gerar uma senha forte. Dê só o banco que o programa usa, e não `atlasAdmin`.

```ramos
De onde a aplicação conecta?
Servidor com IP fixo -> Libere esse IP
Vercel, Netlify, Render: IP que muda -> Integração oficial, IP fixo pago, ou 0.0.0.0/0 com muito cuidado
AWS, Azure ou Google, cluster dedicado -> Private endpoint: nada passa pela internet
Meu notebook -> IP atual, com prazo
```

## Sobre 0.0.0.0/0

Libera **qualquer lugar do mundo**. Em alguns planos de hospedagem, é a única saída. Se for o caso, compense:

- senha longa, **gerada**, e não inventada;
- um usuário que só alcança **um** banco;
- um alerta para entradas estranhas;
- e um plano para sair disso.

## Sem senha nenhuma

Na AWS, a aplicação pode entrar com o próprio **papel** da máquina (IAM). No Google e no Azure, com a identidade do serviço. Não há segredo para vazar. Veja [quatro jeitos de provar quem é](/conceitos/scram-x509-ldap-e-oidc).

> [!nao] "MongoServerSelectionError" no primeiro teste
>
> Em nove de cada dez vezes, é o IP. Você mudou de rede, ligou a VPN, ou o celular virou roteador. Confira a lista antes de mexer no código.

> [!atencao] Libere por projeto, e não por cluster
>
> A lista vale para **todos** os clusters do projeto. Mais um motivo para separar teste e produção em projetos.
