> [!definicao]
>
> A rede da Cloudflare é um conjunto de **data centers**, prédios cheios de servidores, em centenas de cidades. Todos atendem pelo **mesmo endereço**, graças a uma técnica chamada **anycast**.

> [!analogia] O telefone 192
>
> Em qualquer cidade do Brasil, você disca **192** e chama a ambulância. O número é um só, e quem atende é a central **da sua região**. Se a central mais perto estiver fora do ar, a ligação vai para outra.

```animacao
telefone-192-cloudflare
```

## Por que a distância importa

A luz dentro de uma fibra óptica é rápida, mas não é instantânea. Um pedido de São Paulo a um servidor em Tóquio dá quase meia volta no planeta, e a resposta volta pelo mesmo caminho. Abrir uma página exige várias dessas idas e voltas.

Com um data center na sua cidade, a maior parte da conversa acontece ali.

## Quantos lugares

A página oficial da rede listava **348 cidades** em dezembro de 2026. No Brasil aparecem, entre outras: São Paulo, Rio de Janeiro, Belo Horizonte, Brasília, Porto Alegre, Curitiba, Fortaleza, Salvador, Recife, Belém, Manaus e Cuiabá.

A empresa afirma que 95% das pessoas conectadas do mundo estão a até **50 milissegundos** de um desses pontos. Um piscar de olhos leva bem mais que isso.

## Unicast e anycast

| | Unicast, o comum | Anycast |
| --- | --- | --- |
| Um endereço aponta para | Um lugar | Muitos lugares |
| Quem está longe | Faz a viagem inteira | Cai em um ponto próximo |
| Se o lugar cai | O endereço para | O tráfego vai para outro ponto |
| Ataque enorme | Tudo em uma porta só | Espalhado entre centenas de portas |

Quem decide o caminho são os roteadores da internet, os aparelhos que funcionam como placas de trânsito. Cada ponto da Cloudflare avisa: "eu levo a este endereço". O roteador escolhe a placa mais conveniente.

## Descobrindo quem atendeu você

Todo site atrás da Cloudflare tem uma página técnica em `/cdn-cgi/trace`:

```bash
curl -s https://www.cloudflare.com/cdn-cgi/trace
```

A resposta traz uma lista de campos. Estes são alguns deles, com valores de exemplo:

```text exemplo
h=www.cloudflare.com
ip=203.0.113.7
colo=SJC
http=http/2
loc=BR
tls=TLSv1.3
```

O campo `colo` é o data center, escrito com o **código do aeroporto** mais próximo: `SJC` é San José, nos Estados Unidos; `GIG` é o Galeão, no Rio. Abra esse endereço no seu navegador e veja qual aparece para você.

O mesmo código vem no fim da etiqueta [cf-ray](/conceitos/ray-id) de cada resposta.

## Tudo em todo lugar

Muitas nuvens têm regiões: você escolhe "São Paulo" e o seu sistema fica lá. Na Cloudflare, cada data center roda **os mesmos serviços**: firewall, cache e código seu. Você publica uma vez e aquilo passa a existir na rede toda.

O nome disso é **computação na borda** (*edge computing*).

> [!nao] Achar que o ponto escolhido é sempre o mais perto no mapa
>
> Quem manda é o caminho da rede, e não a régua. O acordo entre a sua operadora e a Cloudflare pode levar você a uma cidade vizinha, e o site continua funcionando.

> [!atencao] Estar perto do visitante não aproxima o banco de dados
>
> Se cada página consulta um banco em outro continente, a viagem longa continua lá. Para isso existem o [cache](/conceitos/o-que-a-cloudflare-guarda) e as [réplicas de leitura](/conceitos/replicas-de-leitura-no-d1).
