> [!definicao]
>
> **Security Events** é o painel com **tudo o que as proteções tocaram**: bloqueios, desafios, pulos. Cada linha diz quem pediu, o quê, qual regra agiu e quando. É a primeira tela a abrir quando alguém diz "o site me bloqueou".

> [!analogia] O livro de ocorrências
>
> O porteiro da noite escreve no caderno: *2h10, entregador sem nota, não entrou, regra 4*. No dia seguinte ninguém discute de memória: **abre-se o livro** e lê-se a linha. Sem ele, só restaria adivinhar.

```animacao
livro-de-ocorrencias-cloudflare
```

## Duas telas parecidas

| | Security Events | Security Analytics |
| --- | --- | --- |
| Mostra | Só o que alguma regra tocou | **Todo** o tráfego |
| Responde | Por que este foi barrado? | O que está passando sem ser visto? |
| Bom para | Alarme falso, conferir regra nova | Escolher limite, achar padrão estranho |

As duas estão em todos os planos, em **Security > Analytics**. No plano Free, a de eventos mostra só as **amostras de linhas**, sem os gráficos.

## Atendendo o cliente bloqueado

A página de bloqueio traz um código chamado **Ray ID**. É o número do protocolo.

**Do telefonema à regra**

```fluxo
Peça ao cliente o Ray ID e a hora
Filtre os eventos por esse Ray ID
Leia o serviço e o nome da regra
Veja se outros pedidos bons caíram na mesma regra
Crie a exceção estreita, e não desligue a regra
```

Se ele não anotou, filtre por **IP** ou por **caminho** na faixa de horário.

## Lendo uma linha

| Campo | O que dizer com ele |
| --- | --- |
| **Action taken** | Block, Managed Challenge, Skip... |
| **Service** | Qual proteção: regra própria, regra gerenciada, limite, DDoS |
| **Rule** | O nome que **você** deu, daí a importância de um bom nome |
| **Path** | O que estava sendo pedido |
| **User agent** | Como o programa se apresentou (pode mentir) |

## Olhando o conjunto

Uma linha conta um caso. O **agrupamento** conta a história. Estes eventos são inventados; o programa soma por regra e por caminho, como o painel faz:

```js eventos.mjs
const eventos = [
  { regra: "Arquivos secretos", caminho: "/.env", ip: "198.51.100.4" },
  { regra: "Arquivos secretos", caminho: "/.git/config", ip: "198.51.100.4" },
  { regra: "Arquivos secretos", caminho: "/.env", ip: "198.51.100.90" },
  { regra: "Gerenciada 100201", caminho: "/blog/salvar", ip: "203.0.113.7" },
  { regra: "Gerenciada 100201", caminho: "/blog/salvar", ip: "203.0.113.7" },
  { regra: "Gerenciada 100201", caminho: "/blog/salvar", ip: "203.0.113.7" },
  { regra: "Gerenciada 100201", caminho: "/blog/salvar", ip: "203.0.113.8" },
];
for (const [regra, linhas] of Object.entries(Object.groupBy(eventos, (e) => e.regra))) {
  const caminhos = [...new Set(linhas.map((l) => l.caminho))];
  const ips = new Set(linhas.map((l) => l.ip)).size;
  console.log(`${regra}: ${linhas.length} eventos, ${ips} IPs, em ${caminhos.join(" e ")}`);
}
```

O resultado:

```text saída
Arquivos secretos: 3 eventos, 2 IPs, em /.env e /.git/config
Gerenciada 100201: 4 eventos, 2 IPs, em /blog/salvar
```

A primeira regra está fazendo o trabalho: ninguém honesto pede `/.env`. A segunda merece atenção: quatro bloqueios em `/blog/salvar`, vindos de poucos IPs, parecem **a equipe tentando publicar um texto**.

## Perguntas que o painel responde

```ramos
O que você quer saber?
Comece pelo agrupamento certo
Uma regra nova está certa? -> agrupe por regra e abra dez linhas
É ataque ou é um cliente? -> agrupe por IP e por caminho
Vem de um lugar só? -> agrupe por país e por ASN, que é a operadora
Meu próprio sistema caiu na rede? -> procure o user agent dele
```

> [!nao] É amostra, e tem prazo
>
> O painel guarda no máximo **31 dias**, em dezembro de 2026, e em horas de muito movimento mostra uma **amostra**, não cada pedido. Para guardar tudo por mais tempo existe o [Logpush](/conceitos/logpush), no Enterprise.

> [!atencao] Evento não é ataque confirmado
>
> O painel mostra que **uma regra combinou**, e só. Um robô de monitoramento, um celular velho e um atacante geram linhas iguais. Leia o caminho e a frequência antes de concluir, e não bloqueie um país por causa de cinco linhas.
