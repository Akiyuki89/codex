> [!definicao]
>
> **Persistência** é o que permite a um invasor **voltar** depois que a máquina reinicia, a sessão cai ou a senha muda. Caçá-la é conferir a lista de tudo que inicia ou entra sozinho.

> [!analogia] O papelzinho na janela
>
> Toda noite, o zelador fecha as janelas da escola. Um dia, ao limpar o banheiro, nota um **papelzinho dobrado** na trava. A janela parece fechada, mas abre com um empurrão. Ninguém entrou naquele momento. Alguém só deixou **pronto** para voltar. O zelador faz o certo: antes de tirar o papel, confere as **outras** janelas. Eram três.

```animacao
papelzinho-na-janela-cy
```

## Modelo mental

Entrar dá trabalho. Quem entrou não quer repetir o trabalho amanhã. Então usa um recurso **legítimo** do sistema, feito para iniciar coisas sozinho. No ATT&CK, a tática é a [TA0003](https://attack.mitre.org/tactics/TA0003/).

A boa notícia: esses lugares são **conhecidos** e mudam pouco. Isso torna a caça uma das melhores para começar.

## Onde olhar

| Lugar | Linux | Windows |
| --- | --- | --- |
| Tarefas | cron, temporizadores do systemd | Agendador de Tarefas |
| Serviços | Unidades do systemd | Serviços |
| Entrada do usuário | Arquivos de perfil do shell | Pasta Inicializar, chaves *Run* |
| Contas | Usuário novo, chave SSH | Conta local, grupo de administradores |
| Site | Arquivo novo na pasta de envios | O mesmo |
| Nuvem | Chave de acesso, aplicativo autorizado, regra de e-mail | O mesmo |

No Windows, o programa [Autoruns](https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns), da própria Microsoft, lista quase tudo em uma tela. Não o executei aqui.

## Colher a lista

No Linux, este script anota cada item, o **pacote** de onde veio e um resumo do conteúdo:

```bash persistencia.sh
# lista tudo que inicia sozinho e diz de que pacote veio
for f in /etc/cron.d/* /etc/cron.daily/* /etc/systemd/system/*.{service,timer} \
         /usr/lib/systemd/system/*.timer /etc/profile.d/* /root/.ssh/authorized_keys; do
  [ -f "$f" ] || continue
  dono=$(dpkg -S "$f" 2>/dev/null | cut -d: -f1)
  printf '%s\t%s\t%s\n' "${dono:-SEM-PACOTE}" "$f" "$(sha256sum < "$f" | cut -c1-12)"
done
```

`SEM-PACOTE` não quer dizer ruim. Quer dizer que alguém, um dia, colocou à mão ou por automação. É a parte que merece leitura.

## Comparar os iguais

Rodei a coleta em um contêiner Ubuntu 26.04, simulando seis servidores. Três têm uma diferença inofensiva, posta por mim. Este programa conta em quantos cada item aparece:

```py raros.py
import csv
import sys
from collections import defaultdict

onde = defaultdict(set)
arquivos = sys.argv[1:]
for arquivo in arquivos:
    servidor = arquivo.split("/")[-1].removesuffix(".tsv")
    for dono, caminho, resumo in csv.reader(open(arquivo), delimiter="\t"):
        onde[dono, caminho, resumo].add(servidor)

print(f"{len(arquivos)} servidores, {len(onde)} itens diferentes")
for (dono, caminho, resumo), quem in sorted(onde.items(), key=lambda x: len(x[1])):
    if len(quem) < len(arquivos):
        nomes = ", ".join(sorted(quem)) if len(quem) < 4 else "os outros"
        print(f"{len(quem)}/{len(arquivos)}  {caminho:27} {resumo[:6]}  {nomes}")
```

O resultado:

```text saída
6 servidores, 22 itens diferentes
1/6  /etc/cron.d/copia           b399d1  notas
1/6  /etc/cron.d/atualiza        84e853  portal
1/6  /root/.ssh/authorized_keys  b98c26  video
5/6  /etc/cron.d/copia           4cc144  os outros
5/6  /root/.ssh/authorized_keys  4a921b  os outros
```

De 22 itens, sobraram **três** para ler. Repare nas linhas `copia` e `authorized_keys`: o arquivo existe em todos, mas em um deles o **conteúdo** é outro. Olhar só os nomes não mostraria.

## Explicar cada um

| Servidor | O que é | Conversa | Conclusão |
| --- | --- | --- | --- |
| **notas** | A cópia roda às 3h30, não às 2h30 | A Eva mudou, para não bater com o fechamento | Normal. Anotar |
| **video** | Uma segunda chave, de `leo@notebook` | O Leo saiu em 2024 | Remover, e rever a saída de pessoas |
| **portal** | A cada 10 minutos, roda um arquivo escondido na pasta do site | Ninguém conhece | **Parar e chamar a resposta** |

O terceiro junta três sinais: ninguém reconhece, o arquivo começa com ponto e quem o executa é a conta do **servidor web**, que não deveria ter tarefa nenhuma.

## Como aparece no dia a dia

- Arquivo novo em pastas de tarefas e serviços, visto pelo [auditd](/conceitos/auditd)
- No Windows: evento **4698** (tarefa criada), **7045** (serviço instalado) e **4720** (conta criada)
- Na nuvem: chave nova para uma conta que já tinha uma
- No e-mail: aplicativo autorizado por **uma** pessoa só

## Como corrigir

**Achei um de verdade**

```fluxo
Não apague ainda
Copie o arquivo, a data e o dono
Procure o mesmo resumo nas outras máquinas
Descubra por onde entraram
Remova tudo de uma vez
```

Remover só o primeiro avisa o invasor e deixa os outros de pé. Em servidor comprometido, o caminho mais seguro costuma ser **reinstalar** e restaurar os dados.

- [ ] Tenho a lista do que inicia sozinho, por tipo de servidor
- [ ] A lista é refeita toda semana e comparada com a anterior
- [ ] Mudança fora da automação gera aviso
- [ ] Chaves SSH têm dono e data de revisão
- [ ] Trocar a senha também **encerra sessões e revoga tokens**

> [!nao] Procurar só arquivos
>
> Uma conta a mais, um token que não vence ou um aplicativo autorizado persistem sem deixar nenhum arquivo no servidor.

> [!atencao] E se todos tiverem a mesma coisa ruim?
>
> A comparação acha o **diferente**. Se os seis foram atingidos, nada se destaca. Por isso, guarde também a lista de um servidor recém-instalado, para servir de referência.
