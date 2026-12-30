> [!definicao]
>
> **Análise dinâmica** é executar a amostra em um ambiente fechado e **observar** o que ela faz. Não importa como o código foi escrito, nem se está empacotado: para agir, o programa precisa **pedir** ao sistema. É nesses pedidos que se presta atenção.

> [!analogia] O gato e a farinha
>
> Alguém derruba o pote de comida à noite. Dá para ficar acordado, ou espalhar **farinha** no chão e ir dormir. De manhã, as marcas contam: veio da janela, passou pela mesa, saiu pela área de serviço. Ajuda ter varrido o chão **antes**.

```animacao
gato-e-a-farinha
```

## As três câmeras

| O que observar | Linux | Windows |
| --- | --- | --- |
| arquivos | `strace`, `find` antes e depois | Procmon, Regshot |
| processos | `ps`, `strace -f` | Process Explorer, Sysmon |
| rede | `tcpdump`, servidor falso | Wireshark, FakeNet-NG |

No Windows, some uma quarta: o **registro**, onde os programas guardam configuração e o que inicia sozinho.

## Antes e depois

O método mais simples do mundo funciona muito bem. Liste os arquivos, rode, liste de novo:

```bash
find . -type f | sort > antes.txt
./leitor
find . -type f | sort > depois.txt
diff antes.txt depois.txt
```

```text saída
Leitor de PDF Rapido 3.0
sem rede, tento depois
2a3
> ./saida/.leitor.conf
```

Um arquivo novo, com ponto no começo do nome: no Linux, isso o deixa **escondido** em uma listagem comum. Dentro dele:

```text saída
instalado=1
```

Parece uma marca de “já passei por aqui”. Muitos programas criam uma para não se instalar duas vezes.

## Ouvir os pedidos

O `strace` mostra cada pedido ao sistema, na ordem:

```bash
strace -f -e trace=openat,mkdir,connect,sendto,execve ./leitor
```

- `-f` acompanha também os **filhos** que ele criar;
- `-e trace=` mostra só os pedidos que interessam.

```text saída
execve("./leitor", ["./leitor"]) = 0
mkdir("saida", 0755)              = -1 EEXIST (File exists)
openat(AT_FDCWD, "saida/.leitor.conf", O_WRONLY|O_CREAT|O_TRUNC, 0666) = 3
connect(3, {sa_family=AF_INET, sin_port=htons(8099), sin_addr=inet_addr("127.0.0.1")}, 16) = -1 ECONNREFUSED (Connecti
+++ exited with 0 +++
```

Em quatro linhas, tudo o que importa:

1. Começou.
2. Tentou criar a pasta `saida`. Já existia (`EEXIST`).
3. Abriu para escrita o arquivo escondido.
4. Tentou falar com `127.0.0.1`, porta **8099**. Foi **recusado**: não havia ninguém ouvindo.

Ele disse “sem rede, tento depois”. O que faria se alguém respondesse? É a hora de [fingir a internet](/conceitos/fingir-a-internet).

## O que procurar

| Comportamento | Por que interessa |
| --- | --- |
| grava em pasta de inicialização, tarefa ou serviço | quer voltar depois de reiniciar |
| cria outro processo e termina | o trabalho está no filho |
| apaga a si mesmo | está cobrindo o rastro |
| lê muitos documentos em sequência | espião ou sequestrador |
| conecta sempre no mesmo intervalo | [aviso regular](/conceitos/pericia-de-rede) |
| procura nomes de antivírus | quer saber se está sendo vigiado |

## Separar o ruído

Um Windows parado grava centenas de arquivos por minuto. Então:

1. Observe a máquina **sem** a amostra por dez minutos. Guarde.
2. Rode a amostra pelo mesmo tempo.
3. O que apareceu só na segunda vez interessa.

E filtre por processo, **incluindo os filhos**.

## Não aconteceu nada

É o resultado mais comum. Antes de concluir que é inofensiva, teste:

| Pode estar esperando | Experimente |
| --- | --- |
| uma resposta da rede | servidor falso |
| tempo | adiantar o relógio, ou aguardar |
| um clique, um documento aberto | usar a máquina como uma pessoa |
| um nome de arquivo ou um parâmetro | procurar nos textos do programa |
| **não** estar em um laboratório | disfarçar a máquina virtual |

## Depois

- [ ] Registros copiados para fora, só como texto
- [ ] Hipótese da análise estática: confirmada ou não?
- [ ] Lista de arquivos, endereços e nomes
- [ ] Snapshot restaurado

> [!nao] Uma execução mostra um caminho
>
> Você viu o que ele fez **hoje**, sem rede, naquela máquina. Escreva “nesta execução, observou-se”, e não “o programa faz só isto”.

> [!atencao] Deixe o vídeo ligado
>
> Grave a tela do laboratório, pelo lado de fora. Janelas que aparecem por meio segundo só são vistas assim.
