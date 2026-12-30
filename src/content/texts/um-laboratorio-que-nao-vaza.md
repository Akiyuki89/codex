> [!definicao]
>
> Um **laboratório de análise** é um lugar onde um programa suspeito pode ser examinado, e até executado, sem alcançar mais nada. **Malware** é o nome geral de programas feitos para prejudicar: vírus, espiões, sequestradores de arquivos.

> [!analogia] A mesa do quebra-cabeça de abelhas
>
> O biólogo não abre a caixa de abelhas na cozinha. Ele usa uma **tenda** de tela, com zíper duplo. Antes de abrir a caixa, passa a mão por toda a costura procurando furo. O zíper é duplo porque, um dia, alguém esquece um. E a roupa usada lá dentro **não** vai para o armário do quarto.

```animacao
tenda-das-abelhas
```

## As quatro paredes

| Parede | Como | Se falhar |
| --- | --- | --- |
| **Máquina** | máquina virtual só para isso | o programa mexe no seu computador |
| **Rede** | rede interna, sem saída | ele fala com o dono, ou ataca vizinhos |
| **Arquivos** | nenhuma pasta compartilhada | ele escreve no seu disco |
| **Tempo** | *snapshot* limpo, restaurado sempre | o caso de ontem contamina o de hoje |

Duas máquinas ajudam: uma **vítima**, onde a amostra roda, e uma **observadora**, que [finge ser a internet](/conceitos/fingir-a-internet). As duas na mesma rede interna.

## Prontas para usar

- **REMnux**: um Linux com as ferramentas já instaladas. Boa observadora.
- **FLARE-VM**: um programa da Mandiant que transforma um Windows em máquina de análise.

Baixe do site oficial e confira o hash.

## Contêiner serve?

Para **olhar** um arquivo, sem executar, sim. Para **rodar** malware de verdade, não. O contêiner divide o mesmo **kernel** com o seu computador. Uma falha no kernel, e a parede some. A máquina virtual tem um kernel próprio.

Neste módulo, a amostra é um programa **inofensivo**, escrito para estudo. Mesmo assim, ele roda com as portas fechadas:

```bash
docker run --rm --network none --read-only --cap-drop ALL \
  --security-opt no-new-privileges --memory 256m --pids-limit 64 \
  --tmpfs /trabalho:size=16m laboratorio bash
```

- `--network none`: nenhuma rede;
- `--read-only`: disco só de leitura, com uma pasta temporária;
- `--cap-drop ALL`: sem poderes especiais;
- os limites evitam que ele consuma a máquina.

## Prove cada parede

Não confie na configuração. **Teste**, de dentro:

```bash paredes.sh
#!/bin/bash
# roda DENTRO do laboratório: todo teste deve dizer FECHADO
testa() { if timeout 4 bash -c "$2" > /dev/null 2>&1; then echo "ABERTO   $1"; else echo "FECHADO  $1"; fi; }

testa "internet, por endereço"     'exec 3<>/dev/tcp/192.0.2.10/443'
testa "nomes de sites (DNS)"       'getent hosts example.com'
testa "roteador da casa"           'grep -q "^[^ ]*\s00000000" /proc/net/route'
testa "gravar no sistema"          'touch /usr/bin/teste'
testa "pastas de fora montadas"    'grep -E " (/mnt|/media|/host|/home)" /proc/mounts'
testa "controle do Docker"         'test -S /var/run/docker.sock'
testa "poderes de administrador"   'grep -q "^CapEff:.*[1-9a-f]" /proc/self/status'
```

No laboratório:

```text saída
FECHADO  internet, por endereço
FECHADO  nomes de sites (DNS)
FECHADO  roteador da casa
FECHADO  gravar no sistema
FECHADO  pastas de fora montadas
FECHADO  controle do Docker
FECHADO  poderes de administrador
```

E em um contêiner **comum**, sem os cuidados, com uma pasta compartilhada “só para facilitar”:

```text saída
FECHADO  internet, por endereço
ABERTO   nomes de sites (DNS)
ABERTO   roteador da casa
ABERTO   gravar no sistema
ABERTO   pastas de fora montadas
FECHADO  controle do Docker
ABERTO   poderes de administrador
```

São esses furos que ninguém nota olhando. A primeira linha deu FECHADO nos dois porque `192.0.2.10` é um endereço de exemplo, que não existe: no seu teste, ponha o de um servidor **seu**. Um teste que nunca dá ABERTO não testa nada.

Rode **toda vez**, antes de trazer a amostra.

## Na máquina virtual

- [ ] Placa de rede em **rede interna**, e não em NAT nem *bridge*
- [ ] Pasta compartilhada **desligada**
- [ ] Área de transferência e arrastar arquivos **desligados**
- [ ] USB desconectado
- [ ] Nenhuma conta sua aberta dentro dela
- [ ] Snapshot com o nome “LIMPO” e a data
- [ ] Hipervisor atualizado

Como levar a amostra para dentro, sem pasta compartilhada? Por um disco virtual ou imagem ISO, que você **desconecta** antes de executar.

## Aspectos que entregam o laboratório

Alguns programas percebem que estão em uma máquina virtual e se comportam bem, para enganar. Olham o tamanho do disco, o número de processadores, a falta de arquivos pessoais. Uma máquina de análise com nome comum, alguns documentos inventados e 4 GB de memória já resolve muitos casos. Ficou quieto demais? Isso também é um achado.

## Depois

1. Copie para fora só **texto**: suas anotações e indicadores.
2. Restaure o snapshot limpo.
3. Nunca use essa máquina para e-mail, banco ou estudo.

> [!nao] “Vou ligar a internet um minutinho”
>
> É o vazamento mais comum. Nesse minuto, a amostra avisa o dono, baixa a segunda parte e pode atacar outros a partir do **seu** endereço.

> [!atencao] Serviços prontos
>
> O [ANY.RUN](https://any.run/) e o [Hybrid Analysis](https://www.hybrid-analysis.com/) executam para você, no ambiente deles. Atenção: o que você envia pode ficar **público**. Nunca mande documento da empresa.
