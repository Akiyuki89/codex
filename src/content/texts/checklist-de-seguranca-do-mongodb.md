> [!definicao]
>
> Um **checklist** é uma lista curta para conferir sem depender da memória. Esta junta os artigos da seção, do mais urgente ao mais fino.

> [!analogia] Piloto antes de decolar
>
> Ele tem vinte anos de voo e, mesmo assim, **lê a lista em voz alta**: combustível, portas, flaps. Não é falta de confiança. É que, no dia em que ele esquecer, a lista **não esquece**.

```animacao
lista-do-piloto-mongodb
```

## Hoje

| | Confira | Como |
| --- | --- | --- |
| 1 | A porta não responde de fora | Tente conectar pela rede do celular |
| 2 | A senha está ligada | Um `find` sem usuário dá "requires authentication" |
| 3 | A aplicação não é `root` | `db.runCommand({ connectionStatus: 1 })` com o usuário dela |
| 4 | Não há senha no Git | Busque por `mongodb+srv://` em todo o histórico |
| 5 | Existe backup de ontem | E em **outro** lugar |

## Esta semana

| | Confira | Como |
| --- | --- | --- |
| 6 | TLS ligado e certificado conferido | Nenhum `tlsAllowInvalid...` no código |
| 7 | Um usuário por programa e por pessoa | `db.getSiblingDB("admin").getUsers()` |
| 8 | Entradas validadas | Um teste que manda um objeto no lugar do texto |
| 9 | Versão com correções recentes | `db.version()` |
| 10 | A restauração funciona | [Ensaie](/conceitos/ensaiar-restauracao-do-mongodb) |

## Este mês

11. Disco e cópias criptografados.
12. Campos muito sensíveis com [criptografia de campo](/conceitos/criptografia-de-campo-no-cliente).
13. Registros de entrada indo para fora do servidor, com alerta.
14. JavaScript no servidor desligado, se ninguém usa.
15. Prazo para dados pessoais, com um [índice TTL](/conceitos/indice-ttl).

## Um pedaço automático

```js mongosh
const r = db.adminCommand({ getCmdLineOpts: 1 }).parsed;
const itens = {
  "senha ligada": r.security?.authorization === "enabled" || !!r.security?.keyFile,
  "TLS obrigatório": r.net?.tls?.mode === "requireTLS",
  "não escuta em todos os endereços": !(r.net?.bindIp ?? "").includes("*") && !r.net?.bindIpAll,
  "JavaScript desligado": r.security?.javascriptEnabled === false,
};
Object.entries(itens).map(([k, v]) => (v ? "ok      " : "ATENÇÃO ") + k)
```

O resultado:

```text resposta
  'ATENÇÃO senha ligada',
  'ATENÇÃO TLS obrigatório',
  'ATENÇÃO não escuta em todos os endereços',
  'ATENÇÃO JavaScript desligado'
```

Este é o meu banco de estudo, que só escuta dentro do computador. Reprovado em tudo, como todo banco recém-instalado.

```ramos
Achei um problema em produção
Porta aberta para o mundo -> Feche agora, antes de entender o resto
Senha no Git -> Troque a senha. Apagar o commit não adianta
Aplicação com root -> Crie o usuário certo, publique, apague o antigo
Sem backup -> Pare tudo e faça um
```

> [!nao] Segurança de uma vez só
>
> A lista fica verde em janeiro, e em março alguém abre a porta "por cinco minutos". Ponha uma data na agenda, e o pedaço automático no seu monitoramento.

> [!atencao] Três minutos de quem já passou por isso
>
> Se só der para fazer três coisas: **rede fechada**, **usuário com pouco poder**, **backup testado**. Elas resolvem a maior parte dos desastres que viram notícia.
