> [!definicao]
>
> O **Wazuh** é uma plataforma livre de segurança. Um **agente** em cada computador envia registros e inventário a um servidor central, que analisa, alerta e mostra em um painel. Faz parte do trabalho de um SIEM e de um XDR.

> [!analogia] A central da portaria do condomínio
>
> Cada bloco tem um zelador com um rádio. Um avisa que a porta ficou aberta, outro que trocaram uma lâmpada, outro que há um morador novo. Sozinho, cada aviso é miúdo. Na central, alguém percebe que os três vieram do mesmo bloco em dez minutos.

```animacao
central-do-condominio
```

## O que vem no pacote

| Função | Exemplo na escola |
| --- | --- |
| coletar registros | entradas no Windows, `auth.log` do Linux |
| **integridade de arquivos** | alguém mudou o `sshd_config` |
| **inventário** | programas, portas e versões de cada máquina |
| vulnerabilidades | cruza o inventário com falhas conhecidas |
| conferir configuração | compara com o [CIS](/conceitos/cis-benchmarks) |
| **resposta ativa** | bloquear uma origem, isolar |

O valor está em ter tudo isso com **um** agente e sem licença. O preço é o seu tempo.

## Versão 5: o que mudou

Saiu em **15 de dezembro de 2026**, e muito material na internet ainda descreve a 4:

- as regras de detecção passam a ser no formato **[Sigma](/conceitos/regras-de-deteccao-com-sigma)** e são avaliadas no indexador, com **achados** no lugar dos alertas antigos;
- um motor novo organiza os eventos em um **esquema comum**;
- o indexador usa a geração 3 do OpenSearch;
- **não há atualização direta**: instala-se a 5 ao lado e migram-se os dados;
- sistemas muito antigos perderam suporte no agente.

Quem está na 4 não precisa correr. Uma versão recém-lançada merece alguns meses e um ambiente de teste. Quem começa agora deve começar pela 5, e desconfiar de tutorial que mande editar regras em XML.

## Começar pequeno

Três máquinas e **um** objetivo por semana:

- [ ] **1.** Instalar em uma máquina virtual, com os requisitos da documentação. Agente em duas estações e um servidor.
- [ ] **2.** Ver as entradas com falha chegarem.
- [ ] **3.** Integridade em cinco arquivos que importam.
- [ ] **4.** Um aviso no celular de alguém, só para **um** tipo de caso.
- [ ] Só depois: mais máquinas.

O erro mais comum é instalar em tudo no primeiro dia, receber dez mil avisos e nunca mais abrir o painel.

## Integridade, vista de perto

A ideia mais simples do pacote cabe em poucas linhas. Guarda-se uma foto dos arquivos e compara-se depois:

```py integridade.py
import hashlib
import sys
from pathlib import Path

def foto():
    return {str(p): (hashlib.sha256(p.read_bytes()).hexdigest()[:12], oct(p.stat().st_mode)[-3:])
            for p in sorted(Path("etc").iterdir())}

antes = foto()
# a semana passa...
Path("etc/sshd_config").write_text("PermitRootLogin yes\nMaxAuthTries 3\n")
Path("etc/novo.service").write_text("[Service]\n")
Path("etc/crontab").chmod(0o666)
depois = foto()

for f in sorted(antes.keys() | depois.keys()):
    a, d = antes.get(f), depois.get(f)
    if a == d:
        continue
    if a is None:
        print(f"CRIADO     {f}")
    elif d is None:
        print(f"APAGADO    {f}")
    else:
        print(f"MUDOU      {f}  {'conteúdo ' if a[0] != d[0] else ''}{'permissão ' + a[1] + '->' + d[1] if a[1] != d[1] else ''}")
```

O resultado:

```text saída
MUDOU      etc/crontab  permissão 644->666
CRIADO     etc/novo.service
MUDOU      etc/sshd_config  conteúdo 
```

O que o Wazuh acrescenta: a foto fica **fora** da máquina, diz **quem** mudou, avisa na hora e faz isso em cem computadores.

E a pergunta que ele não responde sozinho: a mudança era **esperada**? Ligue o aviso ao seu registro de mudanças. Sem isso, toda atualização vira alarme.

## O que ele não resolve

- **Sem gente, não serve.** Alguém precisa abrir o painel todo dia.
- O servidor dele alcança todas as máquinas. Proteja-o como o mais importante da casa: MFA, rede separada, atualização rápida.
- Guardar registros ocupa disco. Calcule antes, com [quais valem a pena](/conceitos/quais-logs-valem-a-pena).
- Não substitui um antivírus. Trabalha junto com o Defender e lê os avisos dele.

- [ ] Agente que parou de falar gera aviso.
- [ ] Senha padrão da instalação trocada.
- [ ] Painel fora da internet.

> [!nao] Sem instalação
>
> O Wazuh não foi instalado aqui: pede mais memória do que este laboratório tem livre. O que mudou na versão 5 vem das notas oficiais. O programa de integridade é meu, e só imita uma função.

> [!atencao] Um arquivo que não muda
>
> Escolha **um** que nunca deveria mudar sem aviso e vigie só ele por um mês. Se o alarme tocar, terá significado.

## Fontes

- [Wazuh 5.0.0: notas da versão](https://documentation.wazuh.com/current/release-notes/release-5-0-0.html)
- [Wazuh: apresentação da versão 5](https://wazuh.com/blog/introducing-wazuh-5-0-0/)
