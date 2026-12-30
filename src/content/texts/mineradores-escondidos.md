> [!definicao]
>
> No ***cryptojacking***, alguém roda na **sua** máquina um programa que faz contas para gerar criptomoeda. O lucro é dele. A energia, o desgaste e a fatura são seus.

> [!analogia] A extensão do vizinho na sua tomada
>
> A luz veio cara. Você troca lâmpadas, desliga o ferro, e nada. Um dia, atrás do vaso, acha um fio passando por baixo do muro. Tirar da tomada é fácil. A pergunta que fica é quando ele esteve no seu quintal.

```animacao
extensao-do-vizinho
```

## Onde aparece

| Lugar | Como chegou | Sintoma |
| --- | --- | --- |
| servidor | falha sem correção, painel exposto | processador alto o tempo todo |
| **nuvem** | [chave vazada](/conceitos/segredos-fora-do-codigo) | dezenas de máquinas em regiões que você não usa |
| contêineres | API do Docker ou do Kubernetes aberta | contêiner desconhecido |
| esteira de CI | conta falsa, projeto aberto | tarefas longas sem motivo |
| navegador | página com script | ventoinha ligada só naquele site |

O caso da nuvem assusta pelo valor. Quem rouba uma chave cria as máquinas **mais caras**, em todas as regiões, em minutos.

## Como achar

Um site tem vales e picos. Minerador é uma linha reta:

```text cpu.csv
hora,portal,arquivos
00,4,97
03,3,98
06,9,97
08,61,98
10,48,97
12,30,98
14,55,97
18,12,97
22,6,98
```

```py reta.py
import csv
from statistics import mean, pstdev

linhas = list(csv.DictReader(open("cpu.csv")))
for maquina in ("portal", "arquivos"):
    v = [int(l[maquina]) for l in linhas]
    reta = mean(v) > 70 and pstdev(v) < 5
    print(f"{maquina:<9} média {mean(v):>3.0f}%  variação {pstdev(v):>4.1f}  {'LINHA RETA: olhar' if reta else 'segue o dia das pessoas'}")
```

O resultado:

```text saída
portal    média  25%  variação 22.3  segue o dia das pessoas
arquivos  média  97%  variação  0.5  LINHA RETA: olhar
```

Os mais cuidadosos usam só metade do processador, ou param quando alguém entra na máquina. Continuam **retos** no gráfico. Por isso a variação diz mais do que a altura.

## Disfarces

- nome parecido com o de um processo do sistema, como `kworker` ou `systemd-net`;
- programa rodando de `/tmp`, `/dev/shm` ou `/var/tmp`;
- arquivo apagado do disco enquanto continua rodando.

O terceiro parece esperto e entrega. O Linux mostra. Aqui, um programa inofensivo (`sleep`) copiado, iniciado e apagado:

```bash
ls -l /proc/[0-9]*/exe 2>/dev/null | grep '(deleted)'
```

```text saída
/proc/NNN/exe -> /tmp/kworker-novo (deleted)
---
/tmp/kworker-novo 20 
```

Programa apagado e ainda rodando também acontece depois de uma atualização, até reiniciar o serviço. Diferença: nesse caso o caminho é de sistema, como `/usr/sbin/nginx`, e não `/tmp`.

## A pergunta que importa

Encerrar o processo leva um segundo. Faça antes:

1. **Anote** o processo, o pai, o usuário, o arquivo e as conexões.
2. **Guarde** uma cópia do arquivo e da tarefa que o inicia.
3. **Como entrou?** Olhe a data de criação e o que aconteceu minutos antes.
4. **O que mais fez?** A mesma porta serve para copiar dados.
5. Só então remova. De preferência, **recrie** a máquina a partir de uma fonte confiável.
6. Corrija a entrada e troque os segredos que estavam ali.

Muita gente para no processo encerrado. Em uma semana ele volta, porque a tarefa agendada e a falha continuam lá.

## Prevenir

- [ ] Alerta de **gasto** na nuvem, com valor baixo, no celular de alguém.
- [ ] Limite de máquinas por conta e regiões não usadas bloqueadas.
- [ ] Nada de API do Docker, Redis ou painel na internet.
- [ ] Contêineres com limite de processador e só leitura.
- [ ] Saída de rede limitada. Sem falar com o grupo de mineração, não há lucro.
- [ ] `/tmp` montado sem permissão de execução, onde couber.

## A fatura

Se aconteceu na nuvem, abra um chamado **logo**, explique a invasão e mostre as medidas. Os provedores costumam avaliar abatimento, sem obrigação de conceder. Demorar enfraquece o pedido.

> [!nao] Sem minerador
>
> O programa apagado do exemplo é o `sleep`, que só espera. Os números de consumo são inventados.

> [!atencao] Ponha o alerta hoje
>
> O aviso de gasto leva cinco minutos e é a detecção mais barata que existe para chave vazada. Serve até para quem não tem mais nada configurado.

## Fontes

- [ATT&CK T1496: uso indevido de recursos](https://attack.mitre.org/techniques/T1496/)
- [AWS: conta comprometida](https://docs.aws.amazon.com/awssupport/latest/user/security-best-practices.html)
