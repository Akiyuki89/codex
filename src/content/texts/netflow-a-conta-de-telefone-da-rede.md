> [!definicao]
>
> **NetFlow** é um registro resumido do tráfego. Para cada conversa, o roteador anota origem, destino, portas, horário, pacotes e bytes. Essa linha se chama **fluxo**. O conteúdo não é guardado. O **IPFIX** é a versão padronizada da mesma ideia.

> [!analogia] A conta de telefone
>
> A conta mostra o **número** discado, a **hora** e a **duração**. Não traz uma palavra da conversa. Mesmo assim, ela responde a muita coisa. Quem ligou 40 vezes para o mesmo número? Quem fez uma chamada de três horas às 4 da manhã? Se um telefone liga para um número estranho **de cinco em cinco minutos**, sem parar, não é saudade. É uma máquina.

```animacao
conta-de-telefone-cy
```

## Resumo ou gravação?

| | [Captura de pacotes](/conceitos/tcpdump-capturar-pelo-terminal) | NetFlow |
| --- | --- | --- |
| Guarda | Tudo, inclusive o conteúdo | Uma linha por conversa |
| Tempo guardado | Horas ou dias | Meses |
| Responde | O que foi dito | Quem, quando e quanto |
| Privacidade | Muito sensível | Menos sensível, mas ainda pessoal |

Medimos a diferença. Um trecho de 25 segundos na rede dos alunos ocupou **3,1 MB** em captura. Os fluxos do mesmo trecho couberam em cerca de **3 KB**.

## As três peças

**Do roteador à resposta**

```fluxo
Exportador: o roteador, ou o softflowd no Linux, resume as conversas
Coletor: o nfcapd recebe e grava os arquivos
Consulta: o nfdump responde às perguntas
```

```bash
# no servidor que guarda
nfcapd -w /var/log/fluxos -p 9995 -t 300

# no roteador Linux, olhando a rede dos alunos
sudo softflowd -i lan.20 -n 10.20.30.50:9995 -v 9
```

Exporte pela rede de gerência: o NetFlow costuma viajar por UDP e sem cifra.

Os resultados abaixo saíram de uma captura gravada no laboratório, convertida em fluxos com o `nfpcapd`, da mesma família.

## Primeira pergunta: quem recebeu mais?

```bash
nfdump -R /var/log/fluxos -s dstip/bytes -n 3
```

```text
  Dst IP Addr       Flows(%)    Packets(%)       Bytes(%)
  10.20.20.31        8(22.9)     209(40.2)    3.1 M(98.5)
198.51.100.80       14(40.0)     262(50.4)    26180( 0.8)
 10.20.20.185        9(25.7)      45( 8.7)    20605( 0.7)
```

O computador `.31` recebeu 98,5% de tudo. Ele baixou uma apostila. É alto, e tem explicação.

## Segunda pergunta: quem tem hora marcada?

O notebook `.185` quase não gastou nada, e por isso passaria despercebido. Olhe o **ritmo** dele:

```bash
nfdump -R /var/log/fluxos -q -O tstart -o 'fmt:%ts %sa %da %dp %byt' \
  'src ip 10.20.20.185 and dst port 443 and packets > 1'
```

```text
22:41:59.258   10.20.20.185   198.51.100.80   443   2240
22:42:04.267   10.20.20.185   198.51.100.80   443   2240
22:42:09.277   10.20.20.185   198.51.100.80   443   2240
22:42:14.286   10.20.20.185   198.51.100.80   443   2240
22:42:19.296   10.20.20.185   198.51.100.80   443   2240
22:42:24.306   10.20.20.185   198.51.100.80   443   2240
```

De 5 em 5 segundos, sempre com 2240 bytes. Ninguém navega assim. É um **programa**. No laboratório, era um teste nosso, que imitava um verificador de atualizações. Em uma rede real, as duas hipóteses são:

| Legítimo | Suspeito |
| --- | --- |
| Monitoramento, atualização, relógio | Programa malicioso perguntando “há ordens para mim?” |
| Destino conhecido, em várias máquinas | Destino raro, em uma máquina só |
| O dono sabe explicar | Ninguém reconhece |

O nome desse padrão é ***beaconing***, como um farol que pisca. Programas mais cuidadosos variam o intervalo. Procure também o que é **quase** regular e dura dias.

## Outras perguntas prontas

| Suspeita | O que procurar |
| --- | --- |
| Vazamento de dados | Máquina que envia muito mais do que costuma, para fora |
| Algo se espalhando | Uma origem, a mesma porta, muitos destinos internos |
| Segmentação furada | Fluxo entre redes que não deviam se falar |
| Desde quando? | O **primeiro** fluxo para o endereço suspeito |

A última é a mais valiosa em um incidente. Com a data do primeiro contato, você sabe até onde voltar nos outros registros.

- [ ] Coleta do lado de **dentro** do NAT, para ver a máquina verdadeira
- [ ] Relógios sincronizados em todos os equipamentos
- [ ] Guarda de pelo menos três meses, conforme a política da empresa
- [ ] Acesso restrito: o histórico mostra hábitos de pessoas

> [!nao] Coletar e só olhar no dia do incidente
>
> Sem saber o que é normal, tudo parece estranho. Veja os dez maiores destinos toda semana. Em um mês você reconhece o que não combina.

> [!atencao] Alguns equipamentos anotam por amostra
>
> Em redes muito rápidas, o roteador pode registrar 1 pacote a cada 1.000. Serve para medir volume, mas conversas curtas somem, e são justamente as do farol. Descubra a taxa de amostragem antes de concluir que “não houve contato”.
