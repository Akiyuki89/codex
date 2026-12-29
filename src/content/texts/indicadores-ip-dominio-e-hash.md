> [!definicao]
>
> **Indicador de comprometimento**, ou *IoC*, é um dado técnico visto em um ataque: um endereço, um domínio, o hash de um arquivo. Achá-lo nos seus registros **sugere** que o mesmo ataque passou por aqui.

> [!analogia] O iogurte da geladeira
>
> O iogurte tem uma **data** na tampa. Hoje, é lanche. Daqui a dois meses, é problema. E se alguém arrancar a etiqueta? Ninguém sabe mais o que é, de quando é, nem quem comprou. Fica lá no fundo, ocupando lugar. Muita lista de endereços perigosos é essa geladeira: cheia de potes **sem etiqueta**.

```animacao
iogurte-na-geladeira-cy
```

## Os três mais comuns

| Tipo | Ponto forte | Ponto fraco | Vale por |
| --- | --- | --- | --- |
| **Hash** | Aponta um arquivo exato | Muda com **uma** letra | Anos, mas acha pouco |
| **IP** | Fácil de procurar | Muda de dono, é dividido por muitos | Dias a semanas |
| **Domínio** | Custa um pouco mais trocar | Pode ser um site honesto invadido | Semanas a meses |

Veja a fragilidade do hash, com quatro letras e depois com um ponto a mais:

```text saída
$ printf 'test' | sha256sum
9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08  -
$ printf 'test.' | sha256sum
4ee3df88f682d376531d8803f2ccbee56d075cd248fc300f55dfe8596a7354b7  -
```

Nada em comum. Quem altera um byte do arquivo sai da lista.

## A etiqueta

Uma pista sozinha não diz nada. A tabela que usei no teste:

```text indicadores.csv
tipo,valor,contexto,fonte,confianca,vence
dominio,cdn-imagens[.]example[.]net,conversa a cada 5 minutos,CERT parceiro,alta,2027-03-28
ip,198.51.100[.]7,entrou pela VPN de duas escolas,CERT parceiro,alta,2027-01-27
ip,203.0.113[.]80,hospedou uma página falsa,lista pública,baixa,2027-01-10
ip,198.51.100[.]99,varredura em 2025,lista pública,baixa,2025-06-30
ip,10.0.4[.]12,"copiado do relatório de outra escola",planilha,baixa,2027-01-10
sha256,9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08,arquivo de exemplo,CERT parceiro,alta,2027-12-29
```

Repare nos **colchetes** em `example[.]net`. É um costume da área: o endereço fica “quebrado” para ninguém clicar sem querer. Antes de procurar, é preciso consertar.

## Limpar e procurar

```py indicadores.py
import csv
import ipaddress
import json
from datetime import date

HOJE = date(2026, 12, 29)
NOSSOS = [ipaddress.ip_network("10.0.0.0/8"), ipaddress.ip_network("192.0.2.0/24")]
COMPARTILHADOS = {"203.0.113.80": "hospedagem com milhares de sites"}


def limpar(valor):
    """Relatórios trocam pontos e http para ninguém clicar sem querer."""
    return valor.replace("[.]", ".").replace("(.)", ".").replace("hxxp", "http").strip().lower()


ativos = {}
for i in csv.DictReader(open("indicadores.csv")):
    valor = limpar(i["valor"])
    if date.fromisoformat(i["vence"]) < HOJE:
        print(f"fora   {valor:28} venceu em {i['vence']}")
        continue
    if i["tipo"] == "ip" and any(ipaddress.ip_address(valor) in rede for rede in NOSSOS):
        print(f"fora   {valor:28} é endereço nosso")
        continue
    ativos[valor] = i | {"acao": "avisar" if valor in COMPARTILHADOS else "procurar"}

for linha in open("trafego.jsonl"):
    e = json.loads(linha)
    for campo in ("ip", "dominio", "sha256"):
        i = ativos.get(e.get(campo, "").lower())
        if i:
            nota = COMPARTILHADOS.get(e[campo], i["contexto"])
            print(f"ACHOU  {e[campo][:28]:28} {e['hora']} em {e['maquina']} | {i['acao']} | {nota}")
```

O resultado, sobre um registro pequeno que montei:

```text saída
fora   198.51.100.99                venceu em 2025-06-30
fora   10.0.4.12                    é endereço nosso
ACHOU  198.51.100.7                 22:14 em vpn | procurar | entrou pela VPN de duas escolas
ACHOU  203.0.113.80                 09:20 em sec-02 | avisar | hospedagem com milhares de sites
ACHOU  cdn-imagens.example.net      22:16 em sec-03 | procurar | conversa a cada 5 minutos
```

Três coisas aconteceram antes da busca:

1. Um indicador **vencido** saiu
2. Um endereço **interno** saiu. Era da rede da *outra* escola, copiado junto. Aqui, acusaria o nosso próprio servidor
3. Um endereço **compartilhado** ficou, mas só como aviso

## O que cada achado pede

**A VPN, às 22h14**, é o mais grave. Confiança alta, contexto claro e uma entrada na nossa rede. Quem entrou? É conta de quem?

**O domínio, às 22h16**, dois minutos depois. Juntos, contam uma história.

**A hospedagem, às 9h20**, provavelmente é alguém lendo um blog. Vale uma olhada no **nome** do site visitado, e só.

## Olhar para trás

**Chegou uma lista nova**

```fluxo
Limpe: vencidos, internos, compartilhados
Procure nos últimos 90 dias
Achou? Abra um caso
Ligue o aviso para o futuro, com vencimento
```

Muita gente faz só o último passo. O relatório costuma sair **semanas** depois do ataque. Se passou por você, o rastro está no passado.

- [ ] Todo indicador tem fonte, contexto, confiança e data de saída
- [ ] Endereços internos e grandes serviços nunca entram em bloqueio
- [ ] A lista é limpa sozinha, todo dia
- [ ] Procuro no histórico, além de vigiar daqui em diante
- [ ] Sei quantos indicadores viraram um caso de verdade neste ano

> [!nao] Colecionar
>
> Um milhão de indicadores sem contexto gera alarme falso e deixa tudo mais lento. Cem bem explicados, do seu setor, ajudam mais.

> [!atencao] Não achar o indicador não inocenta ninguém
>
> O mesmo grupo troca de endereço entre uma vítima e outra. A ausência diz só que **aquele** endereço não apareceu. Para procurar o que muda menos, veja [táticas e técnicas](/conceitos/taticas-tecnicas-e-procedimentos).
