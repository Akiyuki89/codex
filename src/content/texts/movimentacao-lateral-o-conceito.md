> [!definicao]
>
> **Movimentação lateral** é passar de um sistema a outro **dentro** da rede, usando acessos obtidos no caminho, até chegar ao que interessa. No ATT&CK, é a tática TA0008.

> [!analogia] O dominó no chão da sala
>
> A primeira peça é pequena, e o dedo encosta de leve. As outras caem porque estão **perto** e em pé. Quem quer salvar o copo no fim da fila não precisa de uma peça mais pesada. Tira duas do meio, e a queda para ali.

```animacao
domino-na-sala
```

## Por que dá certo

Três condições, quase sempre presentes:

1. **A rede é plana.** Todo computador alcança todo computador.
2. **As senhas se repetem.** O mesmo administrador local em trinta máquinas, criado pela mesma imagem de instalação.
3. **Sobram credenciais.** Quem administra entra em uma estação comum, e algo da sua sessão fica ali.

Por isso ela é tão difícil de barrar com antivírus. Usa as portas da administração, com contas verdadeiras. Não há arquivo malicioso para achar.

## Conte os caminhos

Desenhe quem alcança quem, e com que credencial. Este é um recorte inventado:

```py caminhos.py
from collections import deque

# (origem, destino, por quê)
HOJE = [
    ("estação da cantina", "estação da secretaria", "mesma senha de administrador local"),
    ("estação da cantina", "impressora", "rede plana"),
    ("estação da secretaria", "servidor de arquivos", "conta da Lia"),
    ("estação da secretaria", "estação da TI", "mesma senha de administrador local"),
    ("estação da TI", "servidor do portal", "sessão da Eva aberta"),
    ("servidor do portal", "banco de notas", "conta do portal"),
]

def caminho(arestas, de, para):
    fila, visto = deque([[(de, "")]]), {de}
    while fila:
        c = fila.popleft()
        if c[-1][0] == para:
            return c
        for a, b, p in arestas:
            if a == c[-1][0] and b not in visto:
                visto.add(b)
                fila.append(c + [(b, p)])

def mostra(titulo, arestas):
    c = caminho(arestas, "estação da cantina", "banco de notas")
    print(titulo + (f": {len(c) - 1} passos" if c else ": SEM caminho"))
    for nome, por in (c or [])[1:]:
        print(f"   {nome:<23} {por}")

mostra("hoje", HOJE)
mostra("com senha local única por máquina", [a for a in HOJE if "administrador local" not in a[2]])
```

O resultado:

```text saída
hoje: 4 passos
   estação da secretaria   mesma senha de administrador local
   estação da TI           mesma senha de administrador local
   servidor do portal      sessão da Eva aberta
   banco de notas          conta do portal
com senha local única por máquina: SEM caminho
```

Da cantina ao banco de notas em quatro passos, sem nenhuma falha de programa. E **uma** mudança, senha local diferente em cada máquina, corta o caminho. No Windows, o **LAPS** faz isso sozinho, e já vem no sistema.

## As barreiras, por custo

| Barreira | Custo | Corta |
| --- | --- | --- |
| [Senha local única](/conceitos/contas-privilegiadas-e-pam) (LAPS) | baixo | máquina a máquina |
| Firewall da estação recusa entrada de outra estação | baixo | quase toda a propagação |
| Administrador não entra em estação comum | hábito | roubo de credencial |
| [Rede dividida](/conceitos/segmentacao-de-rede) | médio | o alcance |
| MFA para administrar | médio | senha roubada |
| Máquina só para administrar | médio | o último salto |

A segunda linha é a mais subestimada. O computador da biblioteca precisa falar com o servidor e a impressora. Com o da cantina, nunca.

## Como aparece

- entrada de **rede** entre duas estações;
- a mesma conta em muitas máquinas, em poucos minutos;
- administrador local entrando **pela rede**;
- serviço ou tarefa criada à distância;
- conta de serviço entrando em estação.

No Windows, o evento 4624 com tipo de logon 3 ou 10 e a origem, junto do 7045, conta quase tudo. A busca passo a passo está em [caçar movimentação lateral](/conceitos/cacar-movimentacao-lateral).

## Em um teste

Os testes profissionais tratam esta etapa com rédea curta: cada novo salto é avisado, máquina de pessoa fica fora, e muitas vezes o caminho é **demonstrado no papel**, como acima, sem andar por ele. A recomendação que sai é a mesma.

- [ ] Sabemos quais estações aceitam entrada de outras?
- [ ] A senha do administrador local é única?
- [ ] Quem administra tem conta separada?
- [ ] Um alerta tocaria com uma estação entrando em cinco?

> [!nao] Desenho inventado
>
> Os caminhos são de exemplo, e nada foi testado em rede. A ideia de tirar arestas vale para qualquer desenho que você faça.

> [!atencao] Uma folha e uma caneta
>
> Desenhe as máquinas e ligue as que se alcançam com a mesma senha. Dez minutos, e o próximo projeto de segurança aparece sozinho.

## Fontes

- [ATT&CK: Lateral Movement](https://attack.mitre.org/tactics/TA0008/)
- [Microsoft: Windows LAPS](https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview)
