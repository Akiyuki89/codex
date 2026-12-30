> [!definicao]
>
> Uma **varredura de laboratório** é uma medição planejada das portas dos **seus** sistemas: quais perguntas fazer, em que ordem, quanto demora e o que ficou sem resposta.

> [!analogia] Testar todas as torneiras da casa nova
>
> Você abre a da cozinha, a do banheiro, a do tanque. Tudo certo. Em março, a parede do corredor aparece molhada. Havia uma torneira de jardim atrás da casinha do gás, pingando desde sempre. O encanador não errou. Ele testou as que você mostrou.

```animacao
torneiras-da-casa
```

## A porta que não apareceu

Liguei dois serviços em `127.0.0.1`: um na porta 8080 e outro em uma porta alta qualquer, como faz muito programa de administração. Primeiro, a varredura padrão:

```bash
nmap -sT 127.0.0.1
```

```text saída
Not shown: 999 closed tcp ports (conn-refused)
PORT     STATE SERVICE
8080/tcp open  http-proxy
```

Agora, todas:

```bash
nmap -sT -p- 127.0.0.1
```

```text saída
Not shown: 65533 closed tcp ports (conn-refused)
PORT      STATE SERVICE
8080/tcp  open  http-proxy
47811/tcp open  unknown
```

A linha `Not shown` da primeira diz com clareza que só mil foram olhadas. Quase ninguém lê essa linha. Para a **sua** rede, use `-p-`.

## Quanto demora?

Na própria máquina, segundos. Em rede, depende do silêncio. Uma porta **fechada** responde na hora. Uma **filtrada** obriga a esperar e tentar de novo:

```py tempo.py
def minutos(portas, maquinas, espera, em_paralelo, tentativas=2):
    return portas * maquinas * espera * tentativas / em_paralelo / 60

for nome, n, m, e in [("mil portas, 50 máquinas, respondem", 1000, 50, 0.005),
                      ("todas as portas, 50 máquinas, respondem", 65535, 50, 0.005),
                      ("todas as portas, 50 máquinas, silêncio", 65535, 50, 1.0)]:
    t = minutos(n, m, e, 300)
    print(f"{nome:<41} {t / 60:6.1f} h" if t > 90 else f"{nome:<41} {t:6.1f} min" if t >= 1 else f"{nome:<41} segundos")
```

O resultado:

```text saída
mil portas, 50 máquinas, respondem        segundos
todas as portas, 50 máquinas, respondem      1.8 min
todas as portas, 50 máquinas, silêncio       6.1 h
```

A conta é grosseira, e a ferramenta é mais esperta que isso. Serve para explicar por que se varre de um ponto **interno**, sem firewall no meio, e em partes.

## UDP, o esquecido

DNS, SNMP, NTP e várias VPNs usam UDP. Nele não há aperto de mãos: o silêncio pode querer dizer “aberta” ou “bloqueada”, e o Nmap escreve `open|filtered`. Além disso, os sistemas limitam as respostas de “porta fechada”, e a varredura fica lentíssima.

A solução é perguntar **por dentro**. Quem está na máquina responde na hora:

```bash
ss -lntup        # tudo o que escuta, TCP e UDP, com o programa
```

Para a sua casa, isso é melhor que qualquer varredura. A varredura serve para **confirmar de fora** o que o `ss` disse, e para achar as máquinas em que você não tem acesso.

## Um roteiro

| Etapa | Comando | Para |
| --- | --- | --- |
| 1 | `nmap -sn 10.66.0.0/24` | quem existe na rede do laboratório |
| 2 | `nmap -sT -p- -oX foto.xml ALVO` | todas as portas TCP |
| 3 | `nmap -sU --top-ports 50 ALVO` | as UDP mais comuns |
| 4 | `nmap -sV -p LISTA ALVO` | [quem atende](/conceitos/descobrir-versoes-e-servicos) nas que abriram |
| 5 | comparar com a foto anterior | o que mudou |

A etapa 1 não acha quem ignora o chamado. Se o inventário diz que a máquina existe, use `-Pn` e pergunte assim mesmo.

## O bilhete que acompanha

Resultado sem contexto engana quem ler depois:

```text
quando    30/12/2026 14:00, durou 12 min
de onde   10.66.0.5, mesma rede dos servidores
comando   nmap -sT -p- -oX foto.xml 10.66.0.0/24
não vi    UDP; 10.66.0.40 desligada; rede dos alunos
```

A segunda linha importa muito. Da rede dos alunos, o resultado **deveria** ser outro. Rode de lá também: é o teste da sua [segmentação](/conceitos/segmentacao-de-rede).

- [ ] Autorização e aviso ao plantão.
- [ ] `-p-` no que é seu.
- [ ] De dois pontos diferentes, pelo menos.
- [ ] Equipamento frágil fora, ou um por vez.
- [ ] IPv6 também (`-6`).

> [!nao] Só em 127.0.0.1
>
> As varreduras duraram segundos, na própria máquina. A tabela de comandos usa a rede de laboratório do curso.

> [!atencao] Leia “Not shown”
>
> A partir de hoje, seja a primeira linha que você procura em qualquer resultado, seu ou de outra pessoa.

## Fontes

- [Nmap: especificar portas](https://nmap.org/book/man-port-specification.html)
- [Nmap: desempenho](https://nmap.org/book/man-performance.html)
