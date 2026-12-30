> [!definicao]
>
> O **Nmap** é um programa livre, de 1997, que descobre **máquinas** e **portas** em uma rede e tenta dizer que serviço atende em cada uma. Para a defesa, é uma ferramenta de **inventário**.

> [!analogia] Contar as janelas acesas do prédio
>
> Do outro lado da rua, à noite, a síndica olha a fachada. Sabe quantos apartamentos estão ocupados. Hoje há uma luz no 603, que está vazio desde março. Ela não entrou em lugar nenhum. Só comparou com o que esperava ver.

```animacao
janelas-acesas
```

## Primeiro, a autorização

Procurar portas na rede dos outros pode ser entendido como preparação de ataque, e muitos contratos de internet proíbem. Use no **seu** computador, no seu laboratório, ou com [autorização escrita](/conceitos/autorizacao-por-escrito). Tudo aqui aponta para `127.0.0.1`.

## Três respostas

| Estado | O que houve | Quer dizer |
| --- | --- | --- |
| `open` | alguém atendeu | há um programa ali |
| `closed` | a máquina respondeu “não há ninguém” | alcançável, sem serviço |
| `filtered` | silêncio | algo no caminho descartou |

`filtered` não é o mesmo que seguro. É “não sei”.

## Uma foto da própria máquina

Aqui, o laboratório tem três serviços ligados. A lista esperada pela escola diz que deveriam ser dois:

```bash
nmap -sT -p 8000-9100 -oX foto.xml 127.0.0.1
```

```text saída
PORT     STATE SERVICE
8080/tcp open  http-proxy
8443/tcp open  https-alt
9090/tcp open  zeus-admin
```

A coluna `SERVICE` é só o nome que costuma usar aquele número. Quem atende de verdade é outra pergunta, respondida pela opção `-sV`, que conversa com o serviço.

## Comparar com o combinado

O XML foi feito para programas lerem. Este compara com a lista da escola:

```text esperadas.txt
8443 portal
8080 cantina
5432 banco
```

```py compara.py
import xml.etree.ElementTree as ET

esperadas = dict(l.split() for l in open("esperadas.txt"))
abertas = {p.get("portid") for p in ET.parse("foto.xml").iter("port")
           if p.find("state").get("state") == "open"}

for p in sorted(abertas - esperadas.keys()):
    print(f"SOBROU  {p}: aberta e fora da lista. Quem é o dono?")
for p in sorted(esperadas.keys() - abertas):
    print(f"FALTOU  {p}: {esperadas[p]} deveria atender. Caiu, ou não foi testada?")
for p in sorted(abertas & esperadas.keys()):
    print(f"ok      {p}: {esperadas[p]}")
```

O resultado:

```text saída
SOBROU  9090: aberta e fora da lista. Quem é o dono?
FALTOU  5432: banco deveria atender. Caiu, ou não foi testada?
ok      8080: cantina
ok      8443: portal
```

O banco “faltou” porque a porta 5432 **não estava no intervalo pedido**. Antes de concluir, confira o que foi perguntado. É o engano mais comum de quem lê o resultado de outra pessoa.

O próprio Nmap traz o `ndiff`, que compara duas fotos em XML.

## De dentro e de fora

Rode dos dois lugares. De dentro, mostra o que um funcionário ou um malware alcançaria. De fora, o que a internet vê. As respostas são diferentes, e as duas importam. E lembre do **IPv6** (`-6`). Muita porta fechada em um está aberta no outro.

## Com cuidado

Alguns equipamentos não aguentam perguntas demais: impressoras antigas, telefones, [máquinas industriais](/conceitos/vigiar-sem-parar-a-fabrica). Comece devagar, avise o time e escolha o horário. Não use scripts de categorias `intrusive`, `dos` ou `exploit` em rede de trabalho.

## Quando é alguém olhando você

No firewall aparece uma origem tocando muitas portas, ou muitas máquinas na mesma porta. Na internet isso acontece o dia inteiro, feito por robôs, e não merece alarme. **De dentro** merece sempre: nenhuma estação tem motivo para procurar as vizinhas.

- [ ] Foto mensal, de dentro e de fora.
- [ ] Lista esperada com dono por porta.
- [ ] Diferença vira tarefa no mesmo dia.
- [ ] Alarme para varredura interna.

> [!nao] Tudo em 127.0.0.1
>
> Os três serviços são servidores vazios, ligados por segundos. A versão usada é a do Ubuntu 24.04. O `ndiff` não foi executado aqui.

> [!atencao] Guarde a primeira hoje
>
> Mesmo sem lista esperada, salve o XML com a data no nome. Em um mês, ele vira a lista.

## Fontes

- [Nmap: guia de referência](https://nmap.org/book/man.html)
- [Nmap: questões legais](https://nmap.org/book/legal-issues.html)
