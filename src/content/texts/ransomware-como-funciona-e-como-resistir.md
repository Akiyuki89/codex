> [!definicao]
>
> ***Ransomware*** é o malware que **impede o uso** dos dados, quase sempre cifrando arquivos, e cobra resgate. Hoje costuma vir com **dupla extorsão**: os dados são copiados antes, e a ameaça passa a ser também a publicação.

> [!analogia] O cadeado que não é seu no seu armário
>
> Está tudo lá dentro: uniforme, chuteira, documentos. A porta é sua, o cadeado não. Há um bilhete com um preço. Se você tivesse outra muda de roupa em casa, o bilhete seria só um papel irritante.

```animacao
cadeado-alheio
```

## O último ato

Quando a tela de resgate aparece, o ataque já terminou. O caminho costuma levar de horas a semanas:

| Fase | O que acontece | Onde perceber |
| --- | --- | --- |
| 1. **Entrada** | senha roubada na VPN, falha na borda, anexo | entrada inédita, [zero-day ou n-day](/conceitos/zero-day) |
| 2. **Reconhecimento** | mapear a rede, achar servidores | uma máquina procurando todas |
| 3. **Poder** | chegar a administrador do domínio | conta nova em grupo forte |
| 4. **Cópia** | levar dados para fora | [saída de volume incomum](/conceitos/detectar-dados-saindo) |
| 5. **Preparar** | apagar cópias, desligar antivírus | proteção desativada, cópias removidas |
| 6. **Trancar** | cifrar tudo junto, de madrugada | milhares de arquivos em minutos |

Cada fase é uma chance. Quem só vigia a 6 vigia a única em que já é tarde.

## Por que não dá para “quebrar”

Os programas usam criptografia comum e forte, a mesma que [protege o seu banco](/conceitos/criptografia-simetrica-e-assimetrica). Cada arquivo ganha uma chave, e essas chaves são trancadas com outra, que só os criminosos têm. Quando existe ferramenta gratuita para recuperar, foi por erro deles ou por apreensão policial. Vale sempre consultar o projeto *No More Ransom*.

## O sinal da fase 6

Um arquivo de texto tem padrões. Cifrado, parece sorteio. A medida disso é a **entropia**, de 0 a 8. Uma pasta em que muitos arquivos mudam e a entropia pula ao mesmo tempo é um alarme e tanto:

```py mudou.py
import math
from collections import Counter
from pathlib import Path

def entropia(b):
    n = len(b)
    return -sum(c / n * math.log2(c / n) for c in Counter(b).values())

suspeitos = mudados = 0
for a in sorted(Path("antes").iterdir()):
    x, y = a.read_bytes(), (Path("depois") / a.name).read_bytes()
    if x == y:
        continue
    mudados += 1
    e1, e2 = entropia(x), entropia(y)
    salto = e2 > 7.5 and e2 - e1 > 2
    suspeitos += salto
    print(f"{a.name}  {e1:.1f} -> {e2:.1f}  {'virou ruído' if salto else 'edição comum'}")
print("ALARME" if suspeitos >= 3 else "ok", f"({suspeitos} de {mudados} alterados)")
```

O resultado:

```text saída
ata1.txt  3.6 -> 8.0  virou ruído
ata2.txt  3.6 -> 8.0  virou ruído
ata3.txt  3.6 -> 3.6  edição comum
ata4.txt  3.6 -> 8.0  virou ruído
ata5.txt  3.6 -> 8.0  virou ruído
ata6.txt  3.6 -> 8.0  virou ruído
ALARME (5 de 6 alterados)
```

Uma foto ou um ZIP já têm entropia alta. Por isso o programa olha o **salto** e a **quantidade**, e não o valor sozinho. Ferramentas prontas somam outros sinais, como arquivos-isca que ninguém deveria tocar.

## O que decide

Três perguntas separam um dia ruim de um desastre:

1. Existe cópia que **a conta de administrador não consegue apagar**?
2. Alguém já **restaurou** a partir dela, e sabe quanto demora?
3. O portal consegue funcionar em papel enquanto isso?

Contra a publicação dos dados, a cópia não ajuda. Ali só vale ter **menos** dado guardado e tê-lo separado.

## Reduzir a chance

- [ ] MFA resistente a phishing em VPN, e-mail e administração.
- [ ] Nada de acesso remoto direto na internet.
- [ ] Borda (VPN, firewall) corrigida em horas.
- [ ] Contas de administrador separadas, usadas só nos servidores.
- [ ] Estações sem falar entre si.
- [ ] EDR com proteção contra desativação e alguém para atender o alarme de madrugada.
- [ ] [Cópia 3-2-1 com uma parte imutável](/conceitos/backup-que-resiste-a-ransomware).

## Se acontecer

Tire da rede sem desligar, avise pelo canal combinado, preserve provas e não negocie sozinho. O passo a passo está em [as primeiras horas](/conceitos/ransomware-as-primeiras-horas). Pagar não garante a volta dos dados nem o silêncio, e pode ter implicação legal.

> [!nao] Nada foi cifrado
>
> Os arquivos de “depois” foram preenchidos com números sorteados, só para medir. Não há aqui código que tranque arquivos.

> [!atencao] Teste uma pasta
>
> Restaure hoje **uma** pasta da cópia, em outra máquina, com cronômetro. É a informação mais valiosa que você terá no dia ruim.

## Fontes

- [CISA: guia StopRansomware](https://www.cisa.gov/stopransomware/ransomware-guide)
- [No More Ransom](https://www.nomoreransom.org/pt/index.html)
- [ATT&CK T1486](https://attack.mitre.org/techniques/T1486/)
