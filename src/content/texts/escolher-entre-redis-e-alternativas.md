> [!definicao]
>
> Hoje há vários servidores que falam a língua do Redis. A escolha depende de **quatro perguntas**: quais comandos você usa, qual licença pode aceitar, quem vai cuidar dele e quanto ele trabalha. Velocidade quase nunca é a que decide.

> [!analogia] Comprar o quadro certo
>
> Beto entra na loja. O vendedor mostra um quadro "**vinte vezes mais rápido** de apagar". Beto pergunta outra coisa: cabe na **minha parede**? O giz que **já tenho** escreve nele? Quem **conserta** se cair? O contrato deixa eu usar na **segunda loja**? O dele, em uso, fica vazio na maior parte do dia.

```animacao
comprar-o-quadro-redis
```

## Lado a lado

| | Redis 8 | Valkey | Dragonfly | KeyDB | Memcached |
| --- | --- | --- | --- | --- | --- |
| Licença | RSALv2, SSPLv1 ou AGPLv3 | BSD | DSAL, com teto de 100 vCPUs em produção | BSD | BSD |
| Em movimento? | Sim | Sim | Sim | Parado desde 2024 | Sim |
| Tipos de base | Sim | Sim | Sim | Sim | Só texto |
| JSON e busca | Incluídos | Módulos | Parte | Não | Não |
| Séries temporais | Sim | Não | Não | Não | Não |
| Funções (`FCALL`) | Sim | Sim | Não | Não | Não |
| Grava em disco | Sim | Sim | Sim | Sim | Não é o foco |
| Cluster | Sim | Sim | Próprio, limitado | Sim | O cliente divide |
| Usa vários núcleos | Na rede | Na rede | Nos comandos | Nos comandos | Nos comandos |

Redis e Valkey foram executados nesta trilha. Os outros três, não: a linha deles vem da documentação, conferida em janeiro de 2027.

## Um caminho curto

```ramos
O que pesa mais no seu caso?
Busca, JSON, vetores e séries, tudo junto e pronto -> Redis 8
Licença livre, sem discussão com o jurídico -> Valkey
Só textos pequenos com prazo, e nada mais -> Memcached também serve
Um servidor só, com o núcleo no limite -> Dragonfly, depois de medir
Ninguém para cuidar -> um serviço gerenciado
Nenhuma dessas -> Redis ou Valkey, o que sua nuvem oferece
```

## Licença, em português

- **Usar dentro da empresa**, para o seu site ou sistema: qualquer um da tabela permite, respeitado o teto do Dragonfly.
- **Vender o servidor em si** como serviço: aí RSALv2, SSPLv1 e DSAL proíbem ou impõem condições. BSD não.
- **AGPLv3**: se você **alterar o código do servidor** e oferecê-lo pela rede, precisa publicar as alterações. Ligar-se a ele por uma biblioteca não muda a licença do seu programa, no entendimento usual. Confirme com quem entende de direito.

Este texto não é conselho jurídico.

## Quanto cada um trabalha

Antes de comparar velocidade, meça a sua. Este é o nosso Redis depois de uma rajada de 50 mil gravações e 50 mil leituras:

```bash
redis-benchmark -t set,get -n 50000 -q -P 16
redis-cli INFO commandstats | grep -E 'cmdstat_(set|get):' | cut -d, -f1,3
```

```text saída
cmdstat_get:calls=50000,usec_per_call=0.14
cmdstat_set:calls=50000,usec_per_call=0.28
```

`usec_per_call` é o tempo por comando, em **microssegundos**: milionésimos de segundo. A viagem pela rede custa centenas de vezes isso. Trocar de servidor mexe na parte pequena; pipeline e boa modelagem mexem na grande.

## Fique livre para mudar

- **Um arquivo só** no seu código fala com o Redis. O resto chama `lerCardapio()`, e não `GET`.
- **Só comandos comuns**, até a versão 7.2, se quiser poder ir para o Valkey.
- **O endereço em variável de ambiente**, nunca escrito no código.
- **Prazo em tudo que é cache**: assim você pode começar com o servidor novo vazio.
- **Teste automático contra o servidor de verdade**, para rodar os mesmos testes no candidato.

## E se eu nem precisar?

| Situação | Talvez baste |
| --- | --- |
| Cache de um programa só, em uma máquina só | Um mapa na memória do próprio programa |
| Sessões de um site pequeno | Uma tabela no banco que já existe |
| Fila com poucos trabalhos por minuto | Uma tabela no PostgreSQL |
| Arquivos e imagens | CDN |

Cada servidor a mais é algo que cai, que precisa de atualização e de cópia. Acrescente quando houver um problema **medido**.

> [!atencao] Trocar por moda
>
> Uma troca custa testes, treino e uma noite de migração. Escreva em uma frase o problema que ela resolve e como você vai medir que resolveu. Se a frase não sair, fique onde está.
