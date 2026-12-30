> [!definicao]
>
> **Antivírus** é o programa que examina arquivos e atividades em busca de malware. Trabalha com duas ideias: a **assinatura**, que compara com o que já se conhece, e o **comportamento**, que observa o que o programa **faz**.

> [!analogia] O segurança da loja com o álbum de fotos
>
> Com o álbum na mão, ele reconhece na porta quem já furtou ali. Basta um boné e um bigode para o álbum falhar. O outro segurança não tem álbum. Repara em quem põe três perfumes no bolso, seja quem for. Às vezes para um cliente distraído.

```animacao
album-do-seguranca
```

## Quatro camadas

| Camada | Pergunta | Ponto forte | Ponto fraco |
| --- | --- | --- | --- |
| **Resumo** (*hash*) | é este arquivo exato? | sem engano | muda um byte, falha |
| **Padrão** | contém estes trechos? | pega variações | é preciso conhecer uma |
| **Aprendizado** | parece com os ruins? | pega novidades | difícil explicar o erro |
| **Comportamento** | o que está fazendo? | não depende do arquivo | age depois de começar |

E há a **reputação** na nuvem: quantas máquinas no mundo já viram este arquivo? Um programa que só existe no seu computador é, por si, estranho.

## Os quatro na mesma mesa

Cinco arquivos de texto fazem o papel de programas. O “ruim conhecido” tem uma frase marcante e uma lista de ações:

```py motor.py
import hashlib
from pathlib import Path

CONHECIDOS = {hashlib.sha256(Path("arq/conhecido.txt").read_bytes()).hexdigest()}
PESO = {"altera_300_arquivos": 4, "apaga_copias": 4, "lista_pastas": 1}

print(f"{'arquivo':<13}{'resumo':<9}{'padrão':<9}comportamento")
for nome in ("conhecido", "variante", "inedito", "compactador", "editor"):
    dado = Path(f"arq/{nome}.txt").read_bytes()
    resumo = hashlib.sha256(dado).hexdigest() in CONHECIDOS
    padrao = b"trancador-exemplo" in dado
    acoes = dado.decode().split("acoes:")[1].strip().split(",")
    pontos = sum(PESO.get(a.strip(), 0) for a in acoes)
    v = "BLOQUEIA" if pontos >= 5 else "ok"
    print(f"{nome:<13}{'PEGA' if resumo else '-':<9}{'PEGA' if padrao else '-':<9}{pontos} pontos, {v}")
```

O resultado:

```text saída
arquivo      resumo   padrão   comportamento
conhecido    PEGA     PEGA     9 pontos, BLOQUEIA
variante     -        PEGA     9 pontos, BLOQUEIA
inedito      -        -        9 pontos, BLOQUEIA
compactador  -        -        5 pontos, BLOQUEIA
editor       -        -        0 pontos, ok
```

Desça a tabela. A `variante` só ganhou um espaço no fim das linhas e já escapou do resumo. O `inedito` escapou dos dois primeiros, e caiu pelo que **faz**. E o `compactador` é honesto e foi bloqueado junto, porque mexer em trezentos arquivos é o trabalho dele.

Subir o limite para 6 livraria o compactador. E se um ruim não apagasse as cópias? Passaria também. **Não existe limite perfeito**, existe escolha. A saída prática é uma exceção para aquele compactador, e só para ele.

## Exceções são buracos

- [ ] Por **assinatura do editor** ou resumo, nunca por pasta inteira.
- [ ] Com motivo, dono e data para rever.
- [ ] Nunca `Downloads`, `Temp` nem “C:\ inteiro porque ficou rápido”.
- [ ] Mudança de exceção gera alerta (no Defender, evento 5007).

Muita invasão começa **criando** uma exceção.

## O que vem no Windows basta?

Para uso doméstico, o Microsoft Defender ligado, com nuvem e proteção contra adulteração, vai bem nos testes independentes. Dois antivírus ao mesmo tempo se atrapalham. Para empresa, a diferença está na **central**: ver todas as máquinas, investigar e isolar de longe. Isso é o [EDR](/conceitos/edr-e-xdr).

No macOS há o XProtect. No Linux, servidores costumam usar um agente de EDR. O ClamAV ajuda a examinar e-mails e arquivos que serão entregues a outros.

## O que ele não vê

- senha roubada usada por alguém de fora;
- golpe em que a própria pessoa transfere;
- [ferramenta legítima](/conceitos/malware-sem-arquivo-fileless) mal usada, se só houver assinatura;
- a máquina onde não foi instalado.

O último é o mais frequente. Compare a lista do antivírus com a do inventário.

## Conferir se funciona

Existe um arquivo **inofensivo** que todos os antivírus tratam como vírus, para teste: o **EICAR**. Baixe do site oficial em uma máquina comum. O alarme precisa tocar em dois lugares: na tela **e** na central, e alguém precisa ver.

- [ ] Todas as máquinas do inventário na central.
- [ ] Atualização há menos de um dia.
- [ ] Proteção contra adulteração ligada.
- [ ] Teste com EICAR a cada trimestre.

> [!nao] Um motor de brinquedo
>
> Os “programas” são arquivos de texto, e as ações, palavras. Antivírus reais usam milhares de sinais. Não rodei o EICAR aqui.

> [!atencao] Procure o silêncio
>
> Peça a lista das máquinas que não falam com a central há sete dias. É ali que o próximo caso vai começar.

## Fontes

- [EICAR](https://www.eicar.org/download-anti-malware-testfile/)
- [AV-TEST: resultados](https://www.av-test.org/en/)
- [Microsoft: eventos do Defender](https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-microsoft-defender-antivirus)
