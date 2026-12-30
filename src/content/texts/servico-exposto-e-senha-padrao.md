> [!definicao]
>
> Um **serviço exposto** aceita conexão de onde não deveria. Uma **senha padrão** é a que vem de fábrica, igual em todos os aparelhos, e está escrita no manual. Juntos, os dois dispensam qualquer vulnerabilidade.

> [!analogia] A cabana com a chave no capacho
>
> A cabana das férias tem fechadura nova, tranca dupla e cachorro. E um capacho. Debaixo dele, a chave, como em todas as cabanas daquela rua, porque a imobiliária sempre faz assim. O ladrão da região nunca aprendeu a abrir fechadura. Aprendeu a levantar capachos.

```animacao
chave-no-capacho
```

## Por que sobra aberto

- muitos programas, ao instalar, **escutam em todas** as placas de rede (`0.0.0.0` ou `[::]`);
- um teste abriu a porta em março, “só por hoje”;
- o contêiner publicou a porta e [passou por cima do firewall](/conceitos/montar-o-alvo-e-o-proxy);
- a nuvem deu um endereço público sem ninguém pedir;
- o aparelho veio com o painel ligado: câmera, impressora, nobreak, roteador.

## Exame 1: quem escuta, e para quem?

Compare o que está no ar com uma lista do **esperado**. Esta saída foi inventada, no formato do `ss`:

```py escuta.py
import re

ESPERADO = {("nginx", 443): "todos", ("sshd", 22): "interna", ("postgres", 5432): "local", ("redis-server", 6379): "local",
            ("prometheus", 9090): "interna"}

def alcance(ip):
    if ip in ("0.0.0.0", "[::]", "*"):
        return "todos"
    return "local" if ip.startswith("127.") or ip == "[::1]" else "interna"

for l in open("escuta.txt"):
    onde = l.split()[4]
    ip, porta = onde.rsplit(":", 1)
    prog = re.search(r'\("([^"]+)"', l)[1]
    quer, tem = ESPERADO.get((prog, int(porta))), alcance(ip)
    nota = "NINGUÉM SABE O QUE É" if quer is None else "ok" if quer == tem else f"ABERTO DEMAIS: deveria ser {quer}"
    print(f"{prog:<13}{porta:>5}  {tem:<8}{nota}")
```

O resultado:

```text saída
nginx          443  todos   ok
sshd            22  interna ok
postgres      5432  local   ok
redis-server  6379  todos   ABERTO DEMAIS: deveria ser local
python3       8000  todos   NINGUÉM SABE O QUE É
prometheus    9090  todos   ABERTO DEMAIS: deveria ser interna
```

O `python3` na porta 8000 é um clássico. Alguém subiu um servidor rápido para passar um arquivo e foi almoçar.

Confira **por fora** também. De outra máquina sua, com o [verificador de portas](/conceitos/verificador-de-portas-do-laboratorio), veja o que responde. O que está escutando e o que está alcançável são coisas diferentes, e as duas importam.

## Exame 2: quem ainda usa a de fábrica?

Não precisa tentar senhas. Mantenha um **inventário** com a data da troca:

```bash
awk -F, 'NR>1 && $4=="" {print ($5=="sim" ? "HOJE  " : "semana"), $1, "(" $2 ")"}' aparelhos.csv | sort
```

```text saída
HOJE   nobreak (energia)
semana camera-patio (camera)
semana impressora-2 (impressora)
```

O nobreak, exposto e com a senha do manual, desliga a escola inteira. E ninguém o chamaria de computador.

Quando o fabricante não permite trocar a senha, ou a troca volta ao padrão depois de uma queda de luz, o aparelho vai para uma [rede separada](/conceitos/segmentacao-de-rede), sem internet.

## Fechar

| O quê | Como |
| --- | --- |
| banco, cache, fila | escutar em `127.0.0.1` ou na rede dos servidores, **com** senha |
| painel de administração | só pela VPN ou por um proxy com login e segundo fator |
| SSH | só por chave, a partir de uma máquina de administração |
| aparelho de rede | senha própria, painel só na rede de gestão |
| porta de teste | não existe em servidor de verdade |

“Está na rede interna, não precisa de senha” deixou de valer. Basta um computador infectado, ou um [SSRF](/conceitos/ssrf-no-laboratorio-e-a-rede-interna), para alguém estar na rede interna.

Desde 2020, a Califórnia proíbe vender aparelhos conectados com a mesma senha para todos. O Reino Unido proíbe desde 2024. O que você comprou antes disso continua na parede.

## Perceber

- porta nova escutando: compare todo dia, avise na hora;
- entrada **com sucesso** em aparelho que ninguém administra há meses;
- conexão ao banco vinda de uma estação;
- painel acessado de madrugada.

No [ATT&CK](/conceitos/mitre-attack), procure *Exploit Public-Facing Application*, *External Remote Services* e *Default Accounts*.

- [ ] Lista do esperado no repositório, com motivo de cada porta.
- [ ] Exame diário, por dentro e por fora.
- [ ] Inventário de aparelhos com data da troca de senha.
- [ ] Nenhum serviço de dados sem senha.

> [!nao] Saídas inventadas
>
> As duas listas foram escritas para o exemplo. Nenhuma senha foi testada em aparelho nenhum.

> [!atencao] Ande pela escola
>
> Procure luzes piscando: atrás da TV, no depósito, em cima do armário. Tudo o que tem cabo de rede e não está no inventário é o próximo da lista.

## Fontes

- [CISA: eliminar senhas padrão](https://www.cisa.gov/resources-tools/resources/secure-design-alert-how-manufacturers-can-protect-customers-eliminating-default-passwords)
- [ATT&CK: contas padrão](https://attack.mitre.org/techniques/T1078/001/)
