> [!definicao]
>
> **Conter** é tirar do invasor a chance de continuar, **sem** apagar os rastros. É diferente de limpar. O problema continua lá, preso.

> [!analogia] O copo e a aranha
>
> Uma aranha na parede da sala. Um pisão resolve, e você nunca saberá qual era, nem se havia **outras**. Põe-se um **copo** por cima. Ela não vai a lugar nenhum, e dá para olhar com calma, tirar foto e perguntar a quem entende. O copo é a contenção.

```animacao
copo-e-a-aranha
```

## Desligar ou não?

| Ação | Para o ataque | Preserva |
| --- | --- | --- |
| Isolar da rede, **ligada** | quase sempre | memória e disco |
| Suspender a máquina virtual, com snapshot | sim | memória e disco |
| Puxar da tomada | sim | só o disco |
| Reiniciar | **não garante** | quase nada |

A **memória** guarda o que está rodando, as conexões abertas e, às vezes, chaves. Ela some ao desligar. A exceção: se os arquivos estão sendo **cifrados agora**, cada segundo é um arquivo. Desligue.

## Na prática, com um contêiner

O portal da escola faz algo estranho. Preparei um caso inofensivo: um processo que só dorme, com um detalhe suspeito.

**1. Olhar sem mexer.** O que está rodando:

```bash
docker top portal -eo user,args
```

```text saída
USER     COMMAND
root sleep 100000
root /tmp/.cache/atualiza 9999
```

Um programa em uma pasta escondida, `.cache`, dentro de `/tmp`. E ele **já apagou** o próprio arquivo do disco:

```text saída
PID 9: /tmp/.cache/atualiza (deleted)
```

Rodar e apagar o arquivo não é prova de crime, e é raro em programa honesto. Se alguém reiniciar agora, **ele desaparece**.

**2. Colher o que some.** O Linux ainda alcança o programa pela memória:

```bash
docker exec portal cat /proc/9/exe > programa.bin
sha256sum programa.bin
```

O hash permite procurar o mesmo arquivo nas outras máquinas, sem abri-lo. Aqui, comparei com o `sleep` original do sistema:

```text saída
recuperado  8ac215ec4c1ce4a9c23a10cd3e5898d6
original    8ac215ec4c1ce4a9c23a10cd3e5898d6
```

Iguais. Era só o meu ator, disfarçado.

**3. Isolar.** Tirar da rede, com ele ligado:

```bash
docker network disconnect rede-da-escola portal
```

As interfaces que sobraram dentro dele:

```text saída
lo:
```

Só a conversa interna. Ninguém entra e nada sai.

**4. Congelar e copiar.**

```bash
docker pause portal
docker logs portal > portal.log
docker export portal -o portal.tar
sha256sum portal.tar programa.bin portal.log > provas.sha256
```

```text saída
portal  no ar (Paused)
deb659c11fb6fba2…  portal.tar
8ac215ec4c1ce4a9…  programa.bin
1af108b68cbda801…  portal.log
```

Os processos pararam no meio do passo, sem morrer. Os hashes mostram, depois, que ninguém mexeu nas cópias. O artigo de [cadeia de custódia](/conceitos/pericia-digital-preservar-evidencias) cuida do resto.

## Fora dos contêineres

| Onde | Como isolar |
| --- | --- |
| Notebook | botão de isolamento do [EDR](/conceitos/edr-e-xdr); sem ele, cabo e Wi-Fi desligados |
| Máquina virtual | snapshot **com memória**, e trocar para uma rede vazia |
| Nuvem | grupo de segurança sem regras, e snapshot do disco |
| Conta | encerrar **sessões** e bloquear, além de trocar a senha |
| Chave de API | criar a nova, trocar, revogar a velha |

Na nuvem, cuidado com o ajuste automático: ele pode **destruir** a máquina isolada por parecer doente. Tire-a do grupo antes.

## Tudo de uma vez

O invasor percebe quando perde um acesso, e corre para usar os outros. Se você conhece três portas, feche as três **no mesmo minuto**. Vale gastar uma hora mapeando, se nada piora nesse tempo.

E, se ele está levando dados **agora**? Feche a que você vê.

## Contenção tem prazo

- **Curta**: isolar, bloquear. Minutos.
- **Longa**: um arranjo que deixa o serviço funcionar enquanto se investiga, como um portal só de leitura. Dias.

Anote cada medida provisória, com a hora. Daqui a duas semanas, alguém vai perguntar por que aquele servidor não imprime.

> [!nao] O antivírus prestativo
>
> Rodar uma limpeza automática na hora apaga o arquivo que explicaria tudo. Colha antes, limpe depois.

> [!atencao] Combine com quem usa
>
> “Se aparecer algo estranho: não feche, não reinicie, tire o cabo e ligue para o ramal 21.” Essa frase, colada no monitor, salva mais provas do que qualquer ferramenta.
