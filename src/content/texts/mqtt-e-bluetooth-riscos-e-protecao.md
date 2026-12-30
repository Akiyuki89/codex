> [!definicao]
>
> **MQTT** é um jeito leve de aparelhos trocarem recados por um servidor central, o **broker**. Quem fala *publica* em um **tópico** (o assunto) e quem quer ouvir *assina* aquele tópico. **Bluetooth** é o rádio de curta distância que liga fone, relógio e teclado.

> [!analogia] O mural de recados da sala dos professores
>
> Cada assunto tem um cantinho: “cantina”, “horta”, “portão”. Se a sala fica aberta, qualquer visitante lê tudo e ainda prega um papel escrito “portão: abrir”. O porteiro cumpre, porque o recado estava no mural.

```animacao
mural-dos-professores
```

## A escola e os seus recados

A horta tem um sensor de umidade que publica em `escola/horta/umidade`. O portão assina `escola/portao/comando`. Alguém instalou o broker há dois anos com a configuração mais curta possível:

```text aberto.conf
listener 18830 127.0.0.1
allow_anonymous true
```

`allow_anonymous true` quer dizer: entre sem se apresentar. Um computador qualquer da rede, sem senha, assina “tudo da escola”:

```text saída
escola/horta/umidade 41
escola/enfermaria/geladeira 5.2
```

A geladeira de remédios da enfermaria apareceu junto. E quem lê também escreve, inclusive em `escola/portao/comando`. É só isso que faz do MQTT aberto um problema: **ele acredita em todo mundo**.

## Fechar em três voltas

**Volta 1: quem é você.** Uma conta por aparelho, senha guardada embaralhada.

**Volta 2: do que você pode falar.** A lista de permissões (ACL) diz o tópico de cada um:

```text acl.txt
user sensor-horta
topic write escola/horta/umidade

user portao
topic read escola/portao/comando

user painel
topic read escola/#
topic write escola/portao/comando
```

**Volta 3: ninguém escuta no caminho.** TLS, com o certificado da escola.

```text fechado.conf
listener 18883 127.0.0.1
allow_anonymous false
password_file senhas.txt
acl_file acl.txt
certfile broker.crt
keyfile broker.key
log_type all
```

E a prova, com três visitas:

```text saída
1. sem se apresentar
Connection error: Connection Refused: not authorised.
2. o sensor, no assunto dele
escola/horta/umidade 41
3. o sensor tenta mandar no portão
(o portão não recebeu nada)
```

O terceiro caso é o que importa. Se alguém invadir o sensor da horta, ganha o poder de mentir sobre a umidade, e só. O registro do broker guarda a tentativa:

```text saída
Denied PUBLISH from auto-6F2A…, tópico escola/portao/comando
```

Um `Denied` vindo de um aparelho que nunca erra é um ótimo [alerta](/conceitos/regras-de-deteccao-com-sigma).

## Bluetooth: o momento de apresentar

Dois aparelhos Bluetooth precisam se conhecer uma vez. É o **pareamento**, e nele combinam uma chave. Depois a conversa é cifrada. A força depende de como se apresentaram:

| Modo | Como é | Protege de alguém no meio? |
| --- | --- | --- |
| comparar números | os dois mostram seis dígitos e você confirma | sim |
| digitar código | um mostra, você digita no outro | sim |
| direto (*Just Works*) | aceita e pronto | **não** |

Fone e lâmpada não têm tela, então usam o modo direto. Por isso parear em casa é melhor que parear no saguão lotado.

E há o defeito do próprio aparelho. Em janeiro de 2026, pesquisadores da KU Leuven divulgaram o *WhisperPair* (CVE-2025-36911): muitos fones com o pareamento rápido do Google aceitavam um novo dono **mesmo fora do modo de pareamento**. Quem estivesse por perto podia tomar o fone. A correção vem no firmware do fone, que quase ninguém atualiza.

- [ ] Atualizar fone, teclado e relógio pelo aplicativo do fabricante.
- [ ] Recusar pedido de pareamento que você não iniciou.
- [ ] Apagar da lista os aparelhos que não usa mais.
- [ ] Desligar o Bluetooth onde ele não serve para nada, como em servidores.
- [ ] No produto que você cria: não confiar só no pareamento. Autentique também no aplicativo, e exija gesto físico (botão) para aceitar um novo dono.

> [!nao] Senha na linha de comando é só para a aula
>
> Os exemplos usam `-P` para ficar curtos. De verdade, a senha fica em arquivo protegido ou cofre, ou nem existe: o MQTT aceita certificado por aparelho.

> [!atencao] O tópico é o crachá
>
> Dê a cada coisa um cantinho com o nome dela. A lista de permissões fica curta e o estrago de um aparelho invadido também.

## Fontes

- [Mosquitto: manual do arquivo de configuração](https://mosquitto.org/man/mosquitto-conf-5.html)
- [Kaspersky: WhisperPair](https://www.kaspersky.com/blog/whisperpair-bluetooth-headset-location-tracking/55162/)
- [NIST SP 800-121 Rev. 2: guia de segurança do Bluetooth](https://csrc.nist.gov/pubs/sp/800/121/r2/upd1/final)
