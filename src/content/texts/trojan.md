> [!definicao]
>
> Um ***trojan*** (cavalo de Troia) é um malware **disfarçado** de algo útil ou inocente: um jogo, um boleto, um atualizador. Ele não se espalha sozinho. Conta com alguém para abri-lo.

> [!analogia] O vaso de planta com formigueiro
>
> Presente bonito, com laço. Você mesmo escolhe o lugar na sala e rega todo dia. As formigas estavam na terra. A planta era de verdade, e isso ajudou a ninguém desconfiar.

```animacao
vaso-com-formigueiro
```

## Por que funciona

As defesas olham para quem tenta **entrar**. O *trojan* é **convidado**. E o disfarce pode ser completo: o conversor de PDF converte mesmo, enquanto o resto trabalha em silêncio.

Disfarces comuns:

- programa pago, “liberado”;
- anúncio no topo da busca, com nome quase igual ao oficial;
- “atualize o navegador para ver este vídeo”;
- página que manda **copiar e colar um comando** para provar que você é humano;
- intimação, boleto ou currículo em arquivo compactado.

O penúltimo cresceu muito. Nenhum teste de “não sou robô” pede para abrir o terminal ou a janela Executar.

## O que vem dentro

| Tipo | Faz |
| --- | --- |
| ***Dropper*, *loader*** | só traz o próximo |
| **RAT** | dá controle remoto da máquina |
| **Bancário** | espera a pessoa abrir o banco e interfere |
| **[*Infostealer*](/conceitos/spyware-keylogger-e-infostealer)** | leva senhas e sessões |
| ***Backdoor*** | deixa uma entrada para depois |

O Brasil é conhecido no mundo pelos **trojans bancários**. Alguns conferem idioma e fuso antes de agir, e não fazem nada fora do país. Os mais recentes combinam isso com o envio automático a contatos.

## Conferir antes de abrir

Projetos sérios publicam um **resumo** (SHA-256) do arquivo. Se um único byte mudar, o resumo muda:

```bash
cd baixado && sha256sum -c ../SOMAS.txt
```

```text saída
leitor-3.2.tar: OK
```

Agora, o mesmo arquivo com três letras a mais no fim:

```text saída
leitor-3.2.tar: FAILED
sha256sum: WARNING: 1 computed checksum did NOT match
```

Há um limite. Se o golpista controla a **página**, publica o arquivo dele e o resumo dele. Os dois combinam. Por isso existe a **assinatura**, feita com uma chave que só o autor tem:

```bash
gpg --verify leitor.asc baixado/leitor-3.2.tar
```

```text saída
gpg: Good signature from "Projeto Leitor <leitor@projeto.example>"
```

“Boa assinatura” quer dizer: foi feita por **aquela** chave. Saber que a chave é mesmo do projeto é o passo que falta, e se confere em um segundo lugar. No Windows e no macOS, o sistema faz isso ao mostrar o nome do editor.

## O caminho mais simples

A maioria das pessoas não vai verificar assinatura. Dê a elas algo melhor:

- [ ] loja do sistema ou catálogo da escola, com o que é permitido;
- [ ] favoritos para os sites oficiais, em vez de busca;
- [ ] bloqueador de anúncios nas estações;
- [ ] conta sem poder de instalar;
- [ ] lista de programas permitidos onde der, como App Control no Windows;
- [ ] arquivos compactados com programa dentro barrados no e-mail.

## Reconhecer

- programa novo rodando de `Downloads`, `Temp` ou da pasta do perfil;
- editor desconhecido, ou assinatura ausente em algo que se diz famoso;
- leitor de documentos abrindo PowerShell;
- conexão de longa duração com um endereço que ninguém reconhece.

```text programas.txt
C:\Program Files\Leitor\leitor.exe|Projeto Leitor|assinado
C:\Users\lia\Downloads\leitor-pro-gratis.exe||sem assinatura
C:\Users\beto\AppData\Local\Temp\atualiza.exe|Navegador X|sem assinatura
```

```bash
grep -iE '\\(Downloads|Temp)\\' programas.txt | grep 'sem assinatura' | cut -d'|' -f1
```

```text saída
C:\Users\lia\Downloads\leitor-pro-gratis.exe
C:\Users\beto\AppData\Local\Temp\atualiza.exe
```

A terceira linha diz ser de um editor conhecido e **não** tem assinatura. Qualquer um escreve um nome nas propriedades do arquivo.

> [!nao] Arquivos de texto
>
> O “leitor” do exemplo é uma linha de texto, com chave criada na hora. Os comandos de Windows aparecem como registro inventado, sem execução.

> [!atencao] Uma pergunta antes de abrir
>
> “Eu fui buscar isto, ou isto veio até mim?” O que veio até você merece uma confirmação por outro caminho.

## Fontes

- [ATT&CK T1204: execução pelo usuário](https://attack.mitre.org/techniques/T1204/)
- [Kaspersky: trojan bancário brasileiro Maverick](https://securelist.com/maverick-banker-distributing-via-whatsapp/117715/)
