> [!definicao]
>
> **Movimentação lateral** é passar de uma máquina para **outra**, dentro da rede, depois da primeira entrada. Caçá-la é procurar **caminhos** entre máquinas que não costumam existir.

> [!analogia] O gato nos telhados
>
> O gato da vizinha sempre faz o mesmo passeio: do muro dela para o telhado da padaria, e volta. Todo mundo já sabe. Uma noite, ele vai da padaria para o **açougue**, do açougue para a **peixaria**, e da peixaria para a janela da **cozinha**. Cada pulinho é coisa de gato. A **sequência** conta aonde ele queria chegar.

```animacao
gato-nos-telhados-cy
```

## Modelo mental

A primeira máquina invadida costuma ser a mais fácil: um notebook, um site esquecido. O que interessa está em **outro** lugar. Para chegar lá, usam-se serviços normais de acesso remoto com credenciais **válidas**, achadas no caminho.

No ATT&CK, é a tática [TA0008](https://attack.mitre.org/tactics/TA0008/). A técnica mais comum da lista é a [T1021](https://attack.mitre.org/techniques/T1021/), serviços remotos.

**Por que a falha existe:** redes internas planas, em que tudo fala com tudo, e contas que abrem muitas portas.

## Impacto

Um incidente de **uma** máquina vira de **todas**. É a diferença entre reinstalar um notebook na sexta e parar a escola por três semanas.

## O registro que serve

Bastam quatro campos por acesso: hora, conta, origem e destino.

| Onde | Evento |
| --- | --- |
| Linux | Linha `Accepted` do servidor SSH |
| Windows | **4624**: tipo 3 é pela rede, tipo 10 é área de trabalho remota |
| Windows | **4648**: usou outra credencial de propósito |
| Rede | Conexões entre servidores, no firewall interno |

## Aprender os caminhos e emendar os novos

O programa trata os 30 dias anteriores como costume. Depois, junta saltos novos em que a pessoa **sai de onde acabou de chegar**, em até uma hora:

```py lateral.py
import json
from collections import defaultdict
from datetime import datetime, timedelta

CORTE = datetime(2026, 12, 28)          # antes disto é história; depois, a caça
visto, novos = set(), defaultdict(list)

for linha in open("acessos.jsonl"):
    e = json.loads(linha)
    quando = datetime.fromisoformat(e["hora"])
    caminho = (e["conta"], e["de"], e["para"])
    if quando >= CORTE and caminho not in visto:
        novos[e["conta"]].append((quando, e["de"], e["para"]))
    visto.add(caminho)

print(f"{len(visto)} caminhos conhecidos")
for conta, saltos in novos.items():
    saltos.sort()
    # emenda: chegou em B e, em até uma hora, saiu de B para C
    corrente = [saltos[0]]
    for s in saltos[1:]:
        if s[1] == corrente[-1][2] and s[0] - corrente[-1][0] < timedelta(hours=1):
            corrente.append(s)
    marca = "CORRENTE" if len(corrente) >= 3 else "caminho novo"
    trajeto = " > ".join([corrente[0][1]] + [c[2] for c in corrente])
    print(f"{marca:12} {conta:9} {corrente[0][0]:%d/%m %H:%M}  {trajeto}")
```

O resultado, com dados que gerei para o exemplo:

```text saída
15 caminhos conhecidos
caminho novo eva       28/12 10:12  notebook-eva > video
CORRENTE     copia     28/12 22:14  notebook-rui > portal > notas > backup
```

As duas linhas são **novidade**. O peso é bem diferente:

- **Eva:** administradora, em horário de trabalho, da máquina dela, para um servidor da equipe. Provavelmente, um chamado
- **copia:** conta de **serviço**, à noite, saindo do **notebook de uma pessoa**, em três saltos, até o servidor de **cópias**

Uma conta de serviço tem trajeto fixo. A `copia` só sai do servidor de backup. Vê-la **partir** de um notebook já bastaria.

## Perguntas para o achado

**Antes de concluir**

```fluxo
Havia manutenção marcada?
A conta costuma sair desta máquina?
O que aconteceu na origem uma hora antes?
O que ela fez no último destino?
```

A terceira leva à **entrada**. A quarta mede o **estrago**.

## Como corrigir

| Medida | O que tira do invasor |
| --- | --- |
| [Segmentar](/conceitos/segmentacao-de-rede) a rede | O caminho em si |
| Estação não fala com estação | O salto mais comum |
| Administrar só por uma máquina própria | Senhas fortes espalhadas |
| Senha local **diferente** em cada máquina | Uma senha que abre todas |
| Conta de serviço presa à origem e ao destino | O caso acima, inteiro |
| MFA também **dentro** da rede | O valor da senha roubada |

O firewall de cada máquina já faz boa parte: ninguém precisa abrir acesso remoto para a rede inteira.

- [ ] Servidores só aceitam administração de endereços definidos
- [ ] Conta de serviço usada fora do lugar gera alerta **alto**
- [ ] O servidor de cópias não aceita login vindo dos outros
- [ ] Os acessos entre servidores ficam guardados por 90 dias
- [ ] Sei desligar uma máquina da rede em minutos

> [!nao] Confiar porque a senha estava certa
>
> Quase todo salto usa credencial válida. “Login com sucesso” é o começo da investigação.

> [!atencao] Trinta dias podem já estar sujos
>
> Se alguém está dentro há dois meses, o caminho dele entrou no costume. Leia a lista de caminhos conhecidos **uma vez**, à mão, com quem cuida dos servidores.
